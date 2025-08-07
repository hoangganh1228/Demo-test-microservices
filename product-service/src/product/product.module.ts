import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './product.entity';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ProductsRepository } from './product.repository';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports: [
    RedisModule,
    TypeOrmModule.forFeature([Product]),
    ClientsModule.register([
      {
        name: 'PRODUCT_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://admin:admin@localhost:5672'],
          queue: 'product_queue',
          queueOptions: {
            durable: true,
          },
          wildcards: true,
        },
      },
    ]),
  ],
  controllers: [ProductController],
  providers: [ProductService, ProductsRepository],
  exports: [ProductService, ProductsRepository],
})
export class ProductModule {}
