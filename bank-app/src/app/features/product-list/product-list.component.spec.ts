import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProductListComponent } from './product-list.component';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';

const mockProducts: Product[] = [
  {
    id: 'p1',
    name: 'Product One',
    description: 'Description one',
    logo: 'logo1.png',
    date_release: '2026-01-01',
    date_revision: '2027-01-01',
  },
  {
    id: 'p2',
    name: 'Product Two',
    description: 'Description two',
    logo: 'https://example.com/logo.png',
    date_release: '2026-02-01',
    date_revision: '2027-02-01',
  },
];

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let productServiceMock: jest.Mocked<ProductService>;

  beforeEach(async () => {
    productServiceMock = {
      getAll: jest.fn().mockReturnValue(of(mockProducts)),
      delete: jest.fn().mockReturnValue(of({ message: 'Product removed successfully' })),
    } as any;

    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        { provide: ProductService, useValue: productServiceMock },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load products on init', () => {
    expect(productServiceMock.getAll).toHaveBeenCalled();
    expect(component.products()).toEqual(mockProducts);
    expect(component.isLoading()).toBe(false);
  });

  it('filteredProducts() should return all when search is empty', () => {
    expect(component.filteredProducts().length).toBe(2);
  });

  it('filteredProducts() should filter by name', () => {
    component.onSearch('One');
    expect(component.filteredProducts().length).toBe(1);
    expect(component.filteredProducts()[0].id).toBe('p1');
  });

  it('filteredProducts() should filter by id', () => {
    component.onSearch('p2');
    expect(component.filteredProducts().length).toBe(1);
  });

  it('paginatedProducts() should respect pageSize', () => {
    component.onPageSizeChange(1);
    expect(component.paginatedProducts().length).toBe(1);
  });

  it('onPageSizeChange() should update pageSize', () => {
    component.onPageSizeChange(10);
    expect(component.pageSize()).toBe(10);
  });

  it('toggleMenu() should open and close menu', () => {
    component.toggleMenu('p1');
    expect(component.openMenuId()).toBe('p1');
    component.toggleMenu('p1');
    expect(component.openMenuId()).toBeNull();
  });

  it('closeMenu() should set openMenuId to null', () => {
    component.toggleMenu('p1');
    component.closeMenu();
    expect(component.openMenuId()).toBeNull();
  });

  it('openDeleteModal() should set productToDelete', () => {
    component.openDeleteModal(mockProducts[0]);
    expect(component.productToDelete()).toEqual(mockProducts[0]);
  });

  it('cancelDelete() should clear productToDelete', () => {
    component.openDeleteModal(mockProducts[0]);
    component.cancelDelete();
    expect(component.productToDelete()).toBeNull();
  });

  it('confirmDelete() should call delete and reload', () => {
    component.openDeleteModal(mockProducts[0]);
    component.confirmDelete();
    expect(productServiceMock.delete).toHaveBeenCalledWith('p1');
    expect(productServiceMock.getAll).toHaveBeenCalledTimes(2);
  });

  it('confirmDelete() should do nothing if no productToDelete', () => {
    component.confirmDelete();
    expect(productServiceMock.delete).not.toHaveBeenCalled();
  });

  it('isImageUrl() should detect http urls', () => {
    expect(component.isImageUrl('https://example.com/img.png')).toBe(true);
  });

  it('isImageUrl() should return false for plain filenames', () => {
    expect(component.isImageUrl('logo.png')).toBe(false);
  });

  it('getInitials() should return first 2 words initials', () => {
    expect(component.getInitials('Product One')).toBe('PO');
    expect(component.getInitials('Single')).toBe('S');
  });

  it('trackById() should return product id', () => {
    expect(component.trackById(0, mockProducts[0])).toBe('p1');
  });

  it('should handle error on getAll()', () => {
    productServiceMock.getAll.mockReturnValue(throwError(() => new Error('fail')));
    (component as any).loadProducts();
    expect(component.isLoading()).toBe(false);
  });
});
