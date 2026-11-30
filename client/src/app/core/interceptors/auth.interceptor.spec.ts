import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  it('ajoute le header Authorization quand un token existe', () => {
    localStorage.setItem('alternance-tracker.token', 'abc');
    http.get('/api/applications').subscribe();
    const req = controller.expectOne('/api/applications');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush({});
  });

  it("n'ajoute pas de header sans token", () => {
    http.get('/api/applications').subscribe();
    const req = controller.expectOne('/api/applications');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });
});
