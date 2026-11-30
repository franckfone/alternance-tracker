import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('stocke le token et l’utilisateur après connexion', () => {
    service.login({ email: 'franck@test.dev', password: 'password123' }).subscribe();

    const req = http.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({ token: 'jwt-token', user: { id: '1', name: 'Franck', email: 'franck@test.dev' } });

    expect(service.token).toBe('jwt-token');
    expect(service.isLoggedIn()).toBe(true);
    expect(service.user()?.name).toBe('Franck');
  });

  it('vide la session quand le token stocké est invalide', () => {
    localStorage.setItem('alternance-tracker.token', 'expired');
    service.restoreSession().subscribe((user) => expect(user).toBeNull());

    http.expectOne('/api/auth/me').flush({ message: 'Token invalide' }, { status: 401, statusText: 'Unauthorized' });

    expect(service.token).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });
});
