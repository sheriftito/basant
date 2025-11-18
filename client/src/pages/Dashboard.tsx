import { MetricCard } from '@/components/MetricCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, FileText, UserCheck, Wallet, Clock, TrendingUp, Package } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getDashboardSummary, getRecentInvoices } from '@/api/dashboard';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: getDashboardSummary,
  });

  const { data: recentInvoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ['dashboard', 'recent-invoices'],
    queryFn: () => getRecentInvoices(5),
  });

  const formatCurrency = (amount: string) => {
    const num = parseFloat(amount);
    return new Intl.NumberFormat('ar-SA', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num) + ' ر.س';
  };

  const getInvoiceTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      export: 'صادر',
      import: 'استيراد',
      transit: 'ترانزيت',
      free: 'حر',
    };
    return types[type] || type;
  };

  const getStatusLabel = (status: string) => {
    return status === 'paid' ? 'مدفوعة' : 'معلقة';
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-semibold mb-2">لوحة التحكم</h1>
        <p className="text-muted-foreground">نظرة عامة على العمليات الجمركية</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {summaryLoading ? (
          <>
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : summary ? (
          <>
            <MetricCard
              title="إجمالي الإيرادات"
              value={formatCurrency(summary.totalRevenue)}
              icon={DollarSign}
              iconColor="bg-green-600"
            />
            <MetricCard
              title="عدد العملاء"
              value={summary.totalCustomers.toString()}
              icon={Users}
              iconColor="bg-blue-600"
            />
            <MetricCard
              title="إجمالي الفواتير"
              value={summary.totalInvoices.toString()}
              icon={FileText}
              iconColor="bg-purple-600"
            />
            <MetricCard
              title="رصيد الخزنة"
              value={formatCurrency(summary.treasuryBalance)}
              icon={Wallet}
              iconColor="bg-orange-600"
            />
            <MetricCard
              title="الموظفون النشطون"
              value={summary.activeEmployees.toString()}
              icon={UserCheck}
              iconColor="bg-indigo-600"
            />
            <MetricCard
              title="الفواتير المعلقة"
              value={summary.pendingInvoices.toString()}
              icon={Clock}
              iconColor="bg-yellow-600"
            />
          </>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              توزيع الفواتير حسب النوع
            </CardTitle>
          </CardHeader>
          <CardContent>
            {invoicesLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : recentInvoices && recentInvoices.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'صادر', value: recentInvoices.filter(i => i.type === 'export').length, fill: '#10b981' },
                      { name: 'استيراد', value: recentInvoices.filter(i => i.type === 'import').length, fill: '#3b82f6' },
                      { name: 'ترانزيت', value: recentInvoices.filter(i => i.type === 'transit').length, fill: '#f59e0b' },
                      { name: 'حر', value: recentInvoices.filter(i => i.type === 'free').length, fill: '#8b5cf6' },
                    ].filter(item => item.value > 0)}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={(entry) => `${entry.name}: ${entry.value}`}
                  >
                    {[
                      { name: 'صادر', value: recentInvoices.filter(i => i.type === 'export').length, fill: '#10b981' },
                      { name: 'استيراد', value: recentInvoices.filter(i => i.type === 'import').length, fill: '#3b82f6' },
                      { name: 'ترانزيت', value: recentInvoices.filter(i => i.type === 'transit').length, fill: '#f59e0b' },
                      { name: 'حر', value: recentInvoices.filter(i => i.type === 'free').length, fill: '#8b5cf6' },
                    ].filter(item => item.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>لا توجد بيانات كافية</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              إجمالي المبالغ حسب النوع
            </CardTitle>
          </CardHeader>
          <CardContent>
            {invoicesLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : recentInvoices && recentInvoices.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={[
                    { 
                      name: 'صادر', 
                      total: recentInvoices
                        .filter(i => i.type === 'export')
                        .reduce((sum, i) => sum + parseFloat(i.total), 0) 
                    },
                    { 
                      name: 'استيراد', 
                      total: recentInvoices
                        .filter(i => i.type === 'import')
                        .reduce((sum, i) => sum + parseFloat(i.total), 0) 
                    },
                    { 
                      name: 'ترانزيت', 
                      total: recentInvoices
                        .filter(i => i.type === 'transit')
                        .reduce((sum, i) => sum + parseFloat(i.total), 0) 
                    },
                    { 
                      name: 'حر', 
                      total: recentInvoices
                        .filter(i => i.type === 'free')
                        .reduce((sum, i) => sum + parseFloat(i.total), 0) 
                    },
                  ].filter(item => item.total > 0)}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <DollarSign className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>لا توجد بيانات كافية</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>أحدث الفواتير</CardTitle>
          </CardHeader>
          <CardContent>
            {invoicesLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentInvoices && recentInvoices.length > 0 ? (
              <div className="space-y-4">
                {recentInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between p-4 rounded-md border hover:bg-accent/50 transition-colors"
                    data-testid={`invoice-item-${invoice.id}`}
                  >
                    <div className="flex-1 text-right">
                      <p className="font-medium">{invoice.customerName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm text-muted-foreground">{invoice.invoiceNumber}</p>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                          {getInvoiceTypeLabel(invoice.type)}
                        </span>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold" dir="ltr">{formatCurrency(invoice.total)}</p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          invoice.status === 'paid'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}
                      >
                        {getStatusLabel(invoice.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>لا توجد فواتير حتى الآن</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
