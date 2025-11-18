import * as XLSX from 'xlsx';

export interface ExcelColumn {
  header: string;
  key: string;
  width?: number;
}

export function exportToExcel(
  data: any[],
  columns: ExcelColumn[],
  filename: string
) {
  // إنشاء worksheet من البيانات
  const ws = XLSX.utils.json_to_sheet(
    data.map(row => {
      const newRow: any = {};
      columns.forEach(col => {
        newRow[col.header] = row[col.key];
      });
      return newRow;
    })
  );

  // تعيين عرض الأعمدة
  const wscols = columns.map(col => ({ wch: col.width || 20 }));
  ws['!cols'] = wscols;

  // إنشاء workbook وإضافة worksheet
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  // تصدير الملف
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export function exportInvoicesToExcel(invoices: any[]) {
  const columns: ExcelColumn[] = [
    { header: 'رقم الفاتورة', key: 'invoiceNumber', width: 15 },
    { header: 'التاريخ', key: 'date', width: 12 },
    { header: 'العميل', key: 'customerName', width: 25 },
    { header: 'النوع', key: 'type', width: 12 },
    { header: 'الإجمالي', key: 'total', width: 15 },
    { header: 'الحالة', key: 'status', width: 12 },
  ];

  const formattedData = invoices.map(invoice => ({
    invoiceNumber: invoice.invoiceNumber || '',
    date: invoice.date ? new Date(invoice.date).toLocaleDateString('ar-SA') : '',
    customerName: invoice.customerName || '',
    type: getInvoiceTypeLabel(invoice.type || ''),
    total: invoice.total ? `${parseFloat(String(invoice.total))} ر.س` : '0 ر.س',
    status: invoice.status === 'paid' ? 'مدفوعة' : invoice.status === 'pending' ? 'معلقة' : '',
  }));

  exportToExcel(formattedData, columns, `تقرير_الفواتير_${new Date().toISOString().split('T')[0]}`);
}

export function exportVouchersToExcel(vouchers: any[]) {
  const columns: ExcelColumn[] = [
    { header: 'رقم السند', key: 'voucherNumber', width: 15 },
    { header: 'التاريخ', key: 'date', width: 12 },
    { header: 'النوع', key: 'type', width: 12 },
    { header: 'المبلغ', key: 'amount', width: 15 },
    { header: 'طريقة الدفع', key: 'paymentMethod', width: 12 },
    { header: 'الشخص', key: 'person', width: 25 },
    { header: 'الوصف', key: 'description', width: 30 },
  ];

  const formattedData = vouchers.map(voucher => ({
    voucherNumber: voucher.voucherNumber || '',
    date: voucher.date ? new Date(voucher.date).toLocaleDateString('ar-SA') : '',
    type: voucher.type === 'receipt' ? 'قبض' : voucher.type === 'payment' ? 'صرف' : '',
    amount: voucher.amount ? `${parseFloat(String(voucher.amount))} ر.س` : '0 ر.س',
    paymentMethod: voucher.paymentMethod === 'cash' ? 'نقدي' : voucher.paymentMethod === 'bank' ? 'بنكي' : '',
    person: voucher.person || '',
    description: voucher.description || '',
  }));

  exportToExcel(formattedData, columns, `تقرير_السندات_${new Date().toISOString().split('T')[0]}`);
}

export function exportEmployeesToExcel(employees: any[]) {
  const columns: ExcelColumn[] = [
    { header: 'الاسم', key: 'name', width: 25 },
    { header: 'رقم الهوية', key: 'idNumber', width: 15 },
    { header: 'الهاتف', key: 'phone', width: 15 },
    { header: 'المسمى الوظيفي', key: 'position', width: 20 },
    { header: 'الراتب الأساسي', key: 'baseSalary', width: 15 },
    { header: 'البدلات', key: 'allowances', width: 12 },
    { header: 'الاستقطاعات', key: 'deductions', width: 12 },
    { header: 'الحالة', key: 'isActive', width: 10 },
  ];

  const formattedData = employees.map(emp => ({
    name: emp.name,
    idNumber: emp.idNumber,
    phone: emp.phone,
    position: emp.position,
    baseSalary: `${emp.baseSalary} ر.س`,
    allowances: `${emp.allowances} ر.س`,
    deductions: `${emp.deductions} ر.س`,
    isActive: emp.isActive ? 'نشط' : 'غير نشط',
  }));

  exportToExcel(formattedData, columns, `تقرير_الموظفين_${new Date().toISOString().split('T')[0]}`);
}

export function exportCustomersToExcel(customers: any[]) {
  const columns: ExcelColumn[] = [
    { header: 'الاسم', key: 'name', width: 25 },
    { header: 'رقم السجل التجاري', key: 'crNumber', width: 20 },
    { header: 'رقم الهاتف', key: 'phone', width: 15 },
    { header: 'البريد الإلكتروني', key: 'email', width: 25 },
  ];

  const formattedData = customers.map(customer => ({
    name: customer.name,
    crNumber: customer.crNumber || '',
    phone: customer.phone,
    email: customer.email || '',
  }));

  exportToExcel(formattedData, columns, `تقرير_العملاء_${new Date().toISOString().split('T')[0]}`);
}

function getInvoiceTypeLabel(type: string): string {
  const types: Record<string, string> = {
    export: 'صادر',
    import: 'استيراد',
    transit: 'ترانزيت',
    free: 'حر',
  };
  return types[type] || type;
}
