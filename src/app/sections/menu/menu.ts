import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { CATEGORIES, PRODUCTS } from '../../core/data/catalog.data';
import { CategoryId, Product } from '../../core/models/catalog.model';
import { CartService } from '../../core/services/cart.service';
import { prefersReducedMotion } from '../../core/services/motion';
import { ToastService } from '../../core/services/toast.service';
import { Icon } from '../../shared/icon/icon';

/** Remove acentos e caixa para que "pao" encontre "Pão". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

@Component({
  selector: 'app-menu',
  imports: [CurrencyPipe, Icon],
  templateUrl: './menu.html',
  styleUrl: './menu.scss',
})
export class Menu {
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly photo = viewChild<ElementRef<HTMLImageElement>>('photo');

  protected readonly categories = CATEGORIES;
  protected readonly selectedId = signal<CategoryId>('tradicionais');
  protected readonly query = signal('');

  protected readonly searching = computed(() => normalize(this.query()).length > 0);
  protected readonly products = computed(() => {
    const term = normalize(this.query());
    return term
      ? PRODUCTS.filter((product) =>
          normalize(`${product.name} ${product.description}`).includes(term),
        )
      : PRODUCTS.filter((product) => product.category === this.selectedId());
  });
  /** Na busca, a foto acompanha o primeiro resultado encontrado. */
  protected readonly category = computed(() => {
    const id = this.searching() ? this.products()[0]?.category : this.selectedId();
    return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[0];
  });

  protected select(id: CategoryId): void {
    this.query.set('');
    this.selectedId.set(id);
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected add(product: Product): void {
    this.cart.add(product.id);
    this.toast.show(`${product.name} no seu pedido`);
    this.flyToCart();
  }

  /** Uma cópia da foto voa até a sacola do cabeçalho. */
  private flyToCart(): void {
    const photo = this.photo()?.nativeElement;
    const target = document.getElementById('cart-button');
    if (!photo || !target || prefersReducedMotion()) return;

    const from = photo.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);

    const clone = photo.cloneNode() as HTMLImageElement;
    clone.alt = '';
    Object.assign(clone.style, {
      position: 'fixed',
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
      margin: '0',
      zIndex: '70',
      pointerEvents: 'none',
      animation: 'none',
    });
    document.body.append(clone);
    clone.animate(
      [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(0.45) rotate(-10deg)`,
          opacity: 1,
          offset: 0.5,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(0.05) rotate(16deg)`, opacity: 0.5 },
      ],
      { duration: 850, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' },
    ).onfinish = () => clone.remove();
  }
}
