import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

// Configure jsPDF for PDF generation
const initPDF = (title: string) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  return doc;
};

// Helper function to format Arabic text for PDF
const formatArabicText = (text: string) => {
  return text;
};

// Helper function to add header to PDF
const addPDFHeader = (
  doc: jsPDF,
  title: string,
  companyName: string = 'نظام إدارة العمليات الجمركية'
) => {
  doc.setFontSize(20);
  doc.text(formatArabicText(companyName), doc.internal.pageSize.width - 15, 20, {
    align: 'right',
  });

  doc.setFontSize(16);
  doc.text(formatArabicText(title), doc.internal.pageSize.width - 15, 30, {
    align: 'right',
  });

  doc.setFontSize(10);
  doc.text(
    `تاريخ الطباعة: ${format(new Date(), 'yyyy-MM-dd')}`,
    doc.internal.pageSize.width - 15,
    40,
    { align: 'right' }
  );

  doc.setLineWidth(0.5);
  doc.line(15, 45, doc.internal.pageSize.width - 15, 45);
};

// Export invoices to PDF
export function exportInvoicesPDF(invoices: any[]) {
  const doc = initPDF('تقرير الفواتير');
  addPDFHeader(doc, 'تقرير الفواتير');

  const tableData = invoices.map((invoice) => [
    invoice.status === 'paid' ? 'مدفوعة' : 'معلقة',
    `${invoice.total} ر.س`,
    getInvoiceTypeLabel(invoice.type),
    invoice.customerName || '',
    format(new Date(invoice.date), 'yyyy-MM-dd'),
    invoice.invoiceNumber,
  ]);

  autoTable(doc, {
    head: [['الحالة', 'الإجمالي', 'النوع', 'العميل', 'التاريخ', 'رقم الفاتورة']],
    body: tableData,
    startY: 50,
    styles: {

      fontStyle: 'normal',
      halign: 'right',
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: [255, 255, 255],
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
  });

  doc.save(`تقرير_الفواتير_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// Export vouchers to PDF
export function exportVouchersPDF(vouchers: any[]) {
  const doc = initPDF('تقرير السندات');
  addPDFHeader(doc, 'تقرير السندات');

  const tableData = vouchers.map((voucher) => [
    voucher.description,
    voucher.person,
    voucher.paymentMethod === 'cash' ? 'نقدي' : 'بنكي',
    `${voucher.amount} ر.س`,
    voucher.type === 'receipt' ? 'قبض' : 'صرف',
    format(new Date(voucher.date), 'yyyy-MM-dd'),
    voucher.voucherNumber,
  ]);

  autoTable(doc, {
    head: [['الوصف', 'الشخص', 'طريقة الدفع', 'المبلغ', 'النوع', 'التاريخ', 'رقم السند']],
    body: tableData,
    startY: 50,
    styles: {

      fontStyle: 'normal',
      halign: 'right',
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: [255, 255, 255],
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
  });

  doc.save(`تقرير_السندات_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// Export customers to PDF
export function exportCustomersPDF(customers: any[]) {
  const doc = initPDF('تقرير العملاء');
  addPDFHeader(doc, 'تقرير العملاء');

  const tableData = customers.map((customer) => [
    customer.email || '',
    customer.phone,
    getCustomerTypeLabel(customer.type),
    `${customer.currentBalance} ر.س`,
    customer.name,
  ]);

  autoTable(doc, {
    head: [['الإيميل', 'الهاتف', 'النوع', 'الرصيد الحالي', 'الاسم']],
    body: tableData,
    startY: 50,
    styles: {

      fontStyle: 'normal',
      halign: 'right',
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: [255, 255, 255],
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
  });

  doc.save(`تقرير_العملاء_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// Export employees to PDF
export function exportEmployeesPDF(employees: any[]) {
  const doc = initPDF('تقرير الموظفين');
  addPDFHeader(doc, 'تقرير الموظفين');

  const tableData = employees.map((employee) => [
    employee.position,
    `${employee.baseSalary} ر.س`,
    employee.phone,
    employee.name,
  ]);

  autoTable(doc, {
    head: [['المسمى الوظيفي', 'الراتب الأساسي', 'الهاتف', 'الاسم']],
    body: tableData,
    startY: 50,
    styles: {

      fontStyle: 'normal',
      halign: 'right',
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: [255, 255, 255],
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
  });

  doc.save(`تقرير_الموظفين_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// Export single invoice to PDF
export function exportInvoicePDF(invoice: any, items: any[], customer: any) {
  const doc = initPDF('فاتورة');
  
  // Header
  doc.setFontSize(24);
  doc.text('نظام إدارة العمليات الجمركية', doc.internal.pageSize.width - 15, 20, {
    align: 'right',
  });

  doc.setFontSize(18);
  doc.text('فاتورة', doc.internal.pageSize.width - 15, 30, { align: 'right' });

  // Invoice details
  doc.setFontSize(12);
  const rightX = doc.internal.pageSize.width - 15;
  let y = 45;

  doc.text(`رقم الفاتورة: ${invoice.invoiceNumber}`, rightX, y, { align: 'right' });
  y += 7;
  doc.text(`التاريخ: ${format(new Date(invoice.date), 'yyyy-MM-dd')}`, rightX, y, {
    align: 'right',
  });
  y += 7;
  doc.text(`العميل: ${customer?.name || ''}`, rightX, y, { align: 'right' });
  y += 7;
  doc.text(`النوع: ${getInvoiceTypeLabel(invoice.type)}`, rightX, y, { align: 'right' });
  y += 10;

  // Items table
  const tableData = items.map((item) => [
    `${item.amount} ر.س`,
    item.description,
  ]);

  autoTable(doc, {
    head: [['المبلغ', 'الوصف']],
    body: tableData,
    startY: y,
    styles: {

      fontStyle: 'normal',
      halign: 'right',
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: [255, 255, 255],
    },
  });

  // Totals
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(12);
  doc.text(`المجموع الفرعي: ${invoice.subtotal} ر.س`, rightX, finalY, {
    align: 'right',
  });
  if (invoice.vatAmount > 0) {
    doc.text(
      `ضريبة القيمة المضافة (${invoice.vatRate}%): ${invoice.vatAmount} ر.س`,
      rightX,
      finalY + 7,
      { align: 'right' }
    );
  }
  doc.setFontSize(14);
  doc.setFont('arial', 'bold');
  doc.text(`الإجمالي: ${invoice.total} ر.س`, rightX, finalY + 14, { align: 'right' });

  doc.save(`فاتورة_${invoice.invoiceNumber}.pdf`);
}

// Export single voucher to PDF
export function exportVoucherPDF(voucher: any) {
  const doc = initPDF('سند');
  
  // Header
  doc.setFontSize(24);
  doc.text('نظام إدارة العمليات الجمركية', doc.internal.pageSize.width - 15, 20, {
    align: 'right',
  });

  const voucherTitle = voucher.type === 'receipt' ? 'سند قبض' : 'سند صرف';
  doc.setFontSize(18);
  doc.text(voucherTitle, doc.internal.pageSize.width - 15, 35, { align: 'right' });

  // Voucher details
  doc.setFontSize(14);
  const rightX = doc.internal.pageSize.width - 15;
  let y = 55;

  doc.text(`رقم السند: ${voucher.voucherNumber}`, rightX, y, { align: 'right' });
  y += 10;
  doc.text(`التاريخ: ${format(new Date(voucher.date), 'yyyy-MM-dd')}`, rightX, y, {
    align: 'right',
  });
  y += 10;
  doc.setFontSize(16);
  doc.setFont('arial', 'bold');
  doc.text(`المبلغ: ${voucher.amount} ${voucher.currency}`, rightX, y, { align: 'right' });
  doc.setFont('arial', 'normal');
  y += 15;

  doc.setFontSize(12);
  doc.text(`طريقة الدفع: ${voucher.paymentMethod === 'cash' ? 'نقدي' : 'بنكي'}`, rightX, y, {
    align: 'right',
  });
  y += 10;
  
  const personLabel = voucher.type === 'receipt' ? 'المستلم منه' : 'المدفوع له';
  doc.text(`${personLabel}: ${voucher.person}`, rightX, y, { align: 'right' });
  y += 10;

  if (voucher.expenseCategory) {
    doc.text(`فئة المصروف: ${voucher.expenseCategory}`, rightX, y, { align: 'right' });
    y += 10;
  }

  doc.text(`البيان: ${voucher.description}`, rightX, y, { align: 'right' });

  doc.save(`${voucherTitle}_${voucher.voucherNumber}.pdf`);
}

// Helper functions
function getInvoiceTypeLabel(type: string) {
  const labels: Record<string, string> = {
    export: 'صادر',
    import: 'استيراد',
    transit: 'ترانزيت',
    free: 'حر',
  };
  return labels[type] || type;
}

function getCustomerTypeLabel(type: string) {
  const labels: Record<string, string> = {
    export: 'صادر',
    import: 'استيراد',
    transit: 'ترانزيت',
    free: 'حر',
  };
  return labels[type] || type;
}
