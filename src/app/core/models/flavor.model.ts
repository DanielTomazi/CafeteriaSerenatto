export const FLAVOR_AXES = ['Corpo', 'Acidez', 'Doçura', 'Intensidade', 'Cremosidade'] as const;

export const FLAVOR_MAX = 5;

/** Uma nota de 0 a 5 para cada eixo de FLAVOR_AXES, na mesma ordem. */
export type FlavorProfile = readonly number[];

export interface CoffeeMatch {
  productId: string;
  profile: FlavorProfile;
  reason: string;
}
