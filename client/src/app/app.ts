import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (auth.isLoggedIn()) {
      <nav class="navbar">
        <a class="brand" routerLink="/dashboard">🎯 Alternance Tracker</a>
        <div class="nav-links">
          <a routerLink="/dashboard" routerLinkActive="active">Tableau de bord</a>
          <a routerLink="/applications" routerLinkActive="active">Candidatures</a>
        </div>
        <div class="nav-user">
          <span class="muted">{{ auth.user()?.name }}</span>
          <button class="btn btn-ghost" type="button" (click)="auth.logout()">Déconnexion</button>
        </div>
      </nav>
    }
    <main class="container">
      <router-outlet />
    </main>
  `,
})
export class App {
  protected readonly auth = inject(AuthService);
}
