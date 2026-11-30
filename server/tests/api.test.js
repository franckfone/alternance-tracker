process.env.NODE_ENV = 'test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { startDb, clearDb, stopDb } from './setup.js';

const app = createApp();

beforeAll(startDb);
afterEach(clearDb);
afterAll(stopDb);

async function registerAndLogin(email = 'franck@test.dev') {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Franck', email, password: 'password123' });
  return res.body.token;
}

describe('Auth', () => {
  it('inscrit un utilisateur et renvoie un JWT sans le mot de passe', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Franck', email: 'franck@test.dev', password: 'password123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  it('refuse un email déjà utilisé', async () => {
    await registerAndLogin();
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Autre', email: 'franck@test.dev', password: 'password123' });
    expect(res.status).toBe(409);
  });

  it('valide les champs à l\'inscription', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: '', email: 'pas-un-email', password: '123' });
    expect(res.status).toBe(422);
    expect(res.body.details.map((d) => d.field)).toEqual(
      expect.arrayContaining(['name', 'email', 'password']),
    );
  });

  it('connecte avec les bons identifiants et refuse un mauvais mot de passe', async () => {
    await registerAndLogin();
    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: 'franck@test.dev', password: 'password123' });
    expect(ok.status).toBe(200);
    const ko = await request(app)
      .post('/api/auth/login')
      .send({ email: 'franck@test.dev', password: 'mauvais' });
    expect(ko.status).toBe(401);
  });

  it('protège /me sans token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Candidatures', () => {
  it('crée, lit, modifie et supprime une candidature', async () => {
    const token = await registerAndLogin();
    const auth = { Authorization: `Bearer ${token}` };

    const created = await request(app)
      .post('/api/applications')
      .set(auth)
      .send({ company: 'Nova Digital', position: 'Dev MEAN', status: 'postulee' });
    expect(created.status).toBe(201);
    const id = created.body.id;

    const fetched = await request(app).get(`/api/applications/${id}`).set(auth);
    expect(fetched.body.company).toBe('Nova Digital');

    const updated = await request(app)
      .put(`/api/applications/${id}`)
      .set(auth)
      .send({ status: 'entretien' });
    expect(updated.body.status).toBe('entretien');

    const deleted = await request(app).delete(`/api/applications/${id}`).set(auth);
    expect(deleted.status).toBe(204);
    const gone = await request(app).get(`/api/applications/${id}`).set(auth);
    expect(gone.status).toBe(404);
  });

  it('filtre par statut et recherche texte, avec pagination', async () => {
    const token = await registerAndLogin();
    const auth = { Authorization: `Bearer ${token}` };
    for (const [company, status] of [
      ['Alpha', 'postulee'],
      ['Beta', 'entretien'],
      ['Gamma', 'postulee'],
    ]) {
      await request(app).post('/api/applications').set(auth).send({ company, position: 'Dev', status });
    }
    const byStatus = await request(app).get('/api/applications?status=postulee').set(auth);
    expect(byStatus.body.total).toBe(2);

    const bySearch = await request(app).get('/api/applications?search=bet').set(auth);
    expect(bySearch.body.items.map((a) => a.company)).toEqual(['Beta']);

    const paged = await request(app).get('/api/applications?limit=2&page=2').set(auth);
    expect(paged.body.items).toHaveLength(1);
    expect(paged.body.pages).toBe(2);
  });

  it('isole les données entre utilisateurs', async () => {
    const t1 = await registerAndLogin('a@test.dev');
    const t2 = await registerAndLogin('b@test.dev');
    const created = await request(app)
      .post('/api/applications')
      .set({ Authorization: `Bearer ${t1}` })
      .send({ company: 'Privée', position: 'Dev' });
    const res = await request(app)
      .get(`/api/applications/${created.body.id}`)
      .set({ Authorization: `Bearer ${t2}` });
    expect(res.status).toBe(404);
  });

  it('calcule les statistiques par statut', async () => {
    const token = await registerAndLogin();
    const auth = { Authorization: `Bearer ${token}` };
    for (const status of ['a_postuler', 'postulee', 'entretien', 'refusee']) {
      await request(app).post('/api/applications').set(auth).send({ company: 'X', position: 'Dev', status });
    }
    const res = await request(app).get('/api/applications/stats').set(auth);
    expect(res.body.total).toBe(4);
    expect(res.body.byStatus.entretien).toBe(1);
    expect(res.body.responseRate).toBe(67);
  });

  it('rejette une candidature invalide', async () => {
    const token = await registerAndLogin();
    const res = await request(app)
      .post('/api/applications')
      .set({ Authorization: `Bearer ${token}` })
      .send({ company: '', status: 'inconnu' });
    expect(res.status).toBe(422);
  });
});
