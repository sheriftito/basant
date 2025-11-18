import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DataTable } from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getCustomers, createCustomer, deleteCustomer } from '@/api/customers';
import type { Customer } from '@shared/schema';

const typeMap: Record<string, string> = {
  'export': 'صادر',
  'import': 'استيراد',
  'transit': 'ترانزيت',
  'free': 'حر',
};

const reverseTypeMap: Record<string, string> = {
  'صادر': 'export',
  'استيراد': 'import',
  'ترانزيت': 'transit',
  'حر': 'free',
};

const columns = [
  { header: 'اسم العميل', accessorKey: 'name' as const },
  { 
    header: 'النوع', 
    accessorKey: 'type' as const,
    cell: (value: string) => typeMap[value] || value,
  },
  { header: 'الجوال', accessorKey: 'phone' as const },
  { header: 'البريد الإلكتروني', accessorKey: 'email' as const },
  { 
    header: 'الرصيد الحالي', 
    accessorKey: 'currentBalance' as const,
    cell: (value: string) => {
      const num = parseFloat(value);
      return (
        <span dir="ltr" className={num < 0 ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
          {num.toLocaleString('ar-SA', { minimumFractionDigits: 2 })} ر.س
        </span>
      );
    }
  },
];

export default function Customers() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'صادر',
    phone: '',
    email: '',
    address: '',
    openingBalance: '0',
    balanceType: 'debit' as 'debit' | 'credit',
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => getCustomers(),
  });

  const createMutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة العميل بنجاح',
      });
      setOpen(false);
      setFormData({ 
        name: '', 
        type: 'صادر', 
        phone: '', 
        email: '', 
        address: '',
        openingBalance: '0',
        balanceType: 'debit',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'خطأ',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast({
        title: 'تم بنجاح',
        description: 'تم حذف العميل بنجاح',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'خطأ',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      name: formData.name,
      type: reverseTypeMap[formData.type],
      phone: formData.phone,
      email: formData.email || undefined,
      address: formData.address || undefined,
      openingBalance: formData.openingBalance,
      balanceType: formData.balanceType,
      isActive: true,
    });
  };

  const handleDelete = (customer: Customer) => {
    if (window.confirm(`هل أنت متأكد من حذف العميل "${customer.name}"؟`)) {
      deleteMutation.mutate(customer.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">إدارة العملاء</h1>
          <p className="text-muted-foreground">قائمة العملاء والحسابات</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-customer">
              <Plus className="h-4 w-4 me-2" />
              إضافة عميل
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>إضافة عميل جديد</DialogTitle>
              <DialogDescription>
                أدخل بيانات العميل الجديد
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">اسم العميل *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    data-testid="input-customer-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">نوع العميل *</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger id="type" data-testid="select-customer-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="صادر">صادر</SelectItem>
                      <SelectItem value="استيراد">استيراد</SelectItem>
                      <SelectItem value="ترانزيت">ترانزيت</SelectItem>
                      <SelectItem value="حر">حر</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الجوال *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    data-testid="input-phone"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    data-testid="input-email"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">العنوان</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="العنوان"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="openingBalance">الرصيد الافتتاحي</Label>
                  <Input
                    id="openingBalance"
                    type="number"
                    step="0.01"
                    value={formData.openingBalance}
                    onChange={(e) => setFormData({ ...formData, openingBalance: e.target.value })}
                    placeholder="0.00"
                    data-testid="input-opening-balance"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="balanceType">نوع الرصيد</Label>
                  <Select value={formData.balanceType} onValueChange={(value: any) => setFormData({ ...formData, balanceType: value })}>
                    <SelectTrigger id="balanceType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="debit">مدين</SelectItem>
                      <SelectItem value="credit">دائن</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-3 justify-start">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" data-testid="button-submit-customer">
                  حفظ
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <DataTable
        data={customers}
        columns={columns}
        onDelete={handleDelete}
        searchPlaceholder="البحث في العملاء..."
        isLoading={isLoading}
      />
    </div>
  );
}
