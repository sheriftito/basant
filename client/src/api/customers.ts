import type { Customer, InsertCustomer } from '@shared/schema';

const API_URL = '/api';

export async function getCustomers(limit = 50, offset = 0): Promise<Customer[]> {
  const response = await fetch(`${API_URL}/customers?limit=${limit}&offset=${offset}`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل بيانات العملاء');
  }
  
  return response.json();
}

export async function getCustomer(id: string): Promise<Customer> {
  const response = await fetch(`${API_URL}/customers/${id}`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل بيانات العميل');
  }
  
  return response.json();
}

export async function createCustomer(data: InsertCustomer): Promise<Customer> {
  const response = await fetch(`${API_URL}/customers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في إضافة العميل');
  }
  
  return response.json();
}

export async function updateCustomer(id: string, data: Partial<InsertCustomer>): Promise<Customer> {
  const response = await fetch(`${API_URL}/customers/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في تحديث بيانات العميل');
  }
  
  return response.json();
}

export async function deleteCustomer(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/customers/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في حذف العميل');
  }
}
