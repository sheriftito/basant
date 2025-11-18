import { Home, Users, Ship, FileText, Receipt, Wallet, Building2, UserCog, DollarSign, BarChart3, BookOpen, Settings, LogOut } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

const menuItems = [
  { title: 'لوحة التحكم', url: '/', icon: Home },
  { title: 'العملاء', url: '/customers', icon: Users },
  { title: 'الوكلاء الملاحيين', url: '/shipping-agents', icon: Ship },
  { title: 'الفواتير', url: '/invoices', icon: FileText, submenu: [
    { title: 'فاتورة صادر', url: '/invoices/export' },
    { title: 'فاتورة استيراد', url: '/invoices/import' },
    { title: 'فاتورة ترانزيت', url: '/invoices/transit' },
    { title: 'فاتورة حرة', url: '/invoices/free' },
  ]},
  { title: 'السندات', url: '/vouchers', icon: Receipt, submenu: [
    { title: 'سند قبض', url: '/vouchers/receipt' },
    { title: 'سند صرف', url: '/vouchers/payment' },
  ]},
  { title: 'الخزنة', url: '/treasury', icon: Wallet },
  { title: 'الحسابات البنكية', url: '/bank-accounts', icon: Building2 },
  { title: 'الموظفين', url: '/employees', icon: UserCog },
  { title: 'الرواتب', url: '/payroll', icon: DollarSign },
  { title: 'دفتر الأستاذ', url: '/ledger', icon: BookOpen },
  { title: 'التقارير', url: '/reports', icon: BarChart3 },
  { title: 'الإعدادات', url: '/settings', icon: Settings },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <Sidebar side="right">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="flex-1 text-right">
            <h2 className="text-sm font-semibold">نظام الجمارك</h2>
            <p className="text-xs text-muted-foreground">إدارة العمليات</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>القائمة الرئيسية</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title}`}>
                      <item.icon className="h-5 w-5 me-2" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="mb-3 text-right">
          <p className="text-sm font-medium">{user?.name}</p>
          <p className="text-xs text-muted-foreground">
            {user?.role === 'admin' ? 'مدير' : user?.role === 'accountant' ? 'محاسب' : 'مشاهد'}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start gap-2"
          onClick={logout}
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4 me-2" />
          تسجيل الخروج
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
