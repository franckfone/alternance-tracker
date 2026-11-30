import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationService } from './application.service';

describe('ApplicationService', () => {
  let service: ApplicationService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApplicationService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envoie les filtres en query params et ignore les filtres vides', () => {
    service.list({ search: ' angular ', status: '', sort: 'company', page: 2 }).subscribe();

    const req = http.expectOne((r) => r.url === '/api/applications');
    expect(req.request.params.get('search')).toBe('angular');
    expect(req.request.params.has('status')).toBe(false);
    expect(req.request.params.get('sort')).toBe('company');
    expect(req.request.params.get('page')).toBe('2');
    req.flush({ items: [], total: 0, page: 2, limit: 10, pages: 1 });
  });

  it('met à jour une candidature avec PUT', () => {
    service.update('abc', { status: 'entretien' }).subscribe();
    const req = http.expectOne('/api/applications/abc');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ status: 'entretien' });
    req.flush({});
  });
});
