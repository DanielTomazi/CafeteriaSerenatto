import {
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ScrollService } from '../../core/services/scroll.service';
import { Icon } from '../icon/icon';

/** Painel lateral baseado em <dialog>: foco preso, Esc e fundo inerte são nativos. */
@Component({
  selector: 'app-drawer',
  imports: [Icon],
  templateUrl: './drawer.html',
  styleUrl: './drawer.scss',
})
export class Drawer {
  private readonly scroll = inject(ScrollService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private locked = false;

  readonly open = input.required<boolean>();
  readonly heading = input.required<string>();
  readonly closed = output<void>();

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.open() && !dialog.open) {
        dialog.showModal();
        this.setLock(true);
      } else if (!this.open() && dialog.open) {
        dialog.close();
      }
    });
    inject(DestroyRef).onDestroy(() => this.setLock(false));
  }

  protected onClose(): void {
    this.setLock(false);
    this.closed.emit();
  }

  protected onBackdrop(event: MouseEvent): void {
    const dialog = this.dialog().nativeElement;
    if (event.target === dialog) dialog.close();
  }

  private setLock(locked: boolean): void {
    if (locked === this.locked) return;
    this.locked = locked;
    if (locked) this.scroll.lock();
    else this.scroll.unlock();
  }
}
