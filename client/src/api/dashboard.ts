const API_URL = '/api';

export interface DashboardSummary {
  totalRevenue: string;
  totalCustomers: number;
  totalInvoices: number;
  treasuryBalance: string;
  activeEmployees: number;
  pendingInvoices: number;
}

export interface RecentInvoice {
  id: string;
  invoiceNumber: string;
  type: string;
  customerName: string;
  total: string;
  status: string;
  date: string;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const response = await fetch(`${API_URL}/dashboard/summary`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل إحصائيات لوحة التحكم');
  }
  
  return response.json();
}

export async function getRecentInvoices(limit = 5): Promise<RecentInvoice[]> {
  const response = await fetch(`${API_URL}/dashboard/recent-invoices?limit=${limit}`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل أحدث الفواتير');
  }
  
  return response.json();
}
