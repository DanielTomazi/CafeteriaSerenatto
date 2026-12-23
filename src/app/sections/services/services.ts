import { Component, inject, signal } from '@angular/core';
import { SERVICES } from '../../core/data/site.data';
import { Service } from '../../core/models/catalog.model';
import { ScrollService } from '../../core/services/scroll.service';
import { Drawer } from '../../shared/drawer/drawer';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-services',
  imports: [Drawer, Icon],
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class Services {
  private readonly scroll = inject(ScrollService);

  protected readonly services = SERVICES;
  protected readonly active = signal(0);
  protected readonly drawerOpen = signal(false);
  protected readonly selected = signal<Service>(SERVICES[0]);

  protected showDetails(service: Service, index: number): void {
    this.active.set(index);
    this.selected.set(service);
    this.drawerOpen.set(true);
  }

  protected contact(event: Event): void {
    this.drawerOpen.set(false);
    this.scroll.goTo(event, 'contato');
  }
}
