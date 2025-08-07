import { Injectable } from '@nestjs/common';
import { OrderCreatedEvent } from 'src/common/interface/event';

@Injectable()
export class NotificationService {
  async sendOrderConfirmationEmail(event: OrderCreatedEvent) {
    try {
      // Logic to send order confirmation email
      console.log('=== SENDING ORDER CONFIRMATION EMAIL ===');
      console.log(`To: ${event.customerEmail}`);
      console.log(`Customer: ${event.customerName}`);
      console.log(`Order ID: ${event.orderId}`);
      console.log(`Total Amount: $${event.totalAmount}`);
      console.log('Items:');
      event.items.forEach(item => {
        console.log(` - ${item.productName} (x${item.quantity}): $${item.price}`);
      });

      console.log(`Order Date: ${event.createdAt}`);
      console.log('=====================================');

      await this.simulateEmailSending();
      console.log(`✅ Order confirmation email sent to ${event.customerEmail}`);
    } catch (error) {
      console.error(`❌ Failed to send order confirmation email to ${event.customerEmail}`);
      console.error(error);
    }
  }

  async sendOrderStatusUpdate(orderId: string, status: string, customerEmail: string): Promise<void> {
    console.log('=== SENDING ORDER STATUS UPDATE ===');
    console.log(`To: ${customerEmail}`);
    console.log(`Order ID: ${orderId}`);
    console.log(`New Status: ${status.toUpperCase()}`);
    console.log('===================================');

    await this.simulateEmailSending();
    console.log(`✅ Order status update email sent to ${customerEmail}`);
  }

  private async simulateEmailSending(): Promise<void> {
    // Simulate email service processing time
    return new Promise(resolve => {
      setTimeout(resolve, Math.random() * 1000 + 500); // 0.5-1.5 seconds
    });
  }

  async sendWelcomeEmail(customerEmail: string, customerName: string): Promise<void> {
    console.log('=== SENDING WELCOME EMAIL ===');
    console.log(`To: ${customerEmail}`);
    console.log(`Customer: ${customerName}`);
    console.log('Welcome to our e-commerce platform!');
    console.log('=============================');

    await this.simulateEmailSending();
    console.log(`✅ Welcome email sent to ${customerEmail}`);
  }
}
