import { Controller } from '@nestjs/common';
import { ReceiptService } from './receipt.service';

@Controller()
export class ReceiptController {
  constructor(private readonly ReceiptService: ReceiptService) {}

  // @Post receipt
  // @Get receipt
  // @Get by id receipt
}
