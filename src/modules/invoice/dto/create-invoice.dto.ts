import { Type } from 'class-transformer';
import {
  IsString,
  IsDateString,
  IsArray,
  IsNotEmpty,
  ValidateNested,
  IsInt,
  IsPositive,
} from 'class-validator';

export class CreateInvoiceItemDto {
  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsInt()
  @IsPositive()
  quantity!: number;

  @IsInt()
  @IsPositive()
  unitPrice!: number; // store in cents, e.g. 1000 = $10.00
}

export class CreateInvoiceDto {
  @IsString()
  @IsNotEmpty()
  invoiceNumber!: string;

  @IsDateString()
  invoiceDate!: string; // Use string, parse to Date in service

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDto)
  items!: CreateInvoiceItemDto[];
}
