export interface OrderCreatedEvent {
  orderId: number;
  customerId: number;
  customerEmail: string;
  customerName: string;
  totalAmount: number;
  items: OrderItem[];
  createdAt: Date;
}

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
}

export interface NotificationSentEvent {
  orderId: string;
  type: 'email' | 'sms';
  recipient: string;
  sentAt: Date;
  status: 'sent' | 'failed';
}

export enum MessagePatterns {
  ORDER_CREATED = 'order.created',
  NOTIFICATION_SENT = 'notification.sent'
}

export enum QueueNames {
  ORDER_NOTIFICATIONS = 'order_notifications',
  ORDER_EVENTS = 'order_events'
}
