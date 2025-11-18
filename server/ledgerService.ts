import { InsertLedger, Invoice, Voucher, Payroll } from "@shared/schema";

export interface LedgerEntryGroup {
  entries: InsertLedger[];
}

export class LedgerService {
  static createInvoiceEntries(invoice: Invoice): LedgerEntryGroup {
    const entries: InsertLedger[] = [];
    const subtotal = parseFloat(invoice.subtotal);
    const vatAmount = parseFloat(invoice.vatAmount);
    const total = parseFloat(invoice.total);

    entries.push({
      date: invoice.date,
      type: "invoice",
      referenceId: invoice.id,
      referenceNumber: invoice.invoiceNumber,
      accountType: "customer",
      accountId: invoice.customerId,
      debit: total.toString(),
      credit: "0",
      description: `فاتورة ${invoice.invoiceNumber} - ${this.getInvoiceTypeLabel(invoice.type)} - إجمالي المبلغ`,
    });

    entries.push({
      date: invoice.date,
      type: "invoice",
      referenceId: invoice.id,
      referenceNumber: invoice.invoiceNumber,
      accountType: "revenue",
      accountId: null,
      debit: "0",
      credit: subtotal.toString(),
      description: `فاتورة ${invoice.invoiceNumber} - ${this.getInvoiceTypeLabel(invoice.type)} - الإيراد`,
    });

    if (vatAmount > 0) {
      entries.push({
        date: invoice.date,
        type: "invoice",
        referenceId: invoice.id,
        referenceNumber: invoice.invoiceNumber,
        accountType: "vat",
        accountId: null,
        debit: "0",
        credit: vatAmount.toString(),
        description: `فاتورة ${invoice.invoiceNumber} - ضريبة القيمة المضافة`,
      });
    }

    return { entries };
  }

  static createVoucherEntries(voucher: Voucher, customerId?: string): LedgerEntryGroup {
    const entries: InsertLedger[] = [];
    const amount = parseFloat(voucher.amount);

    if (voucher.type === "receipt") {
      if (voucher.paymentMethod === "cash") {
        entries.push({
          date: voucher.date,
          type: "voucher",
          referenceId: voucher.id,
          referenceNumber: voucher.voucherNumber,
          accountType: "treasury",
          accountId: null,
          debit: amount.toString(),
          credit: "0",
          description: `سند قبض نقدي ${voucher.voucherNumber} - ${voucher.description}`,
        });
      } else if (voucher.bankAccountId) {
        entries.push({
          date: voucher.date,
          type: "voucher",
          referenceId: voucher.id,
          referenceNumber: voucher.voucherNumber,
          accountType: "bank",
          accountId: voucher.bankAccountId,
          debit: amount.toString(),
          credit: "0",
          description: `سند قبض بنكي ${voucher.voucherNumber} - ${voucher.description}`,
        });
      }

      if (customerId) {
        entries.push({
          date: voucher.date,
          type: "voucher",
          referenceId: voucher.id,
          referenceNumber: voucher.voucherNumber,
          accountType: "customer",
          accountId: customerId,
          debit: "0",
          credit: amount.toString(),
          description: `سند قبض ${voucher.voucherNumber} من عميل - ${voucher.description}`,
        });
      } else {
        entries.push({
          date: voucher.date,
          type: "voucher",
          referenceId: voucher.id,
          referenceNumber: voucher.voucherNumber,
          accountType: "revenue",
          accountId: null,
          debit: "0",
          credit: amount.toString(),
          description: `سند قبض ${voucher.voucherNumber} - إيراد عام - ${voucher.description}`,
        });
      }
    } else {
      if (customerId) {
        if (voucher.voucherSubType === 'refund') {
          entries.push({
            date: voucher.date,
            type: "voucher",
            referenceId: voucher.id,
            referenceNumber: voucher.voucherNumber,
            accountType: "customer",
            accountId: customerId,
            debit: amount.toString(),
            credit: "0",
            description: `سند صرف ${voucher.voucherNumber} - رد مبلغ للعميل - ${voucher.description}`,
          });

          if (voucher.paymentMethod === "cash") {
            entries.push({
              date: voucher.date,
              type: "voucher",
              referenceId: voucher.id,
              referenceNumber: voucher.voucherNumber,
              accountType: "treasury",
              accountId: null,
              debit: "0",
              credit: amount.toString(),
              description: `سند صرف نقدي ${voucher.voucherNumber} - رد مبلغ للعميل - ${voucher.description}`,
            });
          } else if (voucher.bankAccountId) {
            entries.push({
              date: voucher.date,
              type: "voucher",
              referenceId: voucher.id,
              referenceNumber: voucher.voucherNumber,
              accountType: "bank",
              accountId: voucher.bankAccountId,
              debit: "0",
              credit: amount.toString(),
              description: `سند صرف بنكي ${voucher.voucherNumber} - رد مبلغ للعميل - ${voucher.description}`,
            });
          }
        } else {
          entries.push({
            date: voucher.date,
            type: "voucher",
            referenceId: voucher.id,
            referenceNumber: voucher.voucherNumber,
            accountType: "expense",
            accountId: null,
            debit: amount.toString(),
            credit: "0",
            description: `سند صرف ${voucher.voucherNumber} - خصم مسموح به للعميل - ${voucher.description}`,
          });

          entries.push({
            date: voucher.date,
            type: "voucher",
            referenceId: voucher.id,
            referenceNumber: voucher.voucherNumber,
            accountType: "customer",
            accountId: customerId,
            debit: "0",
            credit: amount.toString(),
            description: `سند صرف ${voucher.voucherNumber} لعميل - تقليل رصيده - ${voucher.description}`,
          });
        }
      } else {
        entries.push({
          date: voucher.date,
          type: "voucher",
          referenceId: voucher.id,
          referenceNumber: voucher.voucherNumber,
          accountType: "expense",
          accountId: null,
          debit: amount.toString(),
          credit: "0",
          description: `سند صرف ${voucher.voucherNumber} - مصروف${voucher.expenseCategory ? ` (${voucher.expenseCategory})` : ''} - ${voucher.description}`,
        });

        if (voucher.paymentMethod === "cash") {
          entries.push({
            date: voucher.date,
            type: "voucher",
            referenceId: voucher.id,
            referenceNumber: voucher.voucherNumber,
            accountType: "treasury",
            accountId: null,
            debit: "0",
            credit: amount.toString(),
            description: `سند صرف نقدي ${voucher.voucherNumber} - ${voucher.description}`,
          });
        } else if (voucher.bankAccountId) {
          entries.push({
            date: voucher.date,
            type: "voucher",
            referenceId: voucher.id,
            referenceNumber: voucher.voucherNumber,
            accountType: "bank",
            accountId: voucher.bankAccountId,
            debit: "0",
            credit: amount.toString(),
            description: `سند صرف بنكي ${voucher.voucherNumber} - ${voucher.description}`,
          });
        }
      }
    }

    this.validateEntries(entries, amount);
    return { entries };
  }

  static createPayrollEntries(payroll: Payroll, payrollNumber: string): LedgerEntryGroup {
    const entries: InsertLedger[] = [];
    const totalNet = parseFloat(payroll.totalNet);

    entries.push({
      date: payroll.approvedAt || new Date(),
      type: "payroll",
      referenceId: payroll.id,
      referenceNumber: payrollNumber,
      accountType: "expense",
      accountId: null,
      debit: totalNet.toString(),
      credit: "0",
      description: `كشف رواتب ${payroll.month} - مصروف الرواتب`,
    });

    entries.push({
      date: payroll.approvedAt || new Date(),
      type: "payroll",
      referenceId: payroll.id,
      referenceNumber: payrollNumber,
      accountType: "treasury",
      accountId: null,
      debit: "0",
      credit: totalNet.toString(),
      description: `كشف رواتب ${payroll.month} - صرف من الخزنة`,
    });

    this.validateEntries(entries, totalNet);
    return { entries };
  }

  private static validateEntries(entries: InsertLedger[], _expectedAmount?: number): void {
    const totalDebit = entries.reduce((sum, e) => sum + parseFloat(e.debit || "0"), 0);
    const totalCredit = entries.reduce((sum, e) => sum + parseFloat(e.credit || "0"), 0);
    
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw new Error(`خطأ في القيود المحاسبية: المدين (${totalDebit}) لا يساوي الدائن (${totalCredit})`);
    }
  }

  private static getInvoiceTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      export: "فاتورة صادر",
      import: "فاتورة استيراد",
      transit: "فاتورة ترانزيت",
      free: "فاتورة حرة",
    };
    return labels[type] || type;
  }
}
