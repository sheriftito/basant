import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DataTable } from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Receipt, Download, Plus } from 'lucide-react';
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
import { exportVouchersToExcel } from '@/lib/excelExport';
import { useToast } from '@/hooks/use-toast';

interface VoucherRow {
  id: number;
  voucherNumber: string;
  type: string;
  date: string;
  amount: string | number;
  paymentMethod: string;
  description?: string;
}

const typeMap: Record<string, string> = {
  'receipt': 'قبض',
  'payment': 'صرف',
};

const paymentMethodMap: Record<string, string> = {
  'cash': 'نقدي',
  'bank': 'بنكي',
};

const columns: Array<{
  header: string;
  accessorKey: keyof VoucherRow;
  cell?: (value: any, row: VoucherRow) => React.ReactNode;
}> = [
  { header: 'رقم السند', accessorKey: 'voucherNumber' },
  { 
    header: 'النوع', 
    accessorKey: 'type',
    cell: (value) => (
      <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
        String(value) === 'receipt' ? 
        'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 
        'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      }`}>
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
    header: 'المبلغ', 
    accessorKey: 'amount',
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
    header: 'طريقة الدفع', 
    accessorKey: 'paymentMethod',
    cell: (value) => paymentMethodMap[String(value)] || value
  },
  { header: 'الوصف', accessorKey: 'description' },
];

export default function Vouchers() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [filterType, setFilterType] = useState<string>('all');
  const [filterMethod, setFilterMethod] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: vouchers = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/vouchers'],
  });

  const filteredVouchers = (vouchers as any[]).filter((voucher: any) => {
    const matchesType = filterType === 'all' || voucher.type === filterType;
    const matchesMethod = filterMethod === 'all' || voucher.paymentMethod === filterMethod;
    const matchesSearch = !searchQuery || 
      voucher.voucherNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      voucher.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesMethod && matchesSearch;
  });

  const stats = {
    total: (vouchers as any[]).length,
    receipts: (vouchers as any[]).filter((v: any) => v?.type === 'receipt').length,
    payments: (vouchers as any[]).filter((v: any) => v?.type === 'payment').length,
    totalReceipts: (vouchers as any[])
      .filter((v: any) => v?.type === 'receipt')
      .reduce((sum: number, v: any) => {
        const amount = v?.amount ? parseFloat(String(v.amount)) : 0;
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0),
    totalPayments: (vouchers as any[])
      .filter((v: any) => v?.type === 'payment')
      .reduce((sum: number, v: any) => {
        const amount = v?.amount ? parseFloat(String(v.amount)) : 0;
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0),
  };

  const handleExportExcel = () => {
    if (filteredVouchers && filteredVouchers.length > 0) {
      exportVouchersToExcel(filteredVouchers);
      toast({ 
        title: 'تم التصدير بنجاح', 
        description: `تم تصدير ${filteredVouchers.length} سند إلى Excel` 
      });
    } else {
      toast({ 
        title: 'لا توجد بيانات', 
        description: 'لا توجد سندات للتصدير', 
        variant: 'destructive' 
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">السندات</h1>
          <p className="text-muted-foreground">إدارة سندات القبض والصرف</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setLocation('/vouchers/receipt')}
            data-testid="button-new-receipt"
          >
            <Plus className="h-4 w-4 me-2" />
            سند قبض
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setLocation('/vouchers/payment')}
            data-testid="button-new-payment"
          >
            <Plus className="h-4 w-4 me-2" />
            سند صرف
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي السندات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">سندات القبض</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.receipts}</div>
            <p className="text-xs text-muted-foreground mt-1" dir="ltr">
              {stats.totalReceipts.toLocaleString('ar-SA', { minimumFractionDigits: 2 })} ر.س
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">سندات الصرف</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.payments}</div>
            <p className="text-xs text-muted-foreground mt-1" dir="ltr">
              {stats.totalPayments.toLocaleString('ar-SA', { minimumFractionDigits: 2 })} ر.س
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">الصافي</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              stats.totalReceipts - stats.totalPayments >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {(stats.totalReceipts - stats.totalPayments).toLocaleString('ar-SA', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">ر.س</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>تصفية السندات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>نوع السند</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger data-testid="select-filter-type">
                  <SelectValue placeholder="كل الأنواع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل الأنواع</SelectItem>
                  <SelectItem value="receipt">قبض</SelectItem>
                  <SelectItem value="payment">صرف</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>طريقة الدفع</Label>
              <Select value={filterMethod} onValueChange={setFilterMethod}>
                <SelectTrigger data-testid="select-filter-method">
                  <SelectValue placeholder="كل الطرق" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل الطرق</SelectItem>
                  <SelectItem value="cash">نقدي</SelectItem>
                  <SelectItem value="bank">بنكي</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>بحث</Label>
              <Input
                placeholder="رقم السند أو الوصف..."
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
          <CardTitle>قائمة السندات</CardTitle>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleExportExcel}
              data-testid="button-export-vouchers-excel"
            >
              <Download className="h-4 w-4 me-2" />
              تصدير Excel
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={filteredVouchers}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>
    </div>
  );
}
