import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { InvoiceStatus } from '../../../generated/prisma/client';
import {
  CreateInvoiceDto,
  CreateInvoiceItemDto,
} from './dto/create-invoice.dto';

const TAX_RATE = 0.07; // 7% GST

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

interface InvoiceTotals {
  totalAmount: number;
  totalTax: number;
  outstandingAmount: number;
  items: (InvoiceItem & { lineTotal: number; taxAmount: number })[];
}

@Injectable()
export class InvoiceService {
  constructor(private readonly prisma: PrismaService) {}

  // Core function: invoice calculation
  calculateInvoiceTotal(
    items: CreateInvoiceItemDto[],
    taxRate: number,
  ): InvoiceTotals {
    const processedItems = items.map((item) => {
      const lineTotal = item.unitPrice * item.quantity; // this item's subtotal
      const taxAmount = Math.round(lineTotal * taxRate); // this item's tax
      return { ...item, lineTotal, taxAmount };
    });

    const totalAmount = processedItems.reduce(
      (sum, item) => sum + item.lineTotal,
      0,
    );
    const totalTax = processedItems.reduce(
      (sum, item) => sum + item.taxAmount,
      0,
    );

    return {
      totalAmount,
      totalTax,
      outstandingAmount: totalAmount + totalTax,
      items: processedItems,
    };
  }

  async create(dto: CreateInvoiceDto) {
    // calculateInvoiceTotal is synchronous — no await needed
    const {
      totalAmount,
      totalTax,
      outstandingAmount,
      items: processedItems,
    } = this.calculateInvoiceTotal(dto.items, TAX_RATE);

    return this.prisma.invoice.create({
      data: {
        invoiceNumber: dto.invoiceNumber,
        invoiceDate: new Date(dto.invoiceDate),
        totalAmount,
        totalTax,
        outstandingAmount,
        status: InvoiceStatus.OVERDUE, // new invoices start as OVERDUE until paid
        items: {
          create: processedItems.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            lineTotal: item.lineTotal,
            taxAmount: item.taxAmount,
            taxRate: TAX_RATE,
          })),
        },
      },
      include: { items: true }, // return the invoice with its items
    });
  }
}
