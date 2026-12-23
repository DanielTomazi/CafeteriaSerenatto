import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { gsap } from 'gsap';

@Component({
  selector: 'app-about',
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  private readonly text = viewChild.required<ElementRef<HTMLElement>>('text');
  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');

  protected readonly words =
    'Aqui o café chega sem pressa. Entre plantas, luz natural e o cheiro da torra, cada mesa é um convite para respirar, conversar e ficar mais um pouco.'.split(
      ' ',
    );

  constructor() {
    const media = gsap.matchMedia();
    inject(DestroyRef).onDestroy(() => media.revert());

    afterNextRender(() => {
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const text = this.text().nativeElement;
        gsap.fromTo(
          text.children,
          { opacity: 0.18 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: text, start: 'top 82%', end: 'bottom 48%', scrub: true },
          },
        );

        const frame = this.frame().nativeElement;
        gsap.fromTo(
          frame,
          { clipPath: 'inset(12% 22% 12% 22% round 6px 110px 6px 110px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
            ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top 90%', end: 'center 50%', scrub: true },
          },
        );
        gsap.fromTo(
          frame.querySelector('img'),
          { scale: 1.3 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });
    });
  }
}
