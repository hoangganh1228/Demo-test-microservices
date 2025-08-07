import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { HeroController } from './heroes.controller';
import { grpcHeroClientOptions } from 'grpc-client.options';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'HERO_PACKAGE',
        ...grpcHeroClientOptions,
      },
    ]),
  ],
  controllers: [HeroController],
})
export class HeroModule {}
