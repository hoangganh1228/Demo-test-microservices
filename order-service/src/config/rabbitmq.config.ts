export const rabbitmqConfig = {
  url: process.env.RABBITMQ_URL || 'amqp://admin:admin@localhost:5672',
  queue: 'order_notifications',     // Name of the queue to listen to or producer to send messages
  exchange: 'order_exchange',       // name of the exchange to publish messages to and type of exchange default is 'direct'
  // exchangeType: 'topic',           // Type of the exchange, can be 'direct', 'fanout', 'topic', etc.
  routingKey: 'order.created',      // routing key for the messages or can understand as address of the message
};