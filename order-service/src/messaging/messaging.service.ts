import { Injectable, Logger } from '@nestjs/common';
import * as amqp from 'amqplib';
import { OrderCreatedEvent, QueueNames } from 'src/common/interface/events';
import { rabbitmqConfig } from 'src/config/rabbitmq.config';

@Injectable()
export class MessagingService {
  private readonly logger = new Logger(MessagingService.name);
  private connection: any;
  private channel: any;

  async connect(): Promise<void> {
    try {
      this.connection = await amqp.connect(rabbitmqConfig.url);
      this.channel = await this.connection.createChannel();
      
      // Tạo queue với durability
      await this.channel.assertQueue(QueueNames.ORDER_NOTIFICATIONS, {
        durable: true,
      });
      
      this.logger.log('Connected to RabbitMQ successfully');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ', error);
      throw error;
    }
  }

  async publishOrderCreated(event: OrderCreatedEvent): Promise<void> {
    try {
      if (!this.channel) {
        await this.connect();
      }

      const message = Buffer.from(JSON.stringify(event));
      
      const published = this.channel.sendToQueue(
        QueueNames.ORDER_NOTIFICATIONS,
        message,
        { persistent: true }
      );

      if (published) {
        console.log(`Order created event published: ${event.orderId}`);
      } else {
        console.warn('Failed to publish order created event');
      }
    } catch (error) {
      console.error('Error publishing order created event', error);
      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.logger.log('RabbitMQ connection closed');
    } catch (error) {
      this.logger.error('Error closing RabbitMQ connection', error);
    }
  }
}
