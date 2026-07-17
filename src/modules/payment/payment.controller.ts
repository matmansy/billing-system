import { Controller } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller()
export class PaymentController {
  constructor(private readonly PaymentService: PaymentService) {}

  // @Post payment
  // @Get payment
  // @Get by id payment
}
