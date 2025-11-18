import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DataTable } from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Download, Eye, Plus } from 'lucide-react';
import { useLocation } from 'wouter';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { exportInvoicesToExcel } from '@/lib/excelExport';
import { useToast } from '@/hooks/use-toast';

interface InvoiceRow {
  id: number;
  invoiceNumber: string;
  type: string;
  date: string;
  total: string | number;
  status: string;
  customerName?: string;
}

const typeMap: Record<string, string> = {
  'export': 'صادر',
  'import': 'استيراد',
  'transit': 'ترانزيت',
  'free': 'حر',
};

const statusMap: Record<string, string> = {
  'paid': 'مدفوعة',
  'pending': 'معلقة',
};

const columns: Array<{
  header: string;
  accessorKey: keyof InvoiceRow;
  cell?: (value: any, row: InvoiceRow) => React.ReactNode;
}> = [
  { header: 'رقم الفاتورة', accessorKey: 'invoiceNumber' },
  { 
    header: 'النوع', 
    accessorKey: 'type',
    cell: (value) => (
      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary">
        {typeMap[String(value)] || value}
      </span>
    ),
  },
  { 
    header: 'التاريخ', 
    accessorKey: 'date',
    cell: (value) => value ? new Date(String(value)).toLocaleDateString('ar-SA') : '-'
  },
  { 
    header: 'الإجمالي', 
    accessorKey: 'total',
    cell: (value) => {
      const num = typeof value === 'number' ? value : parseFloat(String(value || 0));
      return (
        <span dir="ltr" className="font-medium">
          {num.toLocaleString('ar-SA', { minimumFractionDigits: 2 })} ر.س
        </span>
      );
    }
  },
  { 
    header: 'الحالة', 
    accessorKey: 'status',
    cell: (value) => {
      const isPaid = String(value) === 'paid';
      return (
        <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
          isPaid ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
        }`}>
          {statusMap[String(value)] || value}
        </span>
      );
    }
  },
];

export default function Invoices() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: invoices = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/invoices'],
  });

  const filteredInvoices = (invoices as any[]).filter((invoice: any) => {
    const matchesType = filterType === 'all' || invoice.type === filterType;
    const matchesStatus = filterStatus === 'all' || invoice.status === filterStatus;
    const matchesSearch = !searchQuery || 
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.customerName?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesStatus && matchesSearch;
  });

  const stats = {
    total: (invoices as any[]).length,
    export: (invoices as any[]).filter((inv: any) => inv?.type === 'export').length,
    import: (invoices as any[]).filter((inv: any) => inv?.type === 'import').length,
    transit: (invoices as any[]).filter((inv: any) => inv?.type === 'transit').length,
    free: (invoices as any[]).filter((inv: any) => inv?.type === 'free').length,
    paid: (invoices as any[]).filter((inv: any) => inv?.status === 'paid').length,
    pending: (invoices as any[]).filter((inv: any) => inv?.status === 'pending').length,
  };

  const handleExportExcel = () => {
    if (filteredInvoices && filteredInvoices.length > 0) {
      exportInvoicesToExcel(filteredInvoices);
      toast({ 
        title: 'تم التصدير بنجاح', 
        description: `تم تصدير ${filteredInvoices.length} فاتورة إلى Excel` 
      });
    } else {
      toast({ 
        title: 'لا توجد بيانات', 
        description: 'لا توجد فواتير للتصدير', 
        variant: 'destructive' 
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">الفواتير</h1>
          <p className="text-muted-foreground">إدارة جميع أنواع الفواتير</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setLocation('/invoices/export')}
            data-testid="button-new-export-invoice"
          >
            <Plus className="h-4 w-4 me-2" />
            فاتورة صادر
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setLocation('/invoices/import')}
            data-testid="button-new-import-invoice"
          >
            <Plus className="h-4 w-4 me-2" />
            فاتورة استيراد
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الفواتير</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">فواتير الصادر</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.export}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">فواتير الاستيراد</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.import}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">الفواتير المعلقة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>تصفية الفواتير</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>نوع الفاتورة</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger data-testid="select-filter-type">
                  <SelectValue placeholder="كل الأنواع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل الأنواع</SelectItem>
                  <SelectItem value="export">صادر</SelectItem>
                  <SelectItem value="import">استيراد</SelectItem>
                  <SelectItem value="transit">ترانزيت</SelectItem>
                  <SelectItem value="free">حر</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>حالة الدفع</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger data-testid="select-filter-status">
                  <SelectValue placeholder="كل الحالات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل الحالات</SelectItem>
                  <SelectItem value="paid">مدفوعة</SelectItem>
                  <SelectItem value="pending">معلقة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>بحث</Label>
              <Input
                placeholder="رقم الفاتورة أو العميل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>قائمة الفواتير</CardTitle>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleExportExcel}
              data-testid="button-export-invoices-excel"
            >
              <Download className="h-4 w-4 me-2" />
              تصدير Excel
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={filteredInvoices}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>
    </div>
  );
}
