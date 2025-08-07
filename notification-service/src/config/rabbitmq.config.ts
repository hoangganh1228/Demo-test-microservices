export const rabbitmqConfig = {
  url: process.env.RABBITMQ_URL || 'amqp://admin:admin@localhost:5672',
  queue: 'order_notifications',
  exchange: 'order_exchange',
  routingKey: 'order.created',
};