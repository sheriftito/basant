import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar, Download, FileText, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export default function Ledger() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data: ledgerEntries, isLoading } = useQuery({
    queryKey: ['/api/ledger-entries', dateFrom, dateTo],
  });

  const entries = Array.isArray(ledgerEntries) ? ledgerEntries : [];

  const getAccountTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      customer: 'عميل',
      treasury: 'خزنة',
      bank: 'بنك',
      revenue: 'إيرادات',
      expense: 'مصروفات',
      agent: 'وكيل ملاحي',
    };
    return labels[type] || type;
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      invoice: 'فاتورة',
      voucher: 'سند',
      payroll: 'رواتب',
    };
    return labels[type] || type;
  };

  const totalDebit = entries.reduce((sum, entry) => sum + parseFloat(entry.debit || '0'), 0);
  const totalCredit = entries.reduce((sum, entry) => sum + parseFloat(entry.credit || '0'), 0);
  const balance = totalDebit - totalCredit;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">دفتر الأستاذ</h1>
        <p className="text-muted-foreground">عرض جميع القيود المحاسبية والحركات المالية</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المدين</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDebit.toFixed(2)} ر.س</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الدائن</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCredit.toFixed(2)} ر.س</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الفرق</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {balance.toFixed(2)} ر.س
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>تصفية القيود</CardTitle>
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
            <div className="space-y-2 flex flex-col justify-end">
              <Button
                onClick={() => {
                  setDateFrom('');
                  setDateTo('');
                }}
                variant="outline"
                data-testid="button-reset-filter"
              >
                إعادة تعيين
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>القيود المحاسبية</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" data-testid="button-export-ledger">
              <Download className="h-4 w-4 me-2" />
              تصدير
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
          ) : entries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>لا توجد قيود محاسبية</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">التاريخ</TableHead>
                    <TableHead className="text-right">النوع</TableHead>
                    <TableHead className="text-right">المرجع</TableHead>
                    <TableHead className="text-right">نوع الحساب</TableHead>
                    <TableHead className="text-right">البيان</TableHead>
                    <TableHead className="text-right">مدين</TableHead>
                    <TableHead className="text-right">دائن</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry: any) => (
                    <TableRow key={entry.id}>
                      <TableCell>
                        {format(new Date(entry.date), 'yyyy-MM-dd', { locale: ar })}
                      </TableCell>
                      <TableCell>{getTypeLabel(entry.type)}</TableCell>
                      <TableCell className="font-mono text-sm">{entry.referenceNumber}</TableCell>
                      <TableCell>{getAccountTypeLabel(entry.accountType)}</TableCell>
                      <TableCell className="max-w-xs truncate">{entry.description}</TableCell>
                      <TableCell className="font-medium">
                        {parseFloat(entry.debit) > 0 ? `${parseFloat(entry.debit).toFixed(2)} ر.س` : '-'}
                      </TableCell>
                      <TableCell className="font-medium">
                        {parseFloat(entry.credit) > 0 ? `${parseFloat(entry.credit).toFixed(2)} ر.س` : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold bg-muted/50">
                    <TableCell colSpan={5} className="text-right">
                      الإجمالي
                    </TableCell>
                    <TableCell>{totalDebit.toFixed(2)} ر.س</TableCell>
                    <TableCell>{totalCredit.toFixed(2)} ر.س</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
