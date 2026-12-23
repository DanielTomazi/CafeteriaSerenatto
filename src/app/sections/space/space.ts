import { Component, computed, signal } from '@angular/core';
import { SPACE_FEATURES } from '../../core/data/site.data';
import { Reveal } from '../../shared/reveal/reveal.directive';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-space',
  imports: [Icon, Reveal],
  templateUrl: './space.html',
  styleUrl: './space.scss',
})
export class Space {
  protected readonly features = SPACE_FEATURES;
  protected readonly active = signal(0);
  /** No celular a foto é mais larga que a tela e desliza até o marcador ativo. */
  protected readonly focusX = computed(() => this.features[this.active()].x / 100);
}
