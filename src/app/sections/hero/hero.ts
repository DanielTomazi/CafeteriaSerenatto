import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { prefersReducedMotion } from '../../core/services/motion';
import { ScrollService } from '../../core/services/scroll.service';
import type { CoffeeScene } from './coffee-scene';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  host: {
    '(window:scroll)': 'onScroll()',
    '(pointermove)': 'onPointer($event)',
  },
})
export class Hero {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private scene?: CoffeeScene;

  protected readonly scroll = inject(ScrollService);
  protected readonly sceneState = signal<'loading' | 'ready' | 'failed'>('loading');
  protected readonly titleWords = 'Sua pausa para desfrutar a vida.'.split(' ');

  constructor() {
    let destroyed = false;
    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      this.scene?.dispose();
    });

    afterNextRender(async () => {
      try {
        // Three.js fica em um pacote separado para não atrasar o texto do hero.
        const { CoffeeScene } = await import('./coffee-scene');
        if (destroyed) return;
        this.scene = new CoffeeScene(this.canvas().nativeElement, !prefersReducedMotion());
        this.onScroll();
        this.sceneState.set('ready');
      } catch {
        this.sceneState.set('failed'); // Sem WebGL: a foto da xícara assume o lugar.
      }
    });
  }

  protected stir(): void {
    this.scene?.stir();
  }

  protected onScroll(): void {
    this.scene?.setScroll(Math.min(scrollY / this.host.offsetHeight, 1));
  }

  protected onPointer(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    this.scene?.setPointer(
      (event.clientX / innerWidth) * 2 - 1,
      (event.clientY / innerHeight) * 2 - 1,
    );
  }
}
