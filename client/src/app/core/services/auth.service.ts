import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, catchError, map, tap } from 'rxjs';
import { AuthResponse, Credentials, RegisterPayload, User } from '../models/user.model';

const TOKEN_KEY = 'alternance-tracker.token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(credentials: Credentials): Observable<User> {
    return this.http.post<AuthResponse>('/api/auth/login', credentials).pipe(
      tap((res) => this.storeSession(res)),
      map((res) => res.user),
    );
  }

  register(payload: RegisterPayload): Observable<User> {
    return this.http.post<AuthResponse>('/api/auth/register', payload).pipe(
      tap((res) => this.storeSession(res)),
      map((res) => res.user),
    );
  }

  /** Restaure la session au démarrage si un token est présent. */
  restoreSession(): Observable<User | null> {
    if (!this.token) return of(null);
    return this.http.get<{ user: User }>('/api/auth/me').pipe(
      map((res) => res.user),
      tap((user) => this._user.set(user)),
      catchError(() => {
        this.clearSession();
        return of(null);
      }),
    );
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._user.set(null);
  }

  private storeSession({ token, user }: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, token);
    this._user.set(user);
  }
}
