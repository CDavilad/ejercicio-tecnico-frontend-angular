import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ErrorNotificationService } from '../services/error-notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const errorNotification = inject(ErrorNotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Ha ocurrido un error inesperado.';

      if (error.status === 400) {
        message = error.error?.message ?? 'Solicitud inválida.';
      } else if (error.status === 404) {
        message = error.error?.message ?? 'Recurso no encontrado.';
      } else if (error.status === 0) {
        message = 'No se pudo conectar al servidor. Verifique que el backend está activo.';
      }

      errorNotification.notify(message);
      return throwError(() => error);
    })
  );
};
