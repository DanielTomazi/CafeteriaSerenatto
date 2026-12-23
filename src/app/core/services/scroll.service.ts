import { Injectable, signal } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { prefersReducedMotion } from './motion';

gsap.registerPlugin(ScrollTrigger);

/** Rolagem suave (Lenis) sincronizada com as animações do ScrollTrigger. */
@Injectable({ providedIn: 'root' })
export class ScrollService {
  private lenis?: Lenis;
  private locks = 0;

  readonly activeSection = signal('');

  start(): void {
    if (this.lenis) return;
    if (!prefersReducedMotion()) {
      this.lenis = new Lenis({ lerp: 0.11 });
      this.lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => this.lenis?.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    // As fontes mudam a altura das seções; recalcula as posições quando chegam.
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  observeSections(ids: string[]): void {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) this.activeSection.set(entry.target.id);
          else if (this.activeSection() === entry.target.id) this.activeSection.set('');
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of ids) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
  }

  goTo(event: Event, id: string): void {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    history.replaceState(null, '', `#${id}`);
    if (this.lenis) this.lenis.scrollTo(target, { duration: 1.4, force: true });
    else target.scrollIntoView();
    target.focus({ preventScroll: true });
  }

  /** Trava a rolagem da página enquanto houver alguma janela aberta. */
  lock(): void {
    if (++this.locks === 1) {
      this.lenis?.stop();
      document.body.style.overflow = 'hidden';
    }
  }

  unlock(): void {
    this.locks = Math.max(0, this.locks - 1);
    if (this.locks === 0) {
      this.lenis?.start();
      document.body.style.overflow = '';
    }
  }
}
