import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { CartService } from '../../core/services/cart.service';
import { Drawer } from '../drawer/drawer';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-cart-drawer',
  imports: [CurrencyPipe, Drawer, Icon],
  templateUrl: './cart-drawer.html',
  styleUrl: './cart-drawer.scss',
})
export class CartDrawer {
  protected readonly cart = inject(CartService);
}
