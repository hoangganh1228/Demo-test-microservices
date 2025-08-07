import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const port = process.env.PORT || 3002;
  await app.listen(port);
  console.log(`Notification Service running on http://localhost:${port}`);
  console.log('Listening for RabbitMQ messages...');
}
bootstrap();
