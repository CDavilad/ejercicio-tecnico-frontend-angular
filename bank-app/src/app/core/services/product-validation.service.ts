import { Injectable } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
} from '@angular/forms';
import { Observable, of } from 'rxjs';
import { catchError, debounceTime, map, switchMap, take } from 'rxjs/operators';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class ProductValidationService {
  constructor(private productService: ProductService) {}

  uniqueIdValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null);
      }
      return of(control.value).pipe(
        debounceTime(400),
        switchMap((id: string) =>
          this.productService.verifyId(id).pipe(
            map((exists) => (exists ? { idExists: true } : null)),
            catchError(() => of(null))
          )
        ),
        take(1)
      );
    };
  }
}
