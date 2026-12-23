import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { prefersReducedMotion } from '../../core/services/motion';

/** Abre o elemento como uma cortina na primeira vez em que ele entra na tela. */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (prefersReducedMotion()) return;
      const animation = element.animate(
        [
          { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(48px)' },
          { clipPath: 'inset(0 0 0% 0)', transform: 'none' },
        ],
        { duration: 1100, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)', fill: 'backwards' },
      );
      animation.pause();

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          animation.play();
          observer.disconnect();
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
