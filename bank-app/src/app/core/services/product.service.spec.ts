import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';

const mockProduct: Product = {
  id: 'test-1',
  name: 'Test Product',
  description: 'Test Description',
  logo: 'test.png',
  date_release: '2026-01-01',
  date_revision: '2027-01-01',
};

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAll() should return products array', () => {
    const mockResponse = { data: [mockProduct] };
    let result: Product[] = [];

    service.getAll().subscribe((products) => (result = products));

    const req = httpMock.expectOne('http://localhost:3002/bp/products');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);

    expect(result).toEqual([mockProduct]);
  });

  it('create() should POST product and return response', () => {
    const mockResponse = { message: 'Product added successfully', data: mockProduct };
    let result: any;

    service.create(mockProduct).subscribe((r) => (result = r));

    const req = httpMock.expectOne('http://localhost:3002/bp/products');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockProduct);
    req.flush(mockResponse);

    expect(result.message).toBe('Product added successfully');
  });

  it('update() should PUT product by id', () => {
    const { id, ...rest } = mockProduct;
    const mockResponse = { message: 'Product updated successfully', data: rest };
    let result: any;

    service.update(id, rest).subscribe((r) => (result = r));

    const req = httpMock.expectOne(`http://localhost:3002/bp/products/${id}`);
    expect(req.request.method).toBe('PUT');
    req.flush(mockResponse);

    expect(result.message).toBe('Product updated successfully');
  });

  it('delete() should DELETE product by id', () => {
    let result: any;
    service.delete('test-1').subscribe((r) => (result = r));

    const req = httpMock.expectOne('http://localhost:3002/bp/products/test-1');
    expect(req.request.method).toBe('DELETE');
    req.flush({ message: 'Product removed successfully' });

    expect(result.message).toBe('Product removed successfully');
  });

  it('getById() should GET product by id', () => {
    let result: any;
    service.getById('test-1').subscribe((r) => (result = r));

    const req = httpMock.expectOne('http://localhost:3002/bp/products/test-1');
    expect(req.request.method).toBe('GET');
    req.flush(mockProduct);

    expect(result).toEqual(mockProduct);
  });

  it('verifyId() should GET verification endpoint', () => {
    let result: boolean = false;
    service.verifyId('test-1').subscribe((r) => (result = r));

    const req = httpMock.expectOne('http://localhost:3002/bp/products/verification/test-1');
    expect(req.request.method).toBe('GET');
    req.flush(false);

    expect(result).toBe(false);
  });
});
