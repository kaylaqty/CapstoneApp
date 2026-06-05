export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export function isValidPassword(pw: string): boolean {
  return pw.length >= 6;
}

export interface FieldError {
  field: string;
  message: string;
}

export function validateRegistration(args: {
  name: string;
  email: string;
  password: string;
}): FieldError | null {
  if (!isNonEmpty(args.name)) return { field: 'name', message: 'Please enter your name.' };
  if (!isValidEmail(args.email)) return { field: 'email', message: 'Enter a valid email.' };
  if (!isValidPassword(args.password))
    return { field: 'password', message: 'Password must be at least 6 characters.' };
  return null;
}
