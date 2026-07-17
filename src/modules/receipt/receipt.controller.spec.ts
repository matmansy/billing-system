import { Test, TestingModule } from '@nestjs/testing';
import { ReceiptController } from './receipt.controller';
import { ReceiptService } from './receipt.service';

describe('ReceiptController', () => {
  let invoiceController: ReceiptController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [ReceiptController],
      providers: [ReceiptService],
    }).compile();

    invoiceController = app.get<ReceiptController>(ReceiptController);
  });

  // Receipt test cases
  describe('receipt', () => {
    it('should return "receipt"', () => {
      expect(invoiceController).toBe('receipt');
    });
  });
});
