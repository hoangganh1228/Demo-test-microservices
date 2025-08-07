import { Type } from "class-transformer";
import { IsArray, IsEmail, isNumber, IsNumber, IsString, isString, Min, ValidateNested } from "class-validator";

class OrderItemDto  {
  @IsNumber()
  productId: number;

  @IsString()
  productName: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  price: number;
}

export class CreateOrderDto {
  @IsNumber()
  customerId: number;

  @IsEmail()
  customerEmail: string;

  @IsString()
  customerName: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
