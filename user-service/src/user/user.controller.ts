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
import { UserService } from './user.service';
import { UpdateUserDto } from './DTO/update-user.dto';
import { CreateUserDto } from './DTO/create-user.dto';
import { ResponseInterceptor } from 'src/interceptors/response.interceptor';
import {
  Ctx,
  EventPattern,
  GrpcMethod,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateUserCommand } from './commands/impl/create-user.command';
import { GetUserQuery } from './queries/impl/get-user.query';
import { User } from './user.entity';

@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    const { email, first_name, last_name, password, isActive } = createUserDto;
    return this.commandBus.execute(
      new CreateUserCommand(email, first_name, last_name, password, isActive),
    );
  }

  @MessagePattern('notifications')
  getNotifications(@Payload() data: number[], @Ctx() context: RmqContext) {
    console.log(`Pattern: ${context.getPattern()}`);
    console.log(context.getMessage());
  }

  @EventPattern('product_created')
  handleProductCreated(@Payload() data: { message: string }) {
    console.log('Product created event received:', data);
    return data;
  }

  @Get()
  @HttpCode(200)
  @UseInterceptors(new ResponseInterceptor())
  async findAll() {
    const data = await this.userService.findAll();
    return {
      statusCode: HttpStatus.OK,
      message: 'Users retrieved successfully',
      data: data,
    };
  }

  @Get('rest/:id')
  @HttpCode(200)
  async getByIdUsingRest(@Param('id') id: number) {
    const user: User | null = await this.queryBus.execute(
      new GetUserQuery(+id),
    );
    if (!user) {
      throw new HttpException('Not Found', HttpStatus.NOT_FOUND);
    }
    return {
      statusCode: HttpStatus.OK,
      message: 'Users retrieved successfully',
      data: user,
    };
  }

  @Get(':id')
  @HttpCode(200)
  getById(@Param('id') id: number) {
    return this.userService.getUser(id);
  }

  @GrpcMethod('UserGRPCService', 'FindOne')
  async findOne({ id }: { id: number }) {
    const user = await this.userService.findOne(+id);
    if (!user) {
      throw new HttpException('Not Found', HttpStatus.NOT_FOUND);
    }
    return user;
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    updateUserDto.isActive = updateUserDto.isActive ?? true;
    return `This action updates a #${id} user`;
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return `This action removes a #${id} user`;
  }
}
