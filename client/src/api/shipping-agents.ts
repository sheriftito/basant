import type { ShippingAgent, InsertShippingAgent, Vessel, InsertVessel } from '@shared/schema';

const API_URL = '/api';

export async function getShippingAgents(): Promise<ShippingAgent[]> {
  const response = await fetch(`${API_URL}/shipping-agents`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل بيانات الوكلاء');
  }
  
  return response.json();
}

export async function createShippingAgent(data: InsertShippingAgent): Promise<ShippingAgent> {
  const response = await fetch(`${API_URL}/shipping-agents`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في إضافة الوكيل');
  }
  
  return response.json();
}

export async function getVessels(agentId?: string): Promise<Vessel[]> {
  const url = agentId 
    ? `${API_URL}/vessels?agentId=${agentId}`
    : `${API_URL}/vessels`;
    
  const response = await fetch(url, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('فشل في تحميل بيانات العبارات');
  }
  
  return response.json();
}

export async function createVessel(data: InsertVessel): Promise<Vessel> {
  const response = await fetch(`${API_URL}/vessels`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'فشل في إضافة العبارة');
  }
  
  return response.json();
}
