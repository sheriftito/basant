import type { Invoice, InsertInvoice, InvoiceItem, InsertInvoiceItem } from '@shared/schema';

const API_URL = '/api';

export async function getInvoices(type?: string, limit = 50, offset = 0): Promise<Invoice[]> {
  const params = new URLSearchParams();
  if (type) params.append('type', type);
  params.append('limit', limit.toString());
  params.append('offset', offset.toString());
  
  const response = await fetch(`${API_URL}/invoices?${params}`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل الفواتير');
  }
  
  return response.json();
}

export async function getInvoice(id: string): Promise<{ invoice: Invoice; items: InvoiceItem[] }> {
  const response = await fetch(`${API_URL}/invoices/${id}`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل الفاتورة');
  }
  
  return response.json();
}

export async function createInvoice(
  invoiceData: Omit<InsertInvoice, 'invoiceNumber'>,
  items: Omit<InsertInvoiceItem, 'invoiceId'>[]
): Promise<Invoice> {
  const response = await fetch(`${API_URL}/invoices`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ ...invoiceData, items }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في إنشاء الفاتورة');
  }
  
  return response.json();
}

export async function updateInvoice(id: string, data: Partial<InsertInvoice>): Promise<Invoice> {
  const response = await fetch(`${API_URL}/invoices/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في تحديث الفاتورة');
  }
  
  return response.json();
}

export async function deleteInvoice(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/invoices/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في حذف الفاتورة');
  }
}
