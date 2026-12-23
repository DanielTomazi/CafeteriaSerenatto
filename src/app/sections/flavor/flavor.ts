import { CurrencyPipe } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { gsap } from 'gsap';
import { PRODUCTS } from '../../core/data/catalog.data';
import { Product } from '../../core/models/catalog.model';
import { FLAVOR_AXES, FLAVOR_MAX, FlavorProfile } from '../../core/models/flavor.model';
import { CartService } from '../../core/services/cart.service';
import { FlavorResult, rankCoffees } from '../../core/services/flavor-match';
import { prefersReducedMotion } from '../../core/services/motion';
import { ToastService } from '../../core/services/toast.service';

const CENTER = 250;
const RADIUS = 165;
const LABEL_RADIUS = 190;
const STEP = 0.5;
/** Cada rótulo cresce para fora do gráfico, sem invadir os anéis. */
const LABEL_ANCHORS = ['middle', 'start', 'middle', 'middle', 'end'];

interface Point {
  x: number;
  y: number;
}

function pointAt(axis: number, radius: number): Point {
  const angle = (axis / FLAVOR_AXES.length) * Math.PI * 2 - Math.PI / 2;
  return { x: CENTER + Math.cos(angle) * radius, y: CENTER + Math.sin(angle) * radius };
}

function toPolygon(points: Point[]): string {
  return points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

@Component({
  selector: 'app-flavor',
  imports: [CurrencyPipe],
  templateUrl: './flavor.html',
  styleUrl: './flavor.scss',
})
export class Flavor {
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly chart = viewChild.required<ElementRef<SVGSVGElement>>('chart');
  private tween?: gsap.core.Tween;

  protected readonly center = CENTER;
  protected readonly max = FLAVOR_MAX;
  protected readonly dragging = signal<number | null>(null);
  protected readonly profile = signal<FlavorProfile>([3.5, 2, 4, 3, 2]);

  protected readonly rings = [1, 2, 3, 4, 5].map((level) =>
    toPolygon(FLAVOR_AXES.map((_, axis) => pointAt(axis, (level / FLAVOR_MAX) * RADIUS))),
  );
  protected readonly axes = FLAVOR_AXES.map((name, axis) => ({
    name,
    end: pointAt(axis, RADIUS),
    label: pointAt(axis, LABEL_RADIUS),
    anchor: LABEL_ANCHORS[axis],
  }));

  protected readonly handles = computed(() =>
    this.profile().map((value, axis) => pointAt(axis, (value / FLAVOR_MAX) * RADIUS)),
  );
  protected readonly shape = computed(() => toPolygon(this.handles()));
  private readonly ranking = computed(() => rankCoffees(this.profile()));
  protected readonly best = computed(() => this.withProduct(this.ranking()[0]));
  protected readonly alternatives = computed(() =>
    this.ranking()
      .slice(1, 4)
      .map((result) => this.withProduct(result)),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.tween?.kill());
  }

  protected startDrag(event: PointerEvent, axis: number): void {
    this.tween?.kill();
    (event.target as Element).setPointerCapture(event.pointerId);
    this.dragging.set(axis);
  }

  protected drag(event: PointerEvent): void {
    const axis = this.dragging();
    if (axis === null) return;
    const matrix = this.chart().nativeElement.getScreenCTM();
    if (!matrix) return;

    // Projeta o ponteiro sobre o eixo: só a distância ao longo dele importa.
    const pointer = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const end = pointAt(axis, 1);
    const along = (pointer.x - CENTER) * (end.x - CENTER) + (pointer.y - CENTER) * (end.y - CENTER);
    this.setValue(axis, (along / RADIUS) * FLAVOR_MAX);
  }

  protected onKey(event: KeyboardEvent, axis: number): void {
    const value = this.profile()[axis];
    const next: Record<string, number> = {
      ArrowUp: value + STEP,
      ArrowRight: value + STEP,
      ArrowDown: value - STEP,
      ArrowLeft: value - STEP,
      Home: 0,
      End: FLAVOR_MAX,
    };
    if (!(event.key in next)) return;
    event.preventDefault();
    this.tween?.kill();
    this.setValue(axis, next[event.key]);
  }

  /** Anima o gráfico até o perfil de um café. */
  protected morphTo(target: FlavorProfile): void {
    this.tween?.kill();
    const from = this.profile();
    const state = { progress: 0 };
    this.tween = gsap.to(state, {
      progress: 1,
      duration: prefersReducedMotion() ? 0 : 0.9,
      ease: 'back.out(1.4)',
      onUpdate: () =>
        this.profile.set(
          from.map((value, i) => gsap.utils.interpolate(value, target[i], state.progress)),
        ),
    });
  }

  protected add(product: Product): void {
    this.cart.add(product.id);
    this.toast.show(`${product.name} no seu pedido`);
  }

  private setValue(axis: number, value: number): void {
    const clamped = Math.min(FLAVOR_MAX, Math.max(0, Math.round(value * 10) / 10));
    this.profile.update((profile) => profile.map((old, i) => (i === axis ? clamped : old)));
  }

  private withProduct(result: FlavorResult): FlavorResult & { product: Product } {
    const product = PRODUCTS.find((item) => item.id === result.match.productId);
    if (!product) throw new Error(`Produto inexistente: ${result.match.productId}`);
    return { ...result, product };
  }
}
