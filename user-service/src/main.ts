import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import {
  grpcHeroClientOptions,
  grpcUserClientOptions,
} from 'grpc-client.options';
import { ClassSerializerInterceptor } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://admin:admin@localhost:5672'],
      queue: 'product_queue',
      // exchangeType: 'fanout',
      // exchange: 'order_created_exchange',
      queueOptions: {
        durable: true,
      },
      wildcards: true,
    },
  });

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.REDIS,
    options: {
      host: 'localhost',
      port: 6379,
      wildcards: true,
      password: 'secret_redis',
    },
  });

  app.connectMicroservice<MicroserviceOptions>(grpcHeroClientOptions);
  app.connectMicroservice<MicroserviceOptions>(grpcUserClientOptions);
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
