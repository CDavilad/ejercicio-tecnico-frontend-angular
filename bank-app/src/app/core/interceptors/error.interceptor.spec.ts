import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { errorInterceptor } from './error.interceptor';
import { ErrorNotificationService } from '../services/error-notification.service';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let notificationService: ErrorNotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        ErrorNotificationService,
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    notificationService = TestBed.inject(ErrorNotificationService);
  });

  afterEach(() => httpMock.verify());

  it('should pass through successful requests without notifying', () => {
    http.get('/api/test').subscribe();
    const req = httpMock.expectOne('/api/test');
    req.flush({ ok: true });
    expect(notificationService.error()).toBeNull();
  });

  it('should notify with 400 error message from response', () => {
    http.get('/api/test').subscribe({ error: () => {} });
    const req = httpMock.expectOne('/api/test');
    req.flush({ message: 'Invalid data' }, { status: 400, statusText: 'Bad Request' });
    expect(notificationService.error()?.message).toBe('Invalid data');
  });

  it('should notify with fallback message for 400 without message', () => {
    http.get('/api/test').subscribe({ error: () => {} });
    const req = httpMock.expectOne('/api/test');
    req.flush({}, { status: 400, statusText: 'Bad Request' });
    expect(notificationService.error()?.message).toBe('Solicitud inválida.');
  });

  it('should notify with 404 message from response', () => {
    http.get('/api/test').subscribe({ error: () => {} });
    const req = httpMock.expectOne('/api/test');
    req.flush({ message: 'Resource not found' }, { status: 404, statusText: 'Not Found' });
    expect(notificationService.error()?.message).toBe('Resource not found');
  });

  it('should notify with fallback message for 404 without message', () => {
    http.get('/api/test').subscribe({ error: () => {} });
    const req = httpMock.expectOne('/api/test');
    req.flush({}, { status: 404, statusText: 'Not Found' });
    expect(notificationService.error()?.message).toBe('Recurso no encontrado.');
  });

  it('should notify with connection error message for status 0', () => {
    http.get('/api/test').subscribe({ error: () => {} });
    const req = httpMock.expectOne('/api/test');
    req.error(new ProgressEvent('error'));
    expect(notificationService.error()?.message).toContain('No se pudo conectar');
  });

  it('should notify with generic message for unexpected errors', () => {
    http.get('/api/test').subscribe({ error: () => {} });
    const req = httpMock.expectOne('/api/test');
    req.flush({}, { status: 500, statusText: 'Internal Server Error' });
    expect(notificationService.error()?.message).toBe('Ha ocurrido un error inesperado.');
  });
});
