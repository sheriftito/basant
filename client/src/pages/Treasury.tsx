import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQuery } from '@tanstack/react-query';
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';

interface Treasury {
  id: string;
  openingBalance: string;
  currentBalance: string;
}

export default function Treasury() {
  const { data: treasury, isLoading } = useQuery<Treasury>({
    queryKey: ['/api/treasury'],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">الخزنة</h1>
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-muted rounded-lg" />
          <div className="h-64 bg-muted rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">الخزنة</h1>
          <p className="text-muted-foreground">إدارة الخزنة النقدية</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الرصيد الافتتاحي</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-opening-balance">
              {treasury?.openingBalance || '0.00'} ريال
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الرصيد الحالي</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-current-balance">
              {treasury?.currentBalance || '0.00'} ريال
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الفرق</CardTitle>
            {Number(treasury?.currentBalance || 0) - Number(treasury?.openingBalance || 0) >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-balance-diff">
              {(Number(treasury?.currentBalance || 0) - Number(treasury?.openingBalance || 0)).toFixed(2)} ريال
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>تعديل الرصيد الافتتاحي</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">الرصيد الافتتاحي</label>
              <Input
                type="number"
                step="0.01"
                defaultValue={treasury?.openingBalance}
                placeholder="0.00"
                data-testid="input-opening-balance"
              />
            </div>
          </div>
          <Button data-testid="button-update-treasury">
            تحديث الخزنة
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>حركة الخزنة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            لعرض حركة الخزنة التفصيلية، يرجى الانتقال إلى صفحة التقارير
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
