import { IconName } from '../../shared/icon/icons';

export type CategoryId = 'tradicionais' | 'especiais' | 'vitaminas' | 'paes' | 'doces' | 'salgados';

export interface Category {
  id: CategoryId;
  name: string;
  image: string;
  alt: string;
  description: string;
}

export interface Product {
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  price: number;
}

export interface CartLine {
  product: Product;
  quantity: number;
}

export interface Service {
  id: string;
  name: string;
  image: string;
  alt: string;
  summary: string;
  details: { title: string; text: string }[];
}

export interface JourneyStep {
  title: string;
  text: string;
}

export interface SpaceFeature {
  icon: IconName;
  title: string;
  text: string;
  /** Posição do marcador sobre a foto, em porcentagem. */
  x: number;
  y: number;
}
