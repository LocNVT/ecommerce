export enum OrderStatus {
  Pending = 1,
  Confirmed = 2,
  Processing = 3,
  Shipped = 4,
  Delivered = 5,
  Cancelled = 6,
  Refunded = 7
}

export const OrderStatusLabels: Record<number, string> = {
  1: 'Pending',
  2: 'Confirmed',
  3: 'Processing',
  4: 'Shipped',
  5: 'Delivered',
  6: 'Cancelled',
  7: 'Refunded'
};

/** Maps a numeric OrderStatus to its orderStatus.* translation key. */
export const OrderStatusKeys: Record<number, string> = {
  1: 'pending',
  2: 'confirmed',
  3: 'processing',
  4: 'shipped',
  5: 'delivered',
  6: 'cancelled',
  7: 'refunded'
};

/**
 * Mirrors the backend's OrderStatusPolicy (ECommerce.Domain/Policies/OrderStatusPolicy.cs).
 * Used to render only legal next-status actions; the backend is the source of truth and
 * still rejects illegal transitions independently.
 */
export const ORDER_STATUS_TRANSITIONS: Record<number, OrderStatus[]> = {
  [OrderStatus.Pending]: [OrderStatus.Confirmed, OrderStatus.Cancelled],
  [OrderStatus.Confirmed]: [OrderStatus.Processing, OrderStatus.Cancelled],
  [OrderStatus.Processing]: [OrderStatus.Shipped, OrderStatus.Cancelled],
  [OrderStatus.Shipped]: [OrderStatus.Delivered],
  [OrderStatus.Delivered]: [OrderStatus.Refunded],
  [OrderStatus.Cancelled]: [],
  [OrderStatus.Refunded]: []
};

export function allowedNextStatuses(status: OrderStatus): OrderStatus[] {
  return ORDER_STATUS_TRANSITIONS[status] ?? [];
}

export interface Order {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  subTotal: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  totalAmount: number;
  notes?: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  createdAt: string;
  itemCount?: number;
  customerName?: string;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productSku: string;
  productImageUrl?: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface PlaceOrderRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  notes?: string;
  items: { productId: number; quantity: number }[];
}
