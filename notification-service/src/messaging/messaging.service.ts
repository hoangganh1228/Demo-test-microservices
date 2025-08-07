import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import * as amqp from "amqplib";
import { OrderCreatedEvent, QueueNames } from "src/common/interface/event";
import { rabbitmqConfig } from "src/config/rabbitmq.config";
import { NotificationService } from "src/notification/notification.service";

@Injectable()
export class MessagingService implements OnModuleInit, OnModuleDestroy {
  private connection: any;
  private channel: any;

  constructor(private readonly notificationsService: NotificationService) {}

  async onModuleInit(): Promise<void> {
    await this.connect();
    await this.startListening();
  }

  async connect(): Promise<void> {
    try {
      this.connection = await amqp.connect(rabbitmqConfig.url);
      this.channel = await this.connection.createChannel();
      
      // Tạo queue với durability
      await this.channel.assertQueue(QueueNames.ORDER_NOTIFICATIONS, {
        durable: true,
      });
      
      // Set prefetch count để xử lý message một cách cân bằng
      await this.channel.prefetch(1);
      
      console.log('Connected to RabbitMQ successfully');
    } catch (error) {
      console.error('Failed to connect to RabbitMQ', error);
      // Retry connection after 5 seconds
      setTimeout(() => this.connect(), 5000);
    }
  }

  async startListening(): Promise<void> {
    try {
      if (!this.channel) {
        await this.connect();
      }

      await this.channel.consume(
        QueueNames.ORDER_NOTIFICATIONS,
        async (message: any) => {
          if (message) {
            try {
              const event: OrderCreatedEvent = JSON.parse(message.content.toString());
              console.log(`Processing order created event: ${event.orderId}`);

              // Xử lý event
              await this.notificationsService.sendOrderConfirmationEmail(event);
              
              // Acknowledge message sau khi xử lý thành công
              this.channel.ack(message);

              console.log(`Successfully processed order: ${event.orderId}`);
            } catch (error) {
              console.error('Error processing message', error);

              // Reject message và không requeue nếu có lỗi
              this.channel.nack(message, false, false);
            }
          }
        },
        {
          noAck: false, // Manual acknowledgment
        }
      );

      console.log('Started listening for order events');
    } catch (error) {
      console.error('Error starting message listener', error);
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
      console.log('RabbitMQ connection closed');
    } catch (error) {
      console.error('Error closing RabbitMQ connection', error);
    }
  }
}