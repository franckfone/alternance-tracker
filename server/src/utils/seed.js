import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Application } from '../models/Application.js';

const DEMO = { name: 'Compte Démo', email: 'demo@alternance.dev', password: 'demo1234' };

const days = (n) => new Date(Date.now() + n * 86400000);

await connectDB(env.mongoUri);
await User.deleteOne({ email: DEMO.email }).then(async () => {
  const user = await User.create(DEMO);
  await Application.deleteMany({ user: user._id });
  await Application.insertMany(
    [
      { company: 'Nova Digital', position: 'Alternant Développeur Full Stack', location: 'Paris', status: 'entretien', appliedAt: days(-12), followUpAt: days(2) },
      { company: 'Pixel Factory', position: 'Développeur Angular (alternance)', location: 'Issy-les-Moulineaux', status: 'postulee', appliedAt: days(-8), followUpAt: days(-1) },
      { company: 'CloudNest', position: 'Alternant Développeur MEAN', location: 'Paris', status: 'a_postuler', notes: 'Envoyer CV + lien GitHub' },
      { company: 'FinTech Lab', position: 'Développeur Node.js', location: 'La Défense', status: 'refusee', appliedAt: days(-30) },
      { company: 'DataWave', position: 'Développeur Full Stack JS', location: 'Paris', status: 'relance', appliedAt: days(-15), followUpAt: days(-2) },
      { company: 'SantéConnect', position: 'Développeur Front-End Angular', location: 'Levallois-Perret', status: 'offre', appliedAt: days(-20) },
    ].map((a) => ({ ...a, user: user._id })),
  );
  console.log(`Seed OK — connecte-toi avec ${DEMO.email} / ${DEMO.password}`);
});
await mongoose.disconnect();
