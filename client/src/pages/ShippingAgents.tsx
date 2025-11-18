import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DataTable } from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { Plus, Ship } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';
import { getShippingAgents, createShippingAgent, getVessels, createVessel } from '@/api/shipping-agents';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const agentColumns = [
  { header: 'اسم الوكيل', accessorKey: 'name' as const },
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

export default function ShippingAgents() {
  const [agentDialogOpen, setAgentDialogOpen] = useState(false);
  const [vesselDialogOpen, setVesselDialogOpen] = useState(false);
  const [agentForm, setAgentForm] = useState({
    name: '',
    phone: '',
    email: '',
  });
  const [vesselForm, setVesselForm] = useState({
    name: '',
    agentId: '',
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: agents = [], isLoading: agentsLoading } = useQuery({
    queryKey: ['shipping-agents'],
    queryFn: getShippingAgents,
  });

  const { data: vessels = [], isLoading: vesselsLoading } = useQuery({
    queryKey: ['vessels'],
    queryFn: () => getVessels(),
  });

  const createAgentMutation = useMutation({
    mutationFn: createShippingAgent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipping-agents'] });
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة الوكيل الملاحي بنجاح',
      });
      setAgentDialogOpen(false);
      setAgentForm({ name: '', phone: '', email: '' });
    },
    onError: (error: Error) => {
      toast({
        title: 'خطأ',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const createVesselMutation = useMutation({
    mutationFn: createVessel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vessels'] });
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة العبارة بنجاح',
      });
      setVesselDialogOpen(false);
      setVesselForm({ name: '', agentId: '' });
    },
    onError: (error: Error) => {
      toast({
        title: 'خطأ',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleAgentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAgentMutation.mutate({
      name: agentForm.name,
      phone: agentForm.phone,
      email: agentForm.email || undefined,
      isActive: true,
    });
  };

  const handleVesselSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createVesselMutation.mutate({
      name: vesselForm.name,
      agentId: vesselForm.agentId,
      isActive: true,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">إدارة الوكلاء الملاحيين والعبارات</h1>
        <p className="text-muted-foreground">قائمة الوكلاء الملاحيين والعبارات البحرية</p>
      </div>

      <Tabs defaultValue="agents" className="space-y-4">
        <TabsList>
          <TabsTrigger value="agents">الوكلاء الملاحيين</TabsTrigger>
          <TabsTrigger value="vessels">العبارات</TabsTrigger>
        </TabsList>

        <TabsContent value="agents" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={agentDialogOpen} onOpenChange={setAgentDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 me-2" />
                  إضافة وكيل ملاحي
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>إضافة وكيل ملاحي جديد</DialogTitle>
                  <DialogDescription>
                    أدخل بيانات الوكيل الملاحي
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAgentSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="agentName">اسم الوكيل *</Label>
                    <Input
                      id="agentName"
                      value={agentForm.name}
                      onChange={(e) => setAgentForm({ ...agentForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="agentPhone">رقم الجوال *</Label>
                    <Input
                      id="agentPhone"
                      type="tel"
                      value={agentForm.phone}
                      onChange={(e) => setAgentForm({ ...agentForm, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="agentEmail">البريد الإلكتروني</Label>
                    <Input
                      id="agentEmail"
                      type="email"
                      value={agentForm.email}
                      onChange={(e) => setAgentForm({ ...agentForm, email: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-3 justify-start">
                    <Button type="button" variant="outline" onClick={() => setAgentDialogOpen(false)}>
                      إلغاء
                    </Button>
                    <Button type="submit">حفظ</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          
          <DataTable
            data={agents}
            columns={agentColumns}
            searchPlaceholder="البحث في الوكلاء..."
            isLoading={agentsLoading}
          />
        </TabsContent>

        <TabsContent value="vessels" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={vesselDialogOpen} onOpenChange={setVesselDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Ship className="h-4 w-4 me-2" />
                  إضافة عبارة
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>إضافة عبارة جديدة</DialogTitle>
                  <DialogDescription>
                    أدخل بيانات العبارة
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleVesselSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="vesselName">اسم العبارة *</Label>
                    <Input
                      id="vesselName"
                      value={vesselForm.name}
                      onChange={(e) => setVesselForm({ ...vesselForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vesselAgent">الوكيل الملاحي *</Label>
                    <Select 
                      value={vesselForm.agentId} 
                      onValueChange={(value) => setVesselForm({ ...vesselForm, agentId: value })}
                    >
                      <SelectTrigger id="vesselAgent">
                        <SelectValue placeholder="اختر الوكيل الملاحي" />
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
                  <div className="flex gap-3 justify-start">
                    <Button type="button" variant="outline" onClick={() => setVesselDialogOpen(false)}>
                      إلغاء
                    </Button>
                    <Button type="submit">حفظ</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vesselsLoading ? (
              <div className="col-span-full text-center py-8">جاري التحميل...</div>
            ) : vessels.length === 0 ? (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                لا توجد عبارات مسجلة
              </div>
            ) : (
              vessels.map((vessel) => {
                const agent = agents.find(a => a.id === vessel.agentId);
                return (
                  <Card key={vessel.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Ship className="h-5 w-5" />
                        {vessel.name}
                      </CardTitle>
                      <CardDescription>
                        الوكيل: {agent?.name || 'غير محدد'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm text-muted-foreground">
                        {agent?.phone && <div>الهاتف: {agent.phone}</div>}
                        {agent?.email && <div>البريد: {agent.email}</div>}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
