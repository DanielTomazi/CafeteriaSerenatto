import { Component, computed, inject, signal } from '@angular/core';
import { NAV_LINKS } from '../../core/data/site.data';
import { CartService } from '../../core/services/cart.service';
import { ScrollService } from '../../core/services/scroll.service';
import { ThemeService } from '../../core/services/theme.service';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-header',
  imports: [Icon],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: {
    '(window:scroll)': 'onScroll()',
    '(window:resize)': 'onResize()',
    '(document:keydown.escape)': 'setMenu(false)',
  },
})
export class Header {
  protected readonly scroll = inject(ScrollService);
  protected readonly cart = inject(CartService);
  protected readonly themes = inject(ThemeService);

  protected readonly links = NAV_LINKS;
  protected readonly menuOpen = signal(false);
  protected readonly solid = signal(false);
  protected readonly themeLabel = computed(() =>
    this.themes.theme() === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro',
  );

  protected onScroll(): void {
    this.solid.set(scrollY > 60);
  }

  protected onResize(): void {
    if (innerWidth >= 1024) this.setMenu(false);
  }

  protected setMenu(open: boolean): void {
    if (open === this.menuOpen()) return;
    this.menuOpen.set(open);
    if (open) this.scroll.lock();
    else this.scroll.unlock();
  }

  protected navigate(event: Event, id: string): void {
    this.setMenu(false);
    this.scroll.goTo(event, id);
  }
}
