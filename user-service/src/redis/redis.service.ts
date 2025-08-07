import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import Redis, { Redis as RedisClient } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: RedisClient;

  onModuleInit() {
    this.client = new Redis({
      host: 'localhost',
      port: 6379,
      password: 'secret_redis',
    });

    this.client.on('connect', () => {
      console.log('Redis connected');
    });

    this.client.on('error', (err) => {
      console.error('Redis error:', err);
    });
  }

  getClient(): RedisClient {
    return this.client;
  }

  async onModuleDestroy() {
    await this.client.quit();
  }

  async set(key: string, value: string, expireSeconds = 60): Promise<void> {
    await this.client.set(key, value, 'EX', expireSeconds);
  }

  async get(key: string): Promise<string | null> {
    return await this.client.get(key);
  }
}
