import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError, ApiErrorResponse } from '../../models/api-error.model';

export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 0) {
          return throwError(
            () =>
              new ApiError({
                status: 0,
                error: 'Network Error',
                message:
                  'Unable to reach the procurement backend server. Verify that Spring Boot is running on port 8080.',
              })
          );
        }

        const body = error.error as Partial<ApiErrorResponse> | string | null;
        if (body && typeof body === 'object') {
          return throwError(
            () =>
              new ApiError({
                timestamp: body.timestamp,
                status: body.status ?? error.status,
                error: body.error ?? (error.statusText || 'Request Failed'),
                message: body.message ?? error.message ?? 'Request failed',
                fieldErrors: body.fieldErrors,
              })
          );
        }

        return throwError(
          () =>
            new ApiError({
              status: error.status,
              error: error.statusText || 'Request Failed',
              message: typeof body === 'string' && body.trim() ? body : error.message,
            })
        );
      }

      return throwError(
        () =>
          new ApiError({
            status: 500,
            error: 'Unexpected Error',
            message: 'An unexpected error occurred.',
          })
      );
    })
  );
};
