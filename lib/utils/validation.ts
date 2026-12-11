/**
 * lib/utils/validation.ts
 * Client-side checks for UX only. The future backend must validate again.
 */

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** Accepts international formats: digits, spaces, +, -, (, ). 8–20 digits. */
export function isValidPhone(value: string): boolean {
  const v = value.trim();
  if (!/^[+\d][\d\s\-()]*$/.test(v)) return false;
  const digits = v.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 20;
}

export function isFilled(value: string): boolean {
  return value.trim().length > 0;
}
