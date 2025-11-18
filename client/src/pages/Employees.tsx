import { useState } from 'react';
import { DataTable } from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

// TODO: remove mock functionality
const mockEmployees = [
  { id: '1', name: 'أحمد محمد علي', idNumber: '1234567890', phone: '0501234567', position: 'محاسب', salary: '8,000 ر.س', status: 'نشط' },
  { id: '2', name: 'فاطمة أحمد', idNumber: '0987654321', phone: '0507654321', position: 'موظف استقبال', salary: '5,500 ر.س', status: 'نشط' },
  { id: '3', name: 'محمد عبدالله', idNumber: '1122334455', phone: '0509876543', position: 'مدير عمليات', salary: '12,000 ر.س', status: 'نشط' },
  { id: '4', name: 'سارة خالد', idNumber: '5544332211', phone: '0503456789', position: 'محاسب مساعد', salary: '6,500 ر.س', status: 'غير نشط' },
];

const columns = [
  { header: 'الرقم', accessorKey: 'id' as const },
  { header: 'الاسم', accessorKey: 'name' as const },
  { header: 'رقم الهوية', accessorKey: 'idNumber' as const, cell: (value: string) => <span dir="ltr">{value}</span> },
  { header: 'الجوال', accessorKey: 'phone' as const },
  { header: 'المسمى الوظيفي', accessorKey: 'position' as const },
  { header: 'الراتب', accessorKey: 'salary' as const, cell: (value: string) => <span dir="ltr">{value}</span> },
  { 
    header: 'الحالة', 
    accessorKey: 'status' as const,
    cell: (value: string) => (
      <Badge variant={value === 'نشط' ? 'default' : 'secondary'}>
        {value}
      </Badge>
    )
  },
];

export default function Employees() {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">إدارة الموظفين</h1>
          <p className="text-muted-foreground">قائمة الموظفين والرواتب</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-employee">
              <Plus className="h-4 w-4 me-2" />
              إضافة موظف
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>إضافة موظف جديد</DialogTitle>
              <DialogDescription>
                أدخل بيانات الموظف الجديد
              </DialogDescription>
            </DialogHeader>
            <form className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employeeName">الاسم الكامل *</Label>
                  <Input id="employeeName" required data-testid="input-employee-name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="idNumber">رقم الهوية *</Label>
                  <Input id="idNumber" required data-testid="input-id-number" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employeePhone">رقم الجوال *</Label>
                  <Input id="employeePhone" type="tel" required data-testid="input-employee-phone" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employeeEmail">البريد الإلكتروني</Label>
                  <Input id="employeeEmail" type="email" data-testid="input-employee-email" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="position">المسمى الوظيفي *</Label>
                  <Input id="position" required data-testid="input-position" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hireDate">تاريخ التعيين *</Label>
                  <Input id="hireDate" type="date" required data-testid="input-hire-date" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="baseSalary">الراتب الأساسي *</Label>
                  <Input id="baseSalary" type="number" step="0.01" required data-testid="input-base-salary" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="allowances">البدلات</Label>
                  <Input id="allowances" type="number" step="0.01" defaultValue="0" data-testid="input-allowances" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deductions">الخصومات</Label>
                  <Input id="deductions" type="number" step="0.01" defaultValue="0" data-testid="input-deductions" />
                </div>
              </div>
              <div className="flex gap-3 justify-start">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" data-testid="button-submit-employee">
                  حفظ
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <DataTable
        data={mockEmployees}
        columns={columns}
        onEdit={(row) => console.log('Edit employee:', row)}
        onDelete={(row) => console.log('Delete employee:', row)}
        onView={(row) => console.log('View employee:', row)}
        searchPlaceholder="البحث في الموظفين..."
      />
    </div>
  );
}
