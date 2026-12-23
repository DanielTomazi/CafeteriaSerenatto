import { Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Icon } from '../../shared/icon/icon';
import { formatPhone, phoneWhenNeeded } from './phone';

type FieldName = 'name' | 'email' | 'phone' | 'message';

const ERRORS: Record<FieldName, string> = {
  name: 'Conte como podemos chamar você.',
  email: 'Informe um email válido, como nome@exemplo.com.',
  phone: 'Informe o telefone com DDD, como (11) 99999-9999.',
  message: 'Escreva sua mensagem com pelo menos 10 caracteres.',
};

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private timer?: ReturnType<typeof setTimeout>;

  protected readonly status = signal<'idle' | 'sending' | 'sent'>('idle');
  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: '',
      preference: 'whatsapp',
      message: ['', [Validators.required, Validators.minLength(10)]],
      rating: 5,
      newsletter: false,
    },
    { validators: phoneWhenNeeded },
  );
  protected readonly rating = toSignal(this.form.controls.rating.valueChanges, { initialValue: 5 });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected errorFor(field: FieldName): string {
    const control = this.form.controls[field];
    const invalid = control.invalid || (field === 'phone' && this.form.hasError('phone'));
    return control.touched && invalid ? ERRORS[field] : '';
  }

  protected onPhone(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.form.controls.phone.setValue(formatPhone(input.value));
  }

  protected submit(): void {
    if (this.status() === 'sending') return;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      // Espera a tela marcar os erros antes de levar o foco ao primeiro deles.
      setTimeout(() => this.host.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    // Projeto demonstrativo: o envio é simulado. Troque por uma chamada HTTP ao integrar uma API.
    this.status.set('sending');
    this.timer = setTimeout(() => {
      this.form.reset();
      this.status.set('sent');
    }, 1400);
  }
}
