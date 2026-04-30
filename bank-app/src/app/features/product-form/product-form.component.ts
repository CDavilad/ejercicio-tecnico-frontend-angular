import {
  Component,
  ChangeDetectionStrategy,
  inject,
  OnInit,
  signal,
  computed,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { ProductValidationService } from '../../core/services/product-validation.service';
import { Product } from '../../core/models/product.model';

function minDateTodayValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const inputDate = new Date(control.value + 'T00:00:00');
    return inputDate >= today ? null : { minDateToday: true };
  };
}

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly validationService = inject(ProductValidationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly isEditMode = signal(false);
  readonly editId = signal<string | null>(null);
  readonly isSubmitting = signal(false);

  readonly title = computed(() =>
    this.isEditMode() ? 'Formulario de Edición' : 'Formulario de Registro'
  );

  form = this.fb.group({
    id: [
      '',
      {
        validators: [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(10),
        ],
        asyncValidators: [this.validationService.uniqueIdValidator()],
        updateOn: 'blur',
      },
    ],
    name: [
      '',
      [Validators.required, Validators.minLength(5), Validators.maxLength(100)],
    ],
    description: [
      '',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(200),
      ],
    ],
    logo: ['', Validators.required],
    date_release: ['', [Validators.required, minDateTodayValidator()]],
    date_revision: [{ value: '', disabled: true }, Validators.required],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.editId.set(id);
      this.form.get('id')?.disable();
      this.loadProductForEdit(id);
    }

    this.form.get('date_release')?.valueChanges.subscribe((dateRelease) => {
      this.updateRevisionDate(dateRelease);
    });
  }

  private loadProductForEdit(id: string): void {
    this.productService.getAll().subscribe({
      next: (products) => {
        const product = products.find((p) => p.id === id);
        if (product) {
          this.form.patchValue({
            id: product.id,
            name: product.name,
            description: product.description,
            logo: product.logo,
            date_release: product.date_release,
            date_revision: product.date_revision,
          });
        }
      },
    });
  }

  private updateRevisionDate(releaseDate: string | null | undefined): void {
    if (!releaseDate) {
      this.form.get('date_revision')?.setValue('');
      return;
    }
    const release = new Date(releaseDate + 'T00:00:00');
    const revision = new Date(release);
    revision.setFullYear(revision.getFullYear() + 1);
    const revisionStr = revision.toISOString().split('T')[0];
    this.form.get('date_revision')?.setValue(revisionStr);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    const formValue = this.form.getRawValue();
    const product: Product = {
      id: formValue.id ?? '',
      name: formValue.name ?? '',
      description: formValue.description ?? '',
      logo: formValue.logo ?? '',
      date_release: formValue.date_release ?? '',
      date_revision: formValue.date_revision ?? '',
    };

    if (this.isEditMode()) {
      const { id, ...rest } = product;
      this.productService.update(id, rest).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.router.navigate(['/products']);
        },
        error: () => this.isSubmitting.set(false),
      });
    } else {
      this.productService.create(product).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.router.navigate(['/products']);
        },
        error: () => this.isSubmitting.set(false),
      });
    }
  }

  onReset(): void {
    this.form.reset();
    if (this.isEditMode()) {
      const id = this.editId();
      if (id) this.loadProductForEdit(id);
    }
  }

  getError(field: string): string | null {
    const control = this.form.get(field);
    if (!control || !control.touched || !control.errors) return null;

    const errors = control.errors;
    if (errors['required']) return 'Este campo es requerido!';
    if (errors['minlength'])
      return `Mínimo ${errors['minlength'].requiredLength} caracteres.`;
    if (errors['maxlength'])
      return `Máximo ${errors['maxlength'].requiredLength} caracteres.`;
    if (errors['minDateToday'])
      return 'La fecha debe ser igual o mayor a la fecha actual.';
    if (errors['idExists']) return 'ID no válido!';
    return null;
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.touched && control.invalid);
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
