import { MetricCard } from '../MetricCard';
import { DollarSign, Users, FileText, TrendingUp } from 'lucide-react';

export default function MetricCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      <MetricCard
        title="إجمالي الإيرادات"
        value="245,000 ر.س"
        icon={DollarSign}
        iconColor="bg-green-600"
        trend={{ value: '+12.5%', isPositive: true }}
      />
      <MetricCard
        title="عدد العملاء"
        value="1,234"
        icon={Users}
        iconColor="bg-blue-600"
        trend={{ value: '+8.2%', isPositive: true }}
      />
      <MetricCard
        title="الفواتير الشهرية"
        value="456"
        icon={FileText}
        iconColor="bg-purple-600"
        trend={{ value: '-3.1%', isPositive: false }}
      />
      <MetricCard
        title="نسبة النمو"
        value="15.8%"
        icon={TrendingUp}
        iconColor="bg-orange-600"
      />
    </div>
  );
}
