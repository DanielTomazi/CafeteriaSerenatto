import { CoffeeMatch } from '../models/flavor.model';
import { JourneyStep, Service, SpaceFeature } from '../models/catalog.model';

export const NAV_LINKS = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'cardapio', label: 'Cardápio' },
  { id: 'sabor', label: 'Seu café' },
  { id: 'espaco', label: 'Espaço' },
  { id: 'contato', label: 'Contato' },
];

export const SERVICES: Service[] = [
  {
    id: 'bistro',
    name: 'Café & Bistrô',
    image: 'images/cafe.webp',
    alt: 'Balcão da cafeteria com vitrine de doces e salgados',
    summary:
      'Uma ampla variedade de cafés, smoothies, salgados e sobremesas para quem busca um lugar tranquilo e aconchegante.',
    details: [
      {
        title: 'Café',
        text: 'Temos um excelente espaço para alimentação e descanso, com a vitrine recheada de doces, salgados, cafés tradicionais e especiais para desfrutar seus melhores momentos.',
      },
      {
        title: 'Bistrô',
        text: 'Além de cafés o dia todo, oferecemos refeições em horário de almoço (11h às 15h) com pratos deliciosos de bistrô!',
      },
      {
        title: 'Coworking',
        text: 'Temos espaço adequado para trabalho, com conexão de internet de alta velocidade e instalações confortáveis para reuniões.',
      },
    ],
  },
  {
    id: 'buffet',
    name: 'Buffet',
    image: 'images/buffet.webp',
    alt: 'Mesa de buffet com pães, doces e garrafas térmicas',
    summary:
      'Buffet e catering personalizado para eventos, produções e celebrações, com menu adaptável às suas preferências.',
    details: [
      {
        title: 'Eventos',
        text: 'Organizamos buffet com cardápios variados e personalizados para casamentos, festas de aniversário e outros eventos!',
      },
      {
        title: 'Catering',
        text: 'Oferecemos serviço de alimentação variada para coffee breaks, produções e bastidores.',
      },
    ],
  },
  {
    id: 'delivery',
    name: 'Delivery',
    image: 'images/delivery.webp',
    alt: 'Caixa de entrega aberta com comidas diversas',
    summary:
      'O mesmo cardápio variado de sempre no conforto de casa, sem perder nosso sabor e padrão de qualidade.',
    details: [
      {
        title: 'Encomendas para eventos',
        text: 'Produzimos e entregamos os itens de café de nosso cardápio em grandes quantidades para seus eventos! Basta entrar em contato e fazer a reserva com 72h de antecedência.',
      },
      {
        title: 'Entrega por aplicativo',
        text: 'Entregamos pelos aplicativos iFood e Rappi. Consulte nosso cardápio por lá e faça seu pedido!',
      },
    ],
  },
];

export const JOURNEY: JourneyStep[] = [
  {
    title: 'Seleção',
    text: 'Tudo começa na escolha. Só seguem adiante os grãos inteiros, maduros e sem defeitos.',
  },
  {
    title: 'Torra',
    text: 'O calor revela chocolate e caramelo. O ponto certo equilibra corpo, doçura e aroma.',
  },
  {
    title: 'Moagem',
    text: 'Fina para o expresso, média para o V60. Moemos na hora para o aroma chegar inteiro.',
  },
  {
    title: 'Extração',
    text: 'Água, tempo e pressão na medida de cada método. O resto é com você e a sua pausa.',
  },
];

export const SPACE_FEATURES: SpaceFeature[] = [
  {
    icon: 'heart',
    title: 'Pet friendly',
    text: 'Seu companheiro de quatro patas é tão bem-vindo quanto você.',
    x: 30,
    y: 78,
  },
  {
    icon: 'balloon',
    title: 'Para crianças',
    text: 'Um espaço preparado para receber famílias com tranquilidade.',
    x: 11,
    y: 55,
  },
  {
    icon: 'person-wheelchair',
    title: 'Acessível',
    text: 'Ambiente preparado para receber pessoas com deficiência.',
    x: 84,
    y: 72,
  },
  {
    icon: 'wifi',
    title: 'Coworking',
    text: 'Internet de alta velocidade e mesas confortáveis para reuniões.',
    x: 64,
    y: 26,
  },
];

/** Perfis sensoriais na ordem: corpo, acidez, doçura, intensidade, cremosidade. */
export const COFFEE_MATCHES: CoffeeMatch[] = [
  {
    productId: 'cafe-serenatto',
    profile: [3.5, 2, 4, 3, 2],
    reason: 'Equilíbrio é a sua medida: chocolate, caramelo e nenhuma pressa.',
  },
  {
    productId: 'cafe-italiano',
    profile: [5, 2, 1.5, 5, 3],
    reason: 'Você quer presença. Curto, encorpado e direto ao ponto.',
  },
  {
    productId: 'cappuccino',
    profile: [3, 1, 4, 2, 5],
    reason: 'Conforto em forma de espuma: cremoso, suave e adocicado.',
  },
  {
    productId: 'aeropress',
    profile: [4, 3.5, 2, 4, 1.5],
    reason: 'Intensidade com clareza: a pressão acentua o aroma do grão.',
  },
  {
    productId: 'hario-v60',
    profile: [1.5, 4.5, 3, 2, 0.5],
    reason: 'Leve e brilhante, para perceber cada nota do grão.',
  },
  {
    productId: 'cafe-gelado',
    profile: [2.5, 1, 3, 3.5, 3.5],
    reason: 'Torra escura, gelo e leite: refrescante sem perder a força.',
  },
];
