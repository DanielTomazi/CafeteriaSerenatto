import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-toast',
  imports: [Icon],
  template: `
    <div role="status">
      @if (toast.message(); as message) {
        <p><app-icon name="check2" /> {{ message }}</p>
      }
    </div>
  `,
  styles: `
    div {
      position: fixed;
      inset: auto 1rem 1.5rem;
      z-index: 60;
      display: grid;
      justify-items: center;
      pointer-events: none;
    }
    p {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.8rem 1.3rem;
      border-radius: var(--leaf-sm);
      background: var(--brass);
      color: var(--leaf-950);
      font-weight: 600;
      animation: rise 0.45s var(--ease);
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(24px);
      }
    }
  `,
})
export class Toast {
  protected readonly toast = inject(ToastService);
}
