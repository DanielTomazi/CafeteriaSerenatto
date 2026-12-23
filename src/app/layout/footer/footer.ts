import { Component, inject } from '@angular/core';
import { NAV_LINKS } from '../../core/data/site.data';
import { ScrollService } from '../../core/services/scroll.service';
import { Icon } from '../../shared/icon/icon';
import { IconName } from '../../shared/icon/icons';

@Component({
  selector: 'app-footer',
  imports: [Icon],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly scroll = inject(ScrollService);
  protected readonly links = NAV_LINKS;
  protected readonly year = new Date().getFullYear();
  protected readonly social: { icon: IconName; label: string; url: string }[] = [
    { icon: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/' },
    { icon: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/' },
    { icon: 'whatsapp', label: 'WhatsApp', url: 'https://www.whatsapp.com/' },
    { icon: 'twitter-x', label: 'X', url: 'https://x.com/' },
  ];
}
