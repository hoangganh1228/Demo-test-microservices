import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagingModule } from 'src/messaging/messaging.module';
import { Order } from './entities/order.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order]),
    MessagingModule,
  ],
  controllers: [OrderController],
  providers: [OrderService],
})
export class OrderModule {}
