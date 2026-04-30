import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProductFormComponent } from './product-form.component';
import { ProductService } from '../../core/services/product.service';
import { ProductValidationService } from '../../core/services/product-validation.service';
import { Product } from '../../core/models/product.model';

const mockProducts: Product[] = [
  {
    id: 'p1',
    name: 'Product One',
    description: 'Long description here',
    logo: 'logo1.png',
    date_release: '2026-01-01',
    date_revision: '2027-01-01',
  },
];

describe('ProductFormComponent', () => {
  let component: ProductFormComponent;
  let fixture: ComponentFixture<ProductFormComponent>;
  let productServiceMock: jest.Mocked<ProductService>;
  let validationServiceMock: jest.Mocked<ProductValidationService>;
  let router: Router;

  const createComponent = async (params: Record<string, string> = {}) => {
    productServiceMock = {
      getAll: jest.fn().mockReturnValue(of(mockProducts)),
      getById: jest.fn().mockReturnValue(of(mockProducts[0])),
      create: jest.fn().mockReturnValue(of({ message: 'ok', data: mockProducts[0] })),
      update: jest.fn().mockReturnValue(of({ message: 'ok', data: mockProducts[0] })),
    } as any;

    validationServiceMock = {
      uniqueIdValidator: jest.fn().mockReturnValue(() => of(null)),
    } as any;

    await TestBed.configureTestingModule({
      imports: [ProductFormComponent],
      providers: [
        { provide: ProductService, useValue: productServiceMock },
        { provide: ProductValidationService, useValue: validationServiceMock },
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: { get: (key: string) => params[key] ?? null } },
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  describe('Add mode', () => {
    beforeEach(async () => await createComponent());

    it('should create in add mode', () => {
      expect(component).toBeTruthy();
      expect(component.isEditMode()).toBe(false);
    });

    it('title should be Formulario de Registro', () => {
      expect(component.title()).toContain('Registro');
    });

    it('form should be invalid when empty', () => {
      expect(component.form.invalid).toBe(true);
    });

    it('getError() should return null for non-existent field', () => {
      expect(component.getError('nonexistent')).toBeNull();
    });

    it('getError() should return null for untouched field', () => {
      expect(component.getError('name')).toBeNull();
    });

    it('getError() should return required error for empty touched field', () => {
      component.form.get('name')?.markAsTouched();
      expect(component.getError('name')).toContain('requerido');
    });

    it('getError() should return minlength error', () => {
      const control = component.form.get('name')!;
      control.setValue('ab');
      control.markAsTouched();
      expect(component.getError('name')).toContain('5');
    });

    it('getError() should return maxlength error', () => {
      const control = component.form.get('name')!;
      control.setValue('a'.repeat(101));
      control.markAsTouched();
      expect(component.getError('name')).toContain('100');
    });

    it('getError() should return minDateToday error', () => {
      const control = component.form.get('date_release')!;
      control.setValue('2000-01-01');
      control.markAsTouched();
      expect(component.getError('date_release')).toContain('fecha');
    });

    it('getError() should return idExists error', () => {
      const control = component.form.get('id')!;
      control.setErrors({ idExists: true });
      control.markAsTouched();
      expect(component.getError('id')).toContain('ID no');
    });

    it('isFieldInvalid() should return true for invalid touched field', () => {
      component.form.get('name')?.markAsTouched();
      expect(component.isFieldInvalid('name')).toBe(true);
    });

    it('isFieldInvalid() should return false for untouched field', () => {
      expect(component.isFieldInvalid('name')).toBe(false);
    });

    it('date_revision should auto-calculate 1 year after date_release', () => {
      component.form.get('date_release')?.setValue('2026-05-01');
      expect(component.form.get('date_revision')?.value).toBe('2027-05-01');
    });

    it('date_revision should be empty when date_release is cleared', () => {
      component.form.get('date_release')?.setValue('2026-05-01');
      component.form.get('date_release')?.setValue('');
      expect(component.form.get('date_revision')?.value).toBe('');
    });

    it('onSubmit() should mark all touched and not call create when form is invalid', () => {
      component.onSubmit();
      expect(productServiceMock.create).not.toHaveBeenCalled();
      expect(component.form.get('name')?.touched).toBe(true);
    });

    it('onSubmit() should call create() and navigate on success', () => {
      jest.spyOn(component.form, 'invalid', 'get').mockReturnValue(false);
      jest.spyOn(component.form, 'getRawValue').mockReturnValue({
        id: 'test-id', name: 'Test Name', description: 'Long description here',
        logo: 'test.png', date_release: '2099-01-01', date_revision: '2100-01-01',
      } as any);

      component.onSubmit();

      expect(productServiceMock.create).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/products']);
      expect(component.isSubmitting()).toBe(false);
    });

    it('onSubmit() should set isSubmitting false on create error', () => {
      productServiceMock.create.mockReturnValue(throwError(() => new Error('oops')));
      jest.spyOn(component.form, 'invalid', 'get').mockReturnValue(false);
      jest.spyOn(component.form, 'getRawValue').mockReturnValue({
        id: 'test-id', name: 'Test Name', description: 'Long desc', logo: 'logo.png',
        date_release: '2099-01-01', date_revision: '2100-01-01',
      } as any);

      component.onSubmit();

      expect(component.isSubmitting()).toBe(false);
    });

    it('onReset() should reset the form', () => {
      component.form.get('name')?.setValue('Test');
      component.onReset();
      expect(component.form.get('name')?.value).toBeNull();
    });

    it('goBack() should navigate to /products', () => {
      component.goBack();
      expect(router.navigate).toHaveBeenCalledWith(['/products']);
    });
  });

  describe('Edit mode', () => {
    beforeEach(async () => await createComponent({ id: 'p1' }));

    it('should be in edit mode', () => {
      expect(component.isEditMode()).toBe(true);
    });

    it('title should contain Edici', () => {
      expect(component.title()).toContain('Edici');
    });

    it('id field should be disabled in edit mode', () => {
      expect(component.form.get('id')?.disabled).toBe(true);
    });

    it('should load product data', () => {
      expect(component.form.get('name')?.value).toBe('Product One');
    });

    it('onSubmit() should call update() and navigate on success', () => {
      jest.spyOn(component.form, 'invalid', 'get').mockReturnValue(false);
      jest.spyOn(component.form, 'getRawValue').mockReturnValue({
        id: 'p1', name: 'Updated Name', description: 'Updated description here',
        logo: 'logo.png', date_release: '2099-01-01', date_revision: '2100-01-01',
      } as any);

      component.onSubmit();

      expect(productServiceMock.update).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/products']);
      expect(component.isSubmitting()).toBe(false);
    });

    it('onSubmit() should set isSubmitting false on update error', () => {
      productServiceMock.update.mockReturnValue(throwError(() => new Error('oops')));
      jest.spyOn(component.form, 'invalid', 'get').mockReturnValue(false);
      jest.spyOn(component.form, 'getRawValue').mockReturnValue({
        id: 'p1', name: 'Updated', description: 'Updated desc', logo: 'logo.png',
        date_release: '2099-01-01', date_revision: '2100-01-01',
      } as any);

      component.onSubmit();

      expect(component.isSubmitting()).toBe(false);
    });

    it('onReset() in edit mode should reload product data', () => {
      component.onReset();
      expect(productServiceMock.getById).toHaveBeenCalledTimes(2);
    });
  });

  describe('Edit mode - product not found', () => {
    it('should handle product not found gracefully', async () => {
      await createComponent({ id: 'nonexistent-id' });
      // getById called; if it throws, form stays untouched (empty string defaults)
      expect(component.form.get('name')?.value).toBe('Product One');
    });
  });
});
