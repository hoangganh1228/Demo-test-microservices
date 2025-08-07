import { Inject, Injectable } from '@nestjs/common';
import { ProductsRepository } from './product.repository';
import { Product } from './product.entity';
import { RedisService } from '../redis/redis.service';
import { ClientProxy, EventPattern, Payload } from '@nestjs/microservices';

@Injectable()
export class ProductService {
  constructor(
    private readonly productsRepo: ProductsRepository,
    private readonly redisService: RedisService,
    @Inject('PRODUCT_SERVICE') private client: ClientProxy,
  ) {}

  async findAll(): Promise<Product[]> {
    this.client.emit('product_created', {
      message: 'Product Created Successfully!',
      data: null,
    });
    return await this.productsRepo.findAll();
  }

  async create(product: Partial<Product>): Promise<Product> {
    const newProduct = await this.productsRepo.create(product);
    this.client.emit('product_created', {
      message: 'Product Created Successfully!',
      data: product,  
    });
    this.setCache(
      `productId:${newProduct.id}`,
      JSON.stringify(newProduct),
      3600,
    ).catch((err) => {
      console.error('Error setting cache:', err);
    });
    return newProduct;
  }

  async findOne(id: number): Promise<Product | null> {
    const productCached = await this.getCache(`productId:${id}`);
    if (productCached) {
      return JSON.parse(productCached) as Product;
    }
    const product = await this.productsRepo.findOne({ where: { id } });
    if (!product) {
      throw new Error('Product not found');
    }
    this.setCache(
      `productId:${product.id}`,
      JSON.stringify(product),
      3600,
    ).catch((err) => {
      console.error('Error setting cache:', err);
    });
    return await this.productsRepo.findOne({ where: { id } });
  }

  async setCache(key: string, value: string, expireSeconds = 60) {
    await this.redisService.set(key, value, expireSeconds);
  }

  async getCache(key: string) {
    return await this.redisService.get(key);
  }
}
