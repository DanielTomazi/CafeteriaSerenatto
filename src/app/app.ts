import { Component, afterNextRender, inject } from '@angular/core';
import { NAV_LINKS } from './core/data/site.data';
import { ScrollService } from './core/services/scroll.service';
import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';
import { About } from './sections/about/about';
import { Contact } from './sections/contact/contact';
import { Flavor } from './sections/flavor/flavor';
import { Hero } from './sections/hero/hero';
import { Journey } from './sections/journey/journey';
import { Menu } from './sections/menu/menu';
import { Services } from './sections/services/services';
import { Space } from './sections/space/space';
import { CartDrawer } from './shared/cart-drawer/cart-drawer';
import { Toast } from './shared/toast/toast';

@Component({
  selector: 'app-root',
  imports: [
    Header,
    Hero,
    About,
    Services,
    Journey,
    Menu,
    Flavor,
    Space,
    Contact,
    Footer,
    CartDrawer,
    Toast,
  ],
  templateUrl: './app.html',
})
export class App {
  constructor() {
    const scroll = inject(ScrollService);
    afterNextRender(() => {
      scroll.start();
      scroll.observeSections(NAV_LINKS.map((link) => link.id));
    });
  }
}
