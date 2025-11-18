import type { Employee, InsertEmployee } from '@shared/schema';

const API_URL = '/api';

export async function getEmployees(): Promise<Employee[]> {
  const response = await fetch(`${API_URL}/employees`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل بيانات الموظفين');
  }
  
  return response.json();
}

export async function getEmployee(id: string): Promise<Employee> {
  const response = await fetch(`${API_URL}/employees/${id}`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل بيانات الموظف');
  }
  
  return response.json();
}

export async function createEmployee(data: InsertEmployee): Promise<Employee> {
  const response = await fetch(`${API_URL}/employees`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في إضافة الموظف');
  }
  
  return response.json();
}

export async function updateEmployee(id: string, data: Partial<InsertEmployee>): Promise<Employee> {
  const response = await fetch(`${API_URL}/employees/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في تحديث بيانات الموظف');
  }
  
  return response.json();
}
