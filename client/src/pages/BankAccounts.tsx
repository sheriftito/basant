import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Plus, Building2, Edit, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';

interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  openingBalance: string;
  currentBalance: string;
  isActive: boolean;
}

export default function BankAccounts() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const { toast } = useToast();
  const { register, handleSubmit, reset } = useForm();

  const { data: accounts, isLoading } = useQuery<BankAccount[]>({
    queryKey: ['/api/bank-accounts'],
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/bank-accounts', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bank-accounts'] });
      toast({ title: 'تم إضافة الحساب البنكي بنجاح' });
      setIsOpen(false);
      reset();
    },
    onError: () => {
      toast({ title: 'حدث خطأ', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest(`/api/bank-accounts/${id}`, 'PATCH', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bank-accounts'] });
      toast({ title: 'تم تحديث الحساب البنكي بنجاح' });
      setIsOpen(false);
      setEditingAccount(null);
      reset();
    },
    onError: () => {
      toast({ title: 'حدث خطأ', variant: 'destructive' });
    },
  });

  const onSubmit = (data: any) => {
    if (editingAccount) {
      updateMutation.mutate({ id: editingAccount.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const openDialog = (account?: BankAccount) => {
    if (account) {
      setEditingAccount(account);
      reset({
        bankName: account.bankName,
        accountNumber: account.accountNumber,
        openingBalance: account.openingBalance,
      });
    } else {
      setEditingAccount(null);
      reset({
        bankName: '',
        accountNumber: '',
        openingBalance: '0',
      });
    }
    setIsOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">الحسابات البنكية</h1>
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-muted rounded-lg" />
        </div>
      </div>
    );
  }

  const totalBalance = accounts?.reduce((sum, acc) => sum + Number(acc.currentBalance), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">الحسابات البنكية</h1>
          <p className="text-muted-foreground">إدارة الحسابات البنكية</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()} data-testid="button-add-account">
              <Plus className="h-4 w-4 me-2" />
              إضافة حساب بنكي
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingAccount ? 'تعديل حساب بنكي' : 'إضافة حساب بنكي جديد'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">اسم البنك</label>
                <Input
                  {...register('bankName', { required: true })}
                  placeholder="البنك الأهلي"
                  data-testid="input-bank-name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">رقم الحساب</label>
                <Input
                  {...register('accountNumber', { required: true })}
                  placeholder="SA..."
                  data-testid="input-account-number"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">الرصيد الافتتاحي</label>
                <Input
                  type="number"
                  step="0.01"
                  {...register('openingBalance')}
                  placeholder="0.00"
                  data-testid="input-opening-balance"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" data-testid="button-submit">
                  {editingAccount ? 'تحديث' : 'إضافة'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  data-testid="button-cancel"
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">إجمالي الأرصدة البنكية</CardTitle>
          <Building2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-total-balance">
            {totalBalance.toFixed(2)} ريال
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts?.map((account) => (
          <Card key={account.id} data-testid={`card-account-${account.id}`}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1 text-right">
                  <CardTitle className="text-lg">{account.bankName}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{account.accountNumber}</p>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => openDialog(account)}
                    data-testid={`button-edit-${account.id}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">الرصيد الافتتاحي</span>
                  <span className="font-medium">{account.openingBalance} ريال</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الرصيد الحالي</span>
                  <span className="text-lg font-bold">{account.currentBalance} ريال</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {(!accounts || accounts.length === 0) && (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center text-muted-foreground">
              لا توجد حسابات بنكية. اضغط على "إضافة حساب بنكي" للبدء.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
