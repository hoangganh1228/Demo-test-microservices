import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';

export const grpcHeroClientOptions: GrpcOptions = {
  transport: Transport.GRPC,
  options: {
    package: 'hero',
    protoPath: join(__dirname, './hero/hero.proto'),
  },
};

export const grpcUserClientOptions: GrpcOptions = {
  transport: Transport.GRPC,
  options: {
    package: 'USER_GRPC_SERVICE',
    protoPath: join(__dirname, './user/user.proto'),
    url: 'localhost:50051',
  },
};
