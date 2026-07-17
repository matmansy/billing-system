import { Test, TestingModule } from '@nestjs/testing';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';

describe('PaymentController', () => {
  let invoiceController: PaymentController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [PaymentService],
    }).compile();

    invoiceController = app.get<PaymentController>(PaymentController);
  });

  // Payment test cases
  describe('payment', () => {
    it('should return "payment"', () => {
      expect(invoiceController).toBe('payment');
    });
  });
});
