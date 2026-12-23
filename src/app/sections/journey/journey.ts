import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { gsap } from 'gsap';
import { JOURNEY } from '../../core/data/site.data';

@Component({
  selector: 'app-journey',
  templateUrl: './journey.html',
  styleUrl: './journey.scss',
})
export class Journey {
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  protected readonly steps = JOURNEY;

  constructor() {
    const media = gsap.matchMedia();
    inject(DestroyRef).onDestroy(() => media.revert());

    afterNextRender(() => {
      // No celular a trilha é um carrossel nativo com encaixe; o pin existe só em telas largas.
      media.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const stage = this.stage().nativeElement;
        const track = this.track().nativeElement;
        const distance = () => track.scrollWidth - innerWidth;

        const timeline = gsap.timeline({
          defaults: { ease: 'none', duration: 1 },
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        timeline
          .to(track, { x: () => -distance() }, 0)
          .fromTo(stage.querySelector('.backdrop'), { xPercent: 0 }, { xPercent: -16 }, 0)
          .fromTo(
            stage.querySelector('.thread'),
            { clipPath: 'inset(-20% 100% -20% 0%)' },
            { clipPath: 'inset(-20% 0% -20% 0%)' },
            0,
          );
      });
    });
  }
}
