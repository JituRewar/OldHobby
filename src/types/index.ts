export type ProductStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type ShippingStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  altText?: string | null;
  displayOrder: number;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  basePrice: number;
  discountPrice?: number | null;
  sku: string;
  stockQuantity: number;
  status: ProductStatus;
  isFeatured: boolean;
  categoryId: string;
  category?: Category;
  images: ProductImage[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  priceAtPurchase: number;
  product?: Product;
}

export interface Order {
  id: string;
  userId?: string | null;
  guestEmail?: string | null;
  guestName?: string | null;
  shippingAddress: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  shippingStatus: ShippingStatus;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
  maxStock: number;
  variantId?: string;
  size?: string;
}
