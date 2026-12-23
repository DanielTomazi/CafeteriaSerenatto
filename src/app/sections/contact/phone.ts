import { AbstractControl, ValidationErrors } from '@angular/forms';

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  const split = digits.length > 10 ? 7 : 6;
  const start = `(${digits.slice(0, 2)}) ${digits.slice(2, split)}`;
  return digits.length > split ? `${start}-${digits.slice(split)}` : start;
}

/** O telefone só é opcional para quem prefere resposta por email. */
export function phoneWhenNeeded(form: AbstractControl): ValidationErrors | null {
  const digits = String(form.get('phone')?.value ?? '').replace(/\D/g, '');
  const optional = form.get('preference')?.value === 'email' && digits.length === 0;
  return optional || digits.length >= 10 ? null : { phone: true };
}
