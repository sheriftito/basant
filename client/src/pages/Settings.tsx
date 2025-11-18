import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Plus, Users, Edit, Building2, FileText, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';

interface User {
  id: string;
  username: string;
  name: string;
  role: string;
  isActive: boolean;
}

interface CompanySettings {
  id: string;
  companyNameAr: string;
  companyNameEn?: string;
  activityAr?: string;
  activityEn?: string;
  addressAr?: string;
  addressEn?: string;
  taxNumber?: string;
  licenseNumber?: string;
  phone?: string;
  email?: string;
  logo?: string;
}

export default function Settings() {
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const { register, handleSubmit, reset, setValue } = useForm();
  const { register: registerCompany, handleSubmit: handleSubmitCompany, reset: resetCompany } = useForm();

  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  const { data: companySettings, isLoading: companyLoading } = useQuery<CompanySettings>({
    queryKey: ['/api/company-settings'],
  });

  const createUserMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/auth/register', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({ title: 'تم إضافة المستخدم بنجاح' });
      setIsUserDialogOpen(false);
      reset();
    },
    onError: (error: any) => {
      toast({ 
        title: 'حدث خطأ', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest(`/api/users/${id}`, 'PATCH', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({ title: 'تم تحديث المستخدم بنجاح' });
      setIsUserDialogOpen(false);
      setEditingUser(null);
      reset();
    },
    onError: (error: any) => {
      toast({ 
        title: 'حدث خطأ', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });

  const updateCompanyMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/company-settings', 'PATCH', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/company-settings'] });
      toast({ title: 'تم تحديث بيانات الشركة بنجاح' });
    },
    onError: (error: any) => {
      toast({ 
        title: 'حدث خطأ', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });

  const onSubmitUser = (data: any) => {
    if (editingUser) {
      updateUserMutation.mutate({ id: editingUser.id, data });
    } else {
      createUserMutation.mutate(data);
    }
  };

  const onSubmitCompany = (data: any) => {
    updateCompanyMutation.mutate(data);
  };

  const openUserDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      reset({
        username: user.username,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
      });
      setValue('role', user.role);
    } else {
      setEditingUser(null);
      reset({
        username: '',
        name: '',
        password: '',
        role: 'viewer',
        isActive: true,
      });
    }
    setIsUserDialogOpen(true);
  };

  if (currentUser?.role !== 'admin') {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">الإعدادات</h1>
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            لا تملك صلاحية الوصول إلى هذه الصفحة
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">الإعدادات</h1>
        <p className="text-muted-foreground">إدارة إعدادات النظام</p>
      </div>

      <Tabs defaultValue="company" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="company" data-testid="tab-company">
            <Building2 className="h-4 w-4 me-2" />
            بيانات الشركة
          </TabsTrigger>
          <TabsTrigger value="numbering" data-testid="tab-numbering">
            <FileText className="h-4 w-4 me-2" />
            إعدادات الترقيم
          </TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">
            <Users className="h-4 w-4 me-2" />
            إدارة المستخدمين
          </TabsTrigger>
        </TabsList>

        <TabsContent value="company" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>معلومات الشركة</CardTitle>
            </CardHeader>
            <CardContent>
              {companyLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-10 bg-muted rounded" />
                  <div className="h-10 bg-muted rounded" />
                  <div className="h-10 bg-muted rounded" />
                </div>
              ) : (
                <form onSubmit={handleSubmitCompany(onSubmitCompany)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">اسم الشركة (عربي)</label>
                      <Input
                        {...registerCompany('companyNameAr')}
                        defaultValue={companySettings?.companyNameAr}
                        placeholder="نظام إدارة العمليات الجمركية"
                        data-testid="input-company-name-ar"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Company Name (English)</label>
                      <Input
                        {...registerCompany('companyNameEn')}
                        defaultValue={companySettings?.companyNameEn || ''}
                        placeholder="Customs Operations Management System"
                        data-testid="input-company-name-en"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">النشاط (عربي)</label>
                      <Input
                        {...registerCompany('activityAr')}
                        defaultValue={companySettings?.activityAr || ''}
                        placeholder="خدمات التخليص الجمركي"
                        data-testid="input-activity-ar"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Activity (English)</label>
                      <Input
                        {...registerCompany('activityEn')}
                        defaultValue={companySettings?.activityEn || ''}
                        placeholder="Customs Clearance Services"
                        data-testid="input-activity-en"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">العنوان (عربي)</label>
                      <Input
                        {...registerCompany('addressAr')}
                        defaultValue={companySettings?.addressAr || ''}
                        placeholder="المملكة العربية السعودية"
                        data-testid="input-address-ar"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Address (English)</label>
                      <Input
                        {...registerCompany('addressEn')}
                        defaultValue={companySettings?.addressEn || ''}
                        placeholder="Saudi Arabia"
                        data-testid="input-address-en"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">الرقم الضريبي</label>
                      <Input
                        {...registerCompany('taxNumber')}
                        defaultValue={companySettings?.taxNumber || ''}
                        placeholder="3000XXXXXXXXX"
                        data-testid="input-tax-number"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">رقم الرخصة</label>
                      <Input
                        {...registerCompany('licenseNumber')}
                        defaultValue={companySettings?.licenseNumber || ''}
                        placeholder="1234567890"
                        data-testid="input-license-number"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">رقم الهاتف</label>
                      <Input
                        {...registerCompany('phone')}
                        defaultValue={companySettings?.phone || ''}
                        placeholder="+966 XX XXX XXXX"
                        data-testid="input-phone"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">البريد الإلكتروني</label>
                      <Input
                        {...registerCompany('email')}
                        defaultValue={companySettings?.email || ''}
                        type="email"
                        placeholder="info@company.com"
                        data-testid="input-email"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button 
                      type="submit" 
                      disabled={updateCompanyMutation.isPending}
                      data-testid="button-save-company"
                    >
                      <Save className="h-4 w-4 me-2" />
                      {updateCompanyMutation.isPending ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="numbering" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات الترقيم التلقائي</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  يتم ترقيم الفواتير والسندات تلقائياً بالصيغة: نوع-السنة-الرقم
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-md">
                    <h3 className="font-medium mb-2">فواتير الصادر</h3>
                    <p className="text-sm text-muted-foreground">صيغة الترقيم: EX-{new Date().getFullYear()}-XXXX</p>
                  </div>
                  <div className="p-4 border rounded-md">
                    <h3 className="font-medium mb-2">فواتير الاستيراد</h3>
                    <p className="text-sm text-muted-foreground">صيغة الترقيم: IM-{new Date().getFullYear()}-XXXX</p>
                  </div>
                  <div className="p-4 border rounded-md">
                    <h3 className="font-medium mb-2">فواتير الترانزيت</h3>
                    <p className="text-sm text-muted-foreground">صيغة الترقيم: TR-{new Date().getFullYear()}-XXXX</p>
                  </div>
                  <div className="p-4 border rounded-md">
                    <h3 className="font-medium mb-2">فواتير الحرة</h3>
                    <p className="text-sm text-muted-foreground">صيغة الترقيم: FR-{new Date().getFullYear()}-XXXX</p>
                  </div>
                  <div className="p-4 border rounded-md">
                    <h3 className="font-medium mb-2">سندات القبض</h3>
                    <p className="text-sm text-muted-foreground">صيغة الترقيم: RC-{new Date().getFullYear()}-XXXX</p>
                  </div>
                  <div className="p-4 border rounded-md">
                    <h3 className="font-medium mb-2">سندات الصرف</h3>
                    <p className="text-sm text-muted-foreground">صيغة الترقيم: PY-{new Date().getFullYear()}-XXXX</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-4">
                  ملاحظة: يتم إعادة تعيين العدادات تلقائياً في بداية كل سنة ميلادية جديدة.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>إدارة المستخدمين</CardTitle>
                <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={() => openUserDialog()} data-testid="button-add-user">
                      <Plus className="h-4 w-4 me-2" />
                      إضافة مستخدم
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>
                        {editingUser ? 'تعديل مستخدم' : 'إضافة مستخدم جديد'}
                      </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onSubmitUser)} className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">اسم المستخدم</label>
                        <Input
                          {...register('username', { required: true })}
                          placeholder="username"
                          disabled={!!editingUser}
                          data-testid="input-username"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">الاسم</label>
                        <Input
                          {...register('name', { required: true })}
                          placeholder="الاسم الكامل"
                          data-testid="input-name"
                        />
                      </div>
                      {!editingUser && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium">كلمة المرور</label>
                          <Input
                            type="password"
                            {...register('password', { required: !editingUser })}
                            placeholder="••••••"
                            data-testid="input-password"
                          />
                        </div>
                      )}
                      <div className="space-y-2">
                        <label className="text-sm font-medium">الدور</label>
                        <Select onValueChange={(value) => setValue('role', value)} defaultValue="viewer">
                          <SelectTrigger data-testid="select-role">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">مدير (Admin)</SelectItem>
                            <SelectItem value="accountant">محاسب (Accountant)</SelectItem>
                            <SelectItem value="viewer">مشاهد (Viewer)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit" className="flex-1" data-testid="button-submit-user">
                          {editingUser ? 'تحديث' : 'إضافة'}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsUserDialogOpen(false)}
                          data-testid="button-cancel"
                        >
                          إلغاء
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-20 bg-muted rounded" />
                  <div className="h-20 bg-muted rounded" />
                </div>
              ) : (
                <div className="space-y-4">
                  {users?.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                      data-testid={`card-user-${user.id}`}
                    >
                      <div className="flex-1 text-right">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-medium">{user.name}</h3>
                          {!user.isActive && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                              معطل
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">@{user.username}</p>
                        <div className="flex gap-2 mt-2 flex-wrap">
                          <span className="text-xs px-2 py-1 rounded-md bg-primary/10 text-primary">
                            {user.role === 'admin' ? 'مدير' : user.role === 'accountant' ? 'محاسب' : 'مشاهد'}
                          </span>
                        </div>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openUserDialog(user)}
                        data-testid={`button-edit-user-${user.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}

                  {(!users || users.length === 0) && (
                    <div className="text-center text-muted-foreground py-8">
                      لا يوجد مستخدمون
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
