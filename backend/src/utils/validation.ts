import type { Response } from 'express';
import type { ApiErrorResponse, ValidationErrorDetail } from '../types/kofi.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function sendApiError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: ValidationErrorDetail[],
): Response {
  const body: ApiErrorResponse =
    details && details.length > 0
      ? { error: code, message, details }
      : { error: code, message };
  return res.status(status).json(body);
}

export function isPlainObject(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readRequiredString(
  value: unknown,
  field: string,
  minLength: number,
  maxLength: number,
  errors: ValidationErrorDetail[],
): string {
  if (typeof value !== 'string') {
    errors.push({ field, message: `${field} must be a string.` });
    return '';
  }
  const trimmed = value.trim();
  if (trimmed.length < minLength) {
    errors.push({
      field,
      message: `${field} must be at least ${minLength} characters.`,
    });
    return '';
  }
  if (trimmed.length > maxLength) {
    errors.push({
      field,
      message: `${field} must be at most ${maxLength} characters.`,
    });
    return '';
  }
  return trimmed;
}

export function readOptionalString(
  value: unknown,
  field: string,
  maxLength: number,
  errors: ValidationErrorDetail[],
): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== 'string') {
    errors.push({ field, message: `${field} must be a string.` });
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return undefined;
  }
  if (trimmed.length > maxLength) {
    errors.push({
      field,
      message: `${field} must be at most ${maxLength} characters.`,
    });
    return undefined;
  }
  return trimmed;
}

export function isValidEmail(email: string): boolean {
  return email.length <= 120 && EMAIL_PATTERN.test(email);
}
