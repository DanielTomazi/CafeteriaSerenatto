import { PRODUCTS } from '../data/catalog.data';
import { COFFEE_MATCHES } from '../data/site.data';
import { FLAVOR_AXES } from '../models/flavor.model';
import { rankCoffees } from './flavor-match';

describe('rankCoffees', () => {
  it('dá 100% de afinidade ao café com o mesmo perfil', () => {
    for (const { productId, profile } of COFFEE_MATCHES) {
      const [best] = rankCoffees(profile);
      expect(best.match.productId).toBe(productId);
      expect(best.affinity).toBe(100);
    }
  });

  it('só recomenda cafés do cardápio, com perfil completo', () => {
    for (const { productId, profile } of COFFEE_MATCHES) {
      expect(PRODUCTS.some((product) => product.id === productId)).toBe(true);
      expect(profile.length).toBe(FLAVOR_AXES.length);
    }
  });
});
