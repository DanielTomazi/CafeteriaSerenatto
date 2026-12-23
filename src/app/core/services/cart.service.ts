import { Injectable, computed, effect, signal } from '@angular/core';
import { PRODUCTS } from '../data/catalog.data';
import { CartLine } from '../models/catalog.model';
import { readStorage, writeStorage } from './storage';

type Quantities = Record<string, number>;

const MAX_QUANTITY = 99;

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly quantities = signal<Quantities>(this.restore());

  readonly isOpen = signal(false);

  readonly lines = computed<CartLine[]>(() =>
    Object.entries(this.quantities()).flatMap(([id, quantity]) => {
      const product = PRODUCTS.find((item) => item.id === id);
      return product ? [{ product, quantity }] : [];
    }),
  );
  readonly count = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  readonly total = computed(() =>
    this.lines().reduce((sum, line) => sum + line.quantity * line.product.price, 0),
  );

  /** Link que abre o WhatsApp com o resumo do pedido já escrito. */
  readonly checkoutUrl = computed(() => {
    const items = this.lines().map(
      ({ product, quantity }) =>
        `${quantity}x ${product.name} (${currency.format(product.price * quantity)})`,
    );
    const text = [
      'Olá, Serenatto! Gostaria de fazer um pedido:',
      ...items,
      `Total: ${currency.format(this.total())}`,
    ].join('\n');
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  });

  constructor() {
    effect(() => writeStorage('cart', JSON.stringify(this.quantities())));
  }

  add(id: string): void {
    this.setQuantity(id, (this.quantities()[id] ?? 0) + 1);
  }

  decrease(id: string): void {
    this.setQuantity(id, (this.quantities()[id] ?? 0) - 1);
  }

  remove(id: string): void {
    this.setQuantity(id, 0);
  }

  clear(): void {
    this.quantities.set({});
  }

  private setQuantity(id: string, quantity: number): void {
    this.quantities.update((current) => {
      const next = { ...current };
      if (quantity > 0) next[id] = Math.min(quantity, MAX_QUANTITY);
      else delete next[id];
      return next;
    });
  }

  private restore(): Quantities {
    try {
      const saved: unknown = JSON.parse(readStorage('cart') ?? '{}');
      if (!saved || typeof saved !== 'object') return {};
      return Object.fromEntries(
        Object.entries(saved).filter(
          ([, quantity]) => Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY,
        ),
      );
    } catch {
      return {};
    }
  }
}
