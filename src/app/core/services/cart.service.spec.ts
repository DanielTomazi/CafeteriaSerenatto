import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';

describe('CartService', () => {
  beforeEach(() => localStorage.clear());

  it('soma quantidades e total', () => {
    const cart = TestBed.inject(CartService);
    cart.add('cappuccino');
    cart.add('cappuccino');
    cart.add('cafe-italiano');
    expect(cart.count()).toBe(3);
    expect(cart.total()).toBe(36);
  });

  it('remove a linha quando a quantidade chega a zero', () => {
    const cart = TestBed.inject(CartService);
    cart.add('brownie');
    cart.decrease('brownie');
    expect(cart.lines()).toEqual([]);
  });

  it('persiste o pedido', () => {
    TestBed.inject(CartService).add('brownie');
    TestBed.tick();
    expect(localStorage.getItem('serenatto:cart')).toBe('{"brownie":1}');
  });

  it('descarta dados salvos inválidos', () => {
    localStorage.setItem('serenatto:cart', '{"brownie":-4,"cappuccino":"x","inexistente":2}');
    expect(TestBed.inject(CartService).count()).toBe(0);
  });

  it('escreve o pedido no link do WhatsApp', () => {
    const cart = TestBed.inject(CartService);
    cart.add('brownie');
    expect(decodeURIComponent(cart.checkoutUrl())).toContain('1x Brownie');
  });
});
