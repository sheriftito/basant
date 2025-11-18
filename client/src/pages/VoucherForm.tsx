import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Printer, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface VoucherFormProps {
  type: 'receipt' | 'payment';
}

export default function VoucherForm({ type }: VoucherFormProps) {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank'>('cash');
  const [expenseCategory, setExpenseCategory] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [voucherSubType, setVoucherSubType] = useState<'discount' | 'refund' | ''>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Voucher submitted');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">
            {type === 'receipt' ? 'سند قبض' : 'سند صرف'}
          </h1>
          <p className="text-muted-foreground">
            {type === 'receipt' ? 'تسجيل مقبوضات جديدة' : 'تسجيل مدفوعات جديدة'}
          </p>
        </div>
        <Button variant="outline">
          <Printer className="h-4 w-4 me-2" />
          طباعة
        </Button>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>بيانات السند</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="voucherNumber">رقم السند</Label>
                <Input
                  id="voucherNumber"
                  value={`${type === 'receipt' ? 'RV' : 'PV'}-2024-0001`}
                  disabled
                  data-testid="input-voucher-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">التاريخ *</Label>
                <Input
                  id="date"
                  type="date"
                  required
                  data-testid="input-date"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">المبلغ *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                  data-testid="input-amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">العملة *</Label>
                <Select defaultValue="SAR">
                  <SelectTrigger id="currency" data-testid="select-currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SAR">ريال سعودي</SelectItem>
                    <SelectItem value="USD">دولار أمريكي</SelectItem>
                    <SelectItem value="EUR">يورو</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <Label>طريقة الدفع *</Label>
              <RadioGroup value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <RadioGroupItem value="cash" id="cash" data-testid="radio-cash" />
                  <Label htmlFor="cash" className="cursor-pointer">نقدي (خزنة)</Label>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <RadioGroupItem value="bank" id="bank" data-testid="radio-bank" />
                  <Label htmlFor="bank" className="cursor-pointer">بنكي</Label>
                </div>
              </RadioGroup>
            </div>

            {paymentMethod === 'bank' && (
              <div className="space-y-2">
                <Label htmlFor="bankAccount">الحساب البنكي *</Label>
                <Select>
                  <SelectTrigger id="bankAccount" data-testid="select-bank-account">
                    <SelectValue placeholder="اختر الحساب البنكي" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">البنك الأهلي - 1234567890</SelectItem>
                    <SelectItem value="2">بنك الراجحي - 0987654321</SelectItem>
                    <SelectItem value="3">بنك الرياض - 5555555555</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="customer">العميل (اختياري)</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger id="customer" data-testid="select-customer">
                  <SelectValue placeholder="اختر عميل (إن وجد)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">بدون عميل</SelectItem>
                  <SelectItem value="1">شركة النقل السريع</SelectItem>
                  <SelectItem value="2">مؤسسة الشحن الدولي</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {type === 'payment' && customerId && (
              <div className="space-y-3">
                <Label>نوع السند *</Label>
                <RadioGroup value={voucherSubType} onValueChange={(value: any) => setVoucherSubType(value)}>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <RadioGroupItem value="discount" id="discount" data-testid="radio-discount" />
                    <Label htmlFor="discount" className="cursor-pointer">
                      خصم مسموح به (بدون دفع نقدي)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <RadioGroupItem value="refund" id="refund" data-testid="radio-refund" />
                    <Label htmlFor="refund" className="cursor-pointer">
                      رد مبلغ (دفع نقدي)
                    </Label>
                  </div>
                </RadioGroup>
                
                {voucherSubType && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      {voucherSubType === 'discount' 
                        ? 'الخصم المسموح به يقلل رصيد العميل بدون صرف نقدي من الخزنة/البنك'
                        : 'رد المبلغ يتطلب صرف نقدي من الخزنة/البنك ويزيد رصيد العميل (يُستخدم فقط عندما يكون رصيد العميل سالب)'}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="person">
                {type === 'receipt' ? 'المستلم منه *' : 'المدفوع له *'}
              </Label>
              <Input
                id="person"
                required
                data-testid="input-person"
              />
            </div>

            {type === 'payment' && !customerId && (
              <div className="space-y-2">
                <Label htmlFor="category">تصنيف المصروف *</Label>
                <Select value={expenseCategory} onValueChange={setExpenseCategory}>
                  <SelectTrigger id="category" data-testid="select-expense-category">
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="salaries">رواتب</SelectItem>
                    <SelectItem value="rent">إيجارات</SelectItem>
                    <SelectItem value="administrative">مصاريف إدارية</SelectItem>
                    <SelectItem value="operational">مصاريف تشغيلية</SelectItem>
                    <SelectItem value="other">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="description">البيان *</Label>
              <Textarea
                id="description"
                placeholder="وصف تفصيلي للمعاملة..."
                required
                data-testid="input-description"
              />
            </div>

            <div className="flex gap-3 justify-start">
              <Button type="button" variant="outline">
                إلغاء
              </Button>
              <Button type="submit" data-testid="button-submit-voucher">
                حفظ السند
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
