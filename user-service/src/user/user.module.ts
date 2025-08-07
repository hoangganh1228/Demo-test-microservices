import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UsersRepository } from './user.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { RedisModule } from 'src/redis/redis.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { grpcUserClientOptions } from 'grpc-client.options';
import { CreateUserHandler } from './commands/handlers/create-user.handler';
import { GetUserHandler } from './queries/handlers/get-user.handler';

@Module({
  imports: [
    RedisModule,
    TypeOrmModule.forFeature([User]),
    ClientsModule.register([
      {
        name: 'RMQ_SERVICE',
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
    ClientsModule.register([
      {
        name: 'GRPC_SERVICE',
        ...grpcUserClientOptions,
      },
    ]),
  ],
  controllers: [UserController],
  providers: [UserService, UsersRepository, CreateUserHandler, GetUserHandler],
  exports: [UserService, UsersRepository],
})
export class UserModule {}
