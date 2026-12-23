import { COFFEE_MATCHES } from '../data/site.data';
import { CoffeeMatch, FLAVOR_MAX, FlavorProfile } from '../models/flavor.model';

export interface FlavorResult {
  match: CoffeeMatch;
  affinity: number;
}

/** Ordena os cafés pela distância euclidiana entre os perfis, do mais próximo ao mais distante. */
export function rankCoffees(profile: FlavorProfile): FlavorResult[] {
  const furthest = FLAVOR_MAX * Math.sqrt(profile.length);
  return COFFEE_MATCHES.map((match) => {
    const distance = Math.hypot(...match.profile.map((value, i) => value - profile[i]));
    return { match, affinity: Math.round((1 - distance / furthest) * 100) };
  }).sort((a, b) => b.affinity - a.affinity);
}
