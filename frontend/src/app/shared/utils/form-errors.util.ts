import { AbstractControl, FormGroup } from '@angular/forms';
import { ApiError } from '../../models/api-error.model';

/**
 * Maps backend fieldErrors (from Spring Boot MethodArgumentNotValidException)
 * onto matching Angular FormGroup controls so inline validation messages appear.
 */
export function applyBackendFieldErrors(form: FormGroup, error: unknown): string {
  if (error instanceof ApiError) {
    const fieldErrors = error.fieldErrors;
    if (fieldErrors) {
      for (const [field, message] of Object.entries(fieldErrors)) {
        const control = form.get(field);
        if (control) {
          control.setErrors({ ...(control.errors ?? {}), server: message });
          control.markAsTouched();
        }
      }
    }
    return error.message;
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred';
}

export function getControlErrorMessage(
  control: AbstractControl | null,
  label: string
): string | null {
  if (!control || !control.errors || (!control.touched && !control.dirty)) {
    return null;
  }
  const errors = control.errors;
  if (errors['server']) {
    return String(errors['server']);
  }
  if (errors['required']) {
    return `${label} is required.`;
  }
  if (errors['email']) {
    return 'Enter a valid email address.';
  }
  if (errors['maxlength']) {
    return `${label} must not exceed ${errors['maxlength'].requiredLength} characters.`;
  }
  if (errors['min']) {
    return `${label} must be at least ${errors['min'].min}.`;
  }
  if (errors['pattern']) {
    return `Enter a valid ${label.toLowerCase()}.`;
  }
  return `${label} is invalid.`;
}
