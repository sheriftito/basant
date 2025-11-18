import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Plus, Trash2, Printer, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createInvoice } from '@/api/invoices';
import { getCustomers } from '@/api/customers';
import { getShippingAgents, getVessels } from '@/api/shipping-agents';

interface InvoiceFormProps {
  type: 'export' | 'import' | 'transit' | 'free';
}

export default function InvoiceForm({ type }: InvoiceFormProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    customerId: '',
    date: new Date().toISOString().split('T')[0],
    currency: 'SAR',
    customsNumber: '',
    shipperName: '',
    goodsType: '',
    driverName: '',
    plateNumber: '',
    agentId: '',
    vesselId: '',
    voyageNumber: '',
    notes: '',
  });
  
  const [vatEnabled, setVatEnabled] = useState(false);
  const [vatRate, setVatRate] = useState('15');
  const [items, setItems] = useState([
    { id: Date.now(), description: '', amount: '' },
  ]);

  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: () => getCustomers(),
  });

  const { data: agents = [] } = useQuery({
    queryKey: ['shipping-agents'],
    queryFn: getShippingAgents,
    enabled: type === 'import' || type === 'transit',
  });

  const { data: vessels = [] } = useQuery({
    queryKey: ['vessels'],
    queryFn: () => getVessels(),
    enabled: type === 'import' || type === 'transit',
  });

  const createMutation = useMutation({
    mutationFn: createInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast({
        title: 'تم بنجاح',
        description: 'تم إنشاء الفاتورة بنجاح',
      });
      setLocation('/invoices');
    },
    onError: (error: Error) => {
      toast({
        title: 'خطأ',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const titles = {
    export: 'فاتورة صادر',
    import: 'فاتورة استيراد',
    transit: 'فاتورة ترانزيت',
    free: 'فاتورة حرة',
  };

  const addItem = () => {
    setItems([...items, { id: Date.now(), description: '', amount: '' }]);
  };

  const removeItem = (id: number) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const updateItem = (id: number, field: 'description' | 'amount', value: string) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.customerId) {
      toast({
        title: 'خطأ',
        description: 'يرجى اختيار العميل',
        variant: 'destructive',
      });
      return;
    }

    const validItems = items.filter(item => item.description && item.amount);
    if (validItems.length === 0) {
      toast({
        title: 'خطأ',
        description: 'يرجى إضافة عنصر واحد على الأقل',
        variant: 'destructive',
      });
      return;
    }

    createMutation.mutate({
      type,
      customerId: formData.customerId,
      date: new Date(formData.date),
      currency: formData.currency,
      vatRate: vatEnabled ? vatRate : '0',
      status: 'pending',
      notes: formData.notes || undefined,
      customsNumber: formData.customsNumber || undefined,
      shipperName: formData.shipperName || undefined,
      goodsType: formData.goodsType || undefined,
      driverName: formData.driverName || undefined,
      plateNumber: formData.plateNumber || undefined,
      agentId: formData.agentId || undefined,
      vesselId: formData.vesselId || undefined,
      voyageNumber: formData.voyageNumber || undefined,
    }, validItems.map(item => ({
      description: item.description,
      amount: item.amount,
    })));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-2">{titles[type]}</h1>
          <p className="text-muted-foreground">إنشاء فاتورة جديدة</p>
        </div>
        <Button variant="outline">
          <Printer className="h-4 w-4 me-2" />
          طباعة
        </Button>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>بيانات الفاتورة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="invoiceNumber">رقم الفاتورة</Label>
                <Input
                  id="invoiceNumber"
                  value={`${type === 'export' ? 'EX' : type === 'import' ? 'IM' : type === 'transit' ? 'TR' : 'FR'}-2024-0001`}
                  disabled
                  data-testid="input-invoice-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">التاريخ *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  data-testid="input-date"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customer">العميل *</Label>
                <Select value={formData.customerId} onValueChange={(value) => setFormData({ ...formData, customerId: value })}>
                  <SelectTrigger id="customer" data-testid="select-customer">
                    <SelectValue placeholder="اختر العميل" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">العملة *</Label>
                <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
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

            {(type === 'import' || type === 'transit') && (
              <>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customsNumber">الرقم الجمركي</Label>
                    <Input 
                      id="customsNumber" 
                      value={formData.customsNumber}
                      onChange={(e) => setFormData({ ...formData, customsNumber: e.target.value })}
                      data-testid="input-customs-number" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shipper">اسم الشاحن</Label>
                    <Input 
                      id="shipper" 
                      value={formData.shipperName}
                      onChange={(e) => setFormData({ ...formData, shipperName: e.target.value })}
                      data-testid="input-shipper" 
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="goodsType">نوع البضاعة</Label>
                    <Input 
                      id="goodsType" 
                      value={formData.goodsType}
                      onChange={(e) => setFormData({ ...formData, goodsType: e.target.value })}
                      data-testid="input-goods-type" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="driver">اسم السائق</Label>
                    <Input 
                      id="driver" 
                      value={formData.driverName}
                      onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
                      data-testid="input-driver" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="plate">رقم اللوحة</Label>
                    <Input 
                      id="plate" 
                      value={formData.plateNumber}
                      onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value })}
                      data-testid="input-plate" 
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="agent">الوكيل الملاحي</Label>
                    <Select value={formData.agentId} onValueChange={(value) => setFormData({ ...formData, agentId: value })}>
                      <SelectTrigger id="agent" data-testid="select-agent">
                        <SelectValue placeholder="اختر الوكيل" />
                      </SelectTrigger>
                      <SelectContent>
                        {agents.map((agent) => (
                          <SelectItem key={agent.id} value={agent.id}>
                            {agent.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="voyage">رقم الرحلة</Label>
                    <Input 
                      id="voyage" 
                      value={formData.voyageNumber}
                      onChange={(e) => setFormData({ ...formData, voyageNumber: e.target.value })}
                      data-testid="input-voyage" 
                    />
                  </div>
                </div>
              </>
            )}

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>عناصر الفاتورة</Label>
                <Button type="button" size="sm" onClick={addItem} data-testid="button-add-item">
                  <Plus className="h-4 w-4 me-2" />
                  إضافة عنصر
                </Button>
              </div>
              {items.map((item, index) => (
                <div key={item.id} className="flex gap-3">
                  <div className="flex-1 space-y-2">
                    <Input
                      value={item.description}
                      onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                      placeholder="البيان"
                      data-testid={`input-item-description-${index}`}
                    />
                  </div>
                  <div className="w-48 space-y-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={item.amount}
                      onChange={(e) => updateItem(item.id, 'amount', e.target.value)}
                      placeholder="المبلغ"
                      data-testid={`input-item-amount-${index}`}
                    />
                  </div>
                  {items.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(item.id)}
                      data-testid={`button-remove-item-${index}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <Label htmlFor="vat" className="cursor-pointer">تفعيل ضريبة القيمة المضافة (15%)</Label>
              <Switch
                id="vat"
                checked={vatEnabled}
                onCheckedChange={setVatEnabled}
                data-testid="switch-vat"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">ملاحظات</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="أدخل أي ملاحظات إضافية..."
                data-testid="input-notes"
              />
            </div>

            <Separator />

            <div className="flex gap-3 justify-start">
              <Button type="button" variant="outline">
                إلغاء
              </Button>
              <Button type="submit" data-testid="button-submit-invoice">
                حفظ الفاتورة
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
