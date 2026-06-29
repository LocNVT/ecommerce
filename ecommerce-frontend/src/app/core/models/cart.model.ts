export interface Cart {
  id: number;
  userId: number;
  items: CartItem[];
  subTotal: number;
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productSku: string;
  productImageUrl?: string;
  unitPrice: number;
  discountPrice?: number;
  quantity: number;
  lineTotal: number;
  stockQuantity: number;
}

export interface LocalCartItem {
  productId: number;
  productName: string;
  productSku: string;
  productImageUrl?: string;
  unitPrice: number;
  discountPrice?: number;
  quantity: number;
}
