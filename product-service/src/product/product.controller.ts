import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Put,
  UseInterceptors,
} from '@nestjs/common';
import { ResponseInterceptor } from 'src/interceptors/response.interceptor';
import { ProductService } from './product.service';
import { CreateProductDto } from './DTO/create-product.dto';
import { UpdateProductDto } from './DTO/update-product.dto';
import {
  Ctx,
  MessagePattern,
  Payload,
  RmqContext,
  EventPattern,
} from '@nestjs/microservices';

@Controller('products')
@UseInterceptors(new ResponseInterceptor())
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  async create(@Body() createProductDto: CreateProductDto) {
    const data = await this.productService.create(createProductDto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Products created successfully',
      data: data,
    };
  }

  @Get()
  @HttpCode(200)
  async findAll() {
    const data = await this.productService.findAll();
    return {
      statusCode: HttpStatus.OK,
      message: 'Products retrieved successfully',
      data: data,
    };
  }

  @MessagePattern('notifications')
  getNotifications(@Payload() data: number[], @Ctx() context: RmqContext) {
    console.log(`Pattern: ${context.getPattern()}`);
    console.log(context.getMessage());
  }

  @EventPattern('user_created')
  handleUserCreated(@Payload() data: { message: string }) {
    console.log('User created event received:', data);
    return data;
  }

  @Get(':id')
  @HttpCode(200)
  async findOne(@Param('id') id: number) {
    const product = await this.productService.findOne(id);
    if (!product) {
      throw new HttpException('Forbidden', HttpStatus.NOT_FOUND);
    }
    return {
      statusCode: HttpStatus.OK,
      message: 'Products retrieved successfully',
      data: product,
    };
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    console.log('updateProductDto', updateProductDto);
    return `This action updates a #${id} product`;
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return `This action removes a #${id} product`;
  }
}
