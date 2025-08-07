import { Injectable, Logger } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { Repository } from 'typeorm';
import { MessagingService } from 'src/messaging/messaging.service';
import { OrderCreatedEvent } from 'src/common/interface/events';

@Injectable()
export class OrderService {
  // private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly messagingService: MessagingService,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    try {
      const totalAmount = createOrderDto.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );

      // Tạo order
      const order = this.orderRepository.create({
        ...createOrderDto,
        totalAmount,
      });
      
      const savedOrder = await this.orderRepository.save(order);
      console.log(`Order created: ${savedOrder.id}`);

      const orderCreatedEvent: OrderCreatedEvent = {
        orderId: savedOrder.id,
        customerId: savedOrder.customerId,
        customerEmail: savedOrder.customerEmail,
        customerName: savedOrder.customerName,
        totalAmount: savedOrder.totalAmount,
        items: savedOrder.items,
        createdAt: savedOrder.createdAt,
      };

      await this.messagingService.publishOrderCreated(orderCreatedEvent);

      return savedOrder;

    } catch (error) {
      console.error('Error creating order', error);
      throw error;
    }
  }

}
