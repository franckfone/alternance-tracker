import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Application,
  ApplicationFilters,
  ApplicationPayload,
  ApplicationStats,
  Paginated,
} from '../models/application.model';

@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/applications';

  list(filters: ApplicationFilters, limit = 10): Observable<Paginated<Application>> {
    let params = new HttpParams()
      .set('sort', filters.sort)
      .set('page', filters.page)
      .set('limit', limit);
    if (filters.search.trim()) params = params.set('search', filters.search.trim());
    if (filters.status) params = params.set('status', filters.status);
    return this.http.get<Paginated<Application>>(this.baseUrl, { params });
  }

  stats(): Observable<ApplicationStats> {
    return this.http.get<ApplicationStats>(`${this.baseUrl}/stats`);
  }

  get(id: string): Observable<Application> {
    return this.http.get<Application>(`${this.baseUrl}/${id}`);
  }

  create(payload: Partial<ApplicationPayload>): Observable<Application> {
    return this.http.post<Application>(this.baseUrl, payload);
  }

  update(id: string, payload: Partial<ApplicationPayload>): Observable<Application> {
    return this.http.put<Application>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
