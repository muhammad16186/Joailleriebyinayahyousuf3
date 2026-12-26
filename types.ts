export type NavTab = 'home' | 'explore' | 'bag' | 'offers' | 'atelier';

export type ProductCategory =
  | 'All'
  | 'Rs. 200 Edit'
  | 'Kundan Jewellery'
  | 'Drops'
  | 'Studs'
  | 'Hoops'
  | 'Chandeliers'
  | 'Rings';

export type WireOption = 'brass' | 'copper';

export interface Product {
  id: string;
  name: string;
  price: number;
  collection: 'Rs. 200 Edit' | 'Hoops' | 'Signature Earrings' | 'Rings' | 'Kundan Jewellery';
  category: Exclude<ProductCategory, 'All' | 'Rs. 200 Edit'>;
  image: string;
  description: string;
  featured?: boolean;
  bundleGroup?: 'trio-500' | 'trio-800';
  imagePosition?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  wire: WireOption;
}

export interface PlacedOrderItem {
  productId: string;
  name: string;
  category?: string;
  collection?: string;
  image?: string;
  price: number;
  quantity: number;
  wire: WireOption;
}

export interface PlacedOrder {
  orderNumber: string;
  createdAt: string;
  placedAtTime?: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  billingAddress?: string;
  shippingAddress?: string;
  shippingSameAsBilling?: boolean;
  paymentMethod: 'cod' | 'transfer';
  items: PlacedOrderItem[];
  subtotal: number;
  bundleDiscount: number;
  trio500Sets?: number;
  trio800Sets?: number;
  afterPromoSubtotal?: number;
  deliveryFee: number;
  total: number;
  note?: string;
  promoCode?: string;
  promoPercent?: number;
  promoDiscount?: number;
  jotformSubmissionId?: string;
  submittedToJotform?: boolean;
}

export interface OfferItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  savingsText: string;
  filterCategory: ProductCategory;
  targetPrice: number;
  bundleSize: number;
  bundlePrice: number;
  formUrl: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  group: 'Craft & Care' | 'Orders & Payment' | 'Shipping & Custom';
}
