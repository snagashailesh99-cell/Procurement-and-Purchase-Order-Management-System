export interface ApiErrorResponse {
  timestamp?: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly error: string;
  readonly fieldErrors: Record<string, string>;

  constructor(payload: ApiErrorResponse) {
    super(payload.message || 'An unexpected error occurred');
    this.name = 'ApiError';
    this.status = payload.status;
    this.error = payload.error;
    this.fieldErrors = payload.fieldErrors ?? {};
  }
}
