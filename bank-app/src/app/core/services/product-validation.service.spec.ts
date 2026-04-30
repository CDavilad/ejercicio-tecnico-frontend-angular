import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { FormControl } from '@angular/forms';
import { ProductValidationService } from './product-validation.service';
import { ProductService } from './product.service';

describe('ProductValidationService', () => {
  let service: ProductValidationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductValidationService,
        ProductService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ProductValidationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('uniqueIdValidator should return null for empty value', (done) => {
    const control = new FormControl('');
    const validator = service.uniqueIdValidator();
    (validator(control) as any).subscribe((result: any) => {
      expect(result).toBeNull();
      done();
    });
  });

  it('uniqueIdValidator should return idExists error when id exists', (done) => {
    jest.useFakeTimers();
    const control = new FormControl('existing-id');
    const validator = service.uniqueIdValidator();

    (validator(control) as any).subscribe((result: any) => {
      expect(result).toEqual({ idExists: true });
      done();
    });

    jest.advanceTimersByTime(450);
    const req = httpMock.expectOne('http://localhost:3002/bp/products/verification/existing-id');
    req.flush(true);
    jest.useRealTimers();
  });

  it('uniqueIdValidator should return null when id does not exist', (done) => {
    jest.useFakeTimers();
    const control = new FormControl('new-id');
    const validator = service.uniqueIdValidator();

    (validator(control) as any).subscribe((result: any) => {
      expect(result).toBeNull();
      done();
    });

    jest.advanceTimersByTime(450);
    const req = httpMock.expectOne('http://localhost:3002/bp/products/verification/new-id');
    req.flush(false);
    jest.useRealTimers();
  });
});
