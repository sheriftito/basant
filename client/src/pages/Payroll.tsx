import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Printer, FileDown, CheckCircle } from 'lucide-react';

// TODO: remove mock functionality
const payrollData = [
  { id: '1', name: 'أحمد محمد علي', baseSalary: 8000, allowances: 500, deductions: 300, net: 8200 },
  { id: '2', name: 'فاطمة أحمد', baseSalary: 5500, allowances: 300, deductions: 200, net: 5600 },
  { id: '3', name: 'محمد عبدالله', baseSalary: 12000, allowances: 1000, deductions: 500, net: 12500 },
  { id: '4', name: 'سارة خالد', baseSalary: 6500, allowances: 400, deductions: 250, net: 6650 },
];

const totals = {
  baseSalary: payrollData.reduce((sum, emp) => sum + emp.baseSalary, 0),
  allowances: payrollData.reduce((sum, emp) => sum + emp.allowances, 0),
  deductions: payrollData.reduce((sum, emp) => sum + emp.deductions, 0),
  net: payrollData.reduce((sum, emp) => sum + emp.net, 0),
};

export default function Payroll() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">إدارة الرواتب</h1>
          <p className="text-muted-foreground">كشف الرواتب الشهري</p>
        </div>
        <div className="flex gap-3">
          <Select defaultValue="2024-01">
            <SelectTrigger className="w-40" data-testid="select-month">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024-01">يناير 2024</SelectItem>
              <SelectItem value="2024-02">فبراير 2024</SelectItem>
              <SelectItem value="2024-03">مارس 2024</SelectItem>
              <SelectItem value="2024-04">أبريل 2024</SelectItem>
              <SelectItem value="2024-05">مايو 2024</SelectItem>
              <SelectItem value="2024-06">يونيو 2024</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>كشف الرواتب - يناير 2024</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" data-testid="button-export">
              <FileDown className="h-4 w-4 me-2" />
              تصدير Excel
            </Button>
            <Button variant="outline" size="sm" data-testid="button-print">
              <Printer className="h-4 w-4 me-2" />
              طباعة
            </Button>
            <Button size="sm" data-testid="button-approve">
              <CheckCircle className="h-4 w-4 me-2" />
              اعتماد كشف الرواتب
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right font-semibold">#</TableHead>
                  <TableHead className="text-right font-semibold">اسم الموظف</TableHead>
                  <TableHead className="text-right font-semibold">الراتب الأساسي</TableHead>
                  <TableHead className="text-right font-semibold">البدلات</TableHead>
                  <TableHead className="text-right font-semibold">الخصومات</TableHead>
                  <TableHead className="text-right font-semibold">الصافي</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payrollData.map((emp, index) => (
                  <TableRow key={emp.id} className={index % 2 === 1 ? 'bg-muted/50' : ''}>
                    <TableCell className="text-right">{index + 1}</TableCell>
                    <TableCell className="text-right font-medium">{emp.name}</TableCell>
                    <TableCell className="text-right" dir="ltr">{emp.baseSalary.toLocaleString('ar-SA')} ر.س</TableCell>
                    <TableCell className="text-right" dir="ltr">{emp.allowances.toLocaleString('ar-SA')} ر.س</TableCell>
                    <TableCell className="text-right text-red-600" dir="ltr">-{emp.deductions.toLocaleString('ar-SA')} ر.س</TableCell>
                    <TableCell className="text-right font-semibold" dir="ltr">{emp.net.toLocaleString('ar-SA')} ر.س</TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-primary/10 font-bold">
                  <TableCell colSpan={2} className="text-right">الإجمالي</TableCell>
                  <TableCell className="text-right" dir="ltr">{totals.baseSalary.toLocaleString('ar-SA')} ر.س</TableCell>
                  <TableCell className="text-right" dir="ltr">{totals.allowances.toLocaleString('ar-SA')} ر.س</TableCell>
                  <TableCell className="text-right text-red-600" dir="ltr">-{totals.deductions.toLocaleString('ar-SA')} ر.س</TableCell>
                  <TableCell className="text-right" dir="ltr">{totals.net.toLocaleString('ar-SA')} ر.س</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">معلومات</Badge>
              <p className="text-sm text-muted-foreground">
                عند اعتماد كشف الرواتب، سيتم إنشاء سندات صرف تلقائياً لكل موظف وتسجيلها في النظام
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
