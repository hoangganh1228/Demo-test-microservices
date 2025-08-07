import { NestFactory } from '@nestjs/core';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [config.get<string>('RABBITMQ_URL')!],
      queue: config.get<string>('RABBITMQ_QUEUE')!,
      queueOptions: {
        durable: true,
      },
      wildcards: true,
    },
  });

  await app.startAllMicroservices();
  app.useGlobalInterceptors(new LoggingInterceptor());

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
