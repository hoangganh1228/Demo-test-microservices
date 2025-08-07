import { Inject, Injectable } from '@nestjs/common';
import { UsersRepository } from './user.repository';
import { User } from './user.entity';
import { RedisService } from '../redis/redis.service';
import { ClientGrpc, ClientProxy } from '@nestjs/microservices';
import { Observable } from 'rxjs';
import { UserById } from './interfaces/user-by-id.interface.ts';
import { User as UserGRPC } from './interfaces/user.interface';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './DTO/create-user.dto';
interface UserGRPCService {
  findOne(data: UserById): Observable<UserGRPC>;
}

@Injectable()
export class UserService {
  private userGRPCService: UserGRPCService;
  constructor(
    private readonly usersRepo: UsersRepository,
    private readonly redisService: RedisService,
    @Inject('RMQ_SERVICE') private rMBclient: ClientProxy,
    @Inject('GRPC_SERVICE') private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.userGRPCService =
      this.client.getService<UserGRPCService>('UserGRPCService');
  }

  getUser(id: number): Observable<UserGRPC> {
    return this.userGRPCService.findOne({ id: +id });
  }

  async findAll(): Promise<User[]> {
    return await this.usersRepo.findAll();
  }

  async create(user: CreateUserDto): Promise<User> {
    const password = await bcrypt.hash(user.password, 10);
    const newUsers = await this.usersRepo.create({ ...user, password });
    if (!newUsers) {
      throw new Error('Create user failed');
    }
    this.rMBclient.emit('user_created', {
      message: 'User Created Successfully!',
      data: newUsers,
    });

    this.setCache(
      `userId:${newUsers.id}`,
      JSON.stringify(newUsers),
      3600,
    ).catch((err) => {
      console.error('Error setting cache:', err);
    });

    return newUsers;
  }

  async findOne(id: number): Promise<User | null> {
    const userCached = await this.getCache(`userId:${id}`);
    if (userCached) {
      return JSON.parse(userCached) as User;
    }
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) {
      throw new Error('User not found');
    }
    this.setCache(`userId:${user.id}`, JSON.stringify(user), 3600).catch(
      (err) => {
        console.error('Error setting cache:', err);
      },
    );
    return user;
  }

  async setCache(key: string, value: string, expireSeconds = 60) {
    await this.redisService.set(key, value, expireSeconds);
  }

  async getCache(key: string) {
    return await this.redisService.get(key);
  }
}
