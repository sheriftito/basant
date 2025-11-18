import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart3, FileText, DollarSign, Users, TrendingUp, Download } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { 
  exportInvoicesToExcel, 
  exportVouchersToExcel, 
  exportEmployeesToExcel, 
  exportCustomersToExcel 
} from '@/lib/excelExport';
import {
  exportInvoicesPDF,
  exportVouchersPDF,
  exportEmployeesPDF,
  exportCustomersPDF,
} from '@/lib/pdfExport';

const reportCategories = [
  {
    title: 'التقارير المالية',
    icon: DollarSign,
    reports: [
      { name: 'تقرير الإيرادات والمصروفات', description: 'عرض تفصيلي للإيرادات والمصروفات' },
      { name: 'قائمة الدخل', description: 'الأرباح والخسائر للفترة المحددة' },
      { name: 'ميزان المراجعة', description: 'أرصدة الحسابات الختامية' },
      { name: 'التدفقات النقدية', description: 'حركة النقد خلال الفترة' },
    ],
  },
  {
    title: 'تقارير العملاء',
    icon: Users,
    reports: [
      { name: 'كشف حساب عميل', description: 'تفاصيل حساب عميل محدد' },
      { name: 'أرصدة العملاء', description: 'جميع أرصدة العملاء' },
      { name: 'العملاء المدينين', description: 'قائمة العملاء ذوي الأرصدة المدينة' },
      { name: 'العملاء الدائنين', description: 'قائمة العملاء ذوي الأرصدة الدائنة' },
    ],
  },
  {
    title: 'تقارير الفواتير',
    icon: FileText,
    reports: [
      { name: 'الفواتير حسب النوع', description: 'تصنيف الفواتير (صادر، استيراد، ترانزيت، حر)' },
      { name: 'الفواتير حسب الفترة', description: 'فواتير خلال فترة زمنية محددة' },
      { name: 'الفواتير المعلقة', description: 'الفواتير غير المدفوعة' },
      { name: 'تحليل الإيرادات', description: 'تحليل الإيرادات من الفواتير' },
    ],
  },
  {
    title: 'تقارير الخزنة والبنوك',
    icon: BarChart3,
    reports: [
      { name: 'حركة الخزنة', description: 'جميع المقبوضات والمدفوعات النقدية' },
      { name: 'كشف حساب بنكي', description: 'حركة حساب بنكي محدد' },
      { name: 'مقارنة الحسابات البنكية', description: 'مقارنة أرصدة وحركات البنوك' },
      { name: 'السندات حسب النوع', description: 'تقرير سندات القبض والصرف' },
    ],
  },
];

export default function Reports() {
  const { toast } = useToast();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data: invoices } = useQuery({
    queryKey: ['/api/invoices'],
  });

  const { data: vouchers } = useQuery({
    queryKey: ['/api/vouchers'],
  });

  const { data: employees } = useQuery({
    queryKey: ['/api/employees'],
  });

  const { data: customers } = useQuery({
    queryKey: ['/api/customers'],
  });

  const handleExportInvoices = (format: 'excel' | 'pdf' = 'excel') => {
    if (invoices && Array.isArray(invoices) && invoices.length > 0) {
      if (format === 'pdf') {
        exportInvoicesPDF(invoices);
        toast({ title: 'تم التصدير بنجاح', description: 'تم تصدير تقرير الفواتير إلى PDF' });
      } else {
        exportInvoicesToExcel(invoices);
        toast({ title: 'تم التصدير بنجاح', description: 'تم تصدير تقرير الفواتير إلى Excel' });
      }
    } else {
      toast({ title: 'لا توجد بيانات', description: 'لا توجد فواتير للتصدير', variant: 'destructive' });
    }
  };

  const handleExportVouchers = (format: 'excel' | 'pdf' = 'excel') => {
    if (vouchers && Array.isArray(vouchers) && vouchers.length > 0) {
      if (format === 'pdf') {
        exportVouchersPDF(vouchers);
        toast({ title: 'تم التصدير بنجاح', description: 'تم تصدير تقرير السندات إلى PDF' });
      } else {
        exportVouchersToExcel(vouchers);
        toast({ title: 'تم التصدير بنجاح', description: 'تم تصدير تقرير السندات إلى Excel' });
      }
    } else {
      toast({ title: 'لا توجد بيانات', description: 'لا توجد سندات للتصدير', variant: 'destructive' });
    }
  };

  const handleExportEmployees = (format: 'excel' | 'pdf' = 'excel') => {
    if (employees && Array.isArray(employees) && employees.length > 0) {
      if (format === 'pdf') {
        exportEmployeesPDF(employees);
        toast({ title: 'تم التصدير بنجاح', description: 'تم تصدير تقرير الموظفين إلى PDF' });
      } else {
        exportEmployeesToExcel(employees);
        toast({ title: 'تم التصدير بنجاح', description: 'تم تصدير تقرير الموظفين إلى Excel' });
      }
    } else {
      toast({ title: 'لا توجد بيانات', description: 'لا يوجد موظفين للتصدير', variant: 'destructive' });
    }
  };

  const handleExportCustomers = (format: 'excel' | 'pdf' = 'excel') => {
    if (customers && Array.isArray(customers) && customers.length > 0) {
      if (format === 'pdf') {
        exportCustomersPDF(customers);
        toast({ title: 'تم التصدير بنجاح', description: 'تم تصدير تقرير العملاء إلى PDF' });
      } else {
        exportCustomersToExcel(customers);
        toast({ title: 'تم التصدير بنجاح', description: 'تم تصدير تقرير العملاء إلى Excel' });
      }
    } else {
      toast({ title: 'لا توجد بيانات', description: 'لا يوجد عملاء للتصدير', variant: 'destructive' });
    }
  };

  const handleReportAction = (reportName: string) => {
    switch (reportName) {
      case 'الفواتير حسب النوع':
      case 'الفواتير حسب الفترة':
      case 'الفواتير المعلقة':
      case 'تحليل الإيرادات':
        handleExportInvoices();
        break;
      case 'حركة الخزنة':
      case 'السندات حسب النوع':
        handleExportVouchers();
        break;
      case 'كشف حساب عميل':
      case 'أرصدة العملاء':
      case 'العملاء المدينين':
      case 'العملاء الدائنين':
        handleExportCustomers();
        break;
      default:
        toast({ 
          title: 'قريباً', 
          description: 'هذا التقرير تحت التطوير',
        });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">التقارير</h1>
        <p className="text-muted-foreground">تقارير مالية وتحليلية شاملة</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>خيارات التقرير</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">من تاريخ</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                data-testid="input-date-from"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">إلى تاريخ</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                data-testid="input-date-to"
              />
            </div>
            <div className="space-y-2 flex flex-col justify-end gap-2">
              <Button 
                onClick={() => handleExportInvoices('excel')} 
                className="w-full" 
                data-testid="button-quick-export-invoices"
              >
                <Download className="h-4 w-4 me-2" />
                تصدير جميع الفواتير
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {reportCategories.map((category) => (
        <Card key={category.title}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <category.icon className="h-5 w-5" />
              </div>
              <CardTitle>{category.title}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {category.reports.map((report) => (
                <div
                  key={report.name}
                  className="flex items-start justify-between p-4 rounded-lg border hover-elevate active-elevate-2"
                >
                  <div className="flex-1 text-right">
                    <h3 className="font-medium mb-1">{report.name}</h3>
                    <p className="text-sm text-muted-foreground">{report.description}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => handleReportAction(report.name)}
                    data-testid={`button-generate-${report.name}`}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
