import { Certification, CertificationStatus } from '../utils/types';
import { loadData, saveData, STORAGE_KEYS } from './storage';
import { INITIAL_CERTIFICATIONS } from '../mock/data';

export async function getCertifications(): Promise<Certification[]> {
  return loadData<Certification[]>(STORAGE_KEYS.CERTIFICATIONS, INITIAL_CERTIFICATIONS);
}

export async function getCertificationById(id: string): Promise<Certification | null> {
  const certs = await getCertifications();
  return certs.find(c => c.id === id) || null;
}

export async function getCertificationsByRestaurant(restaurantId: string): Promise<Certification[]> {
  const certs = await getCertifications();
  return certs.filter(c => c.restaurantId === restaurantId);
}

export async function getCertificationsByStatus(status: CertificationStatus): Promise<Certification[]> {
  const certs = await getCertifications();
  return certs.filter(c => c.status === status);
}

export async function createCertification(data: Omit<Certification, 'id' | 'uploadedAt' | 'status'>): Promise<Certification> {
  const certs = await getCertifications();
  const newCert: Certification = {
    ...data,
    id: `cert-${Date.now()}`,
    status: 'pending',
    uploadedAt: new Date().toISOString(),
  };
  certs.push(newCert);
  await saveData(STORAGE_KEYS.CERTIFICATIONS, certs);
  return newCert;
}

export async function updateCertification(id: string, updates: Partial<Certification>): Promise<Certification | null> {
  const certs = await getCertifications();
  const index = certs.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  certs[index] = { ...certs[index], ...updates };
  await saveData(STORAGE_KEYS.CERTIFICATIONS, certs);
  return certs[index];
}

export async function reviewCertification(
  id: string,
  status: 'approved' | 'rejected',
  reviewedBy: string,
  reviewNotes?: string
): Promise<Certification | null> {
  const certs = await getCertifications();
  const index = certs.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  certs[index] = {
    ...certs[index],
    status,
    reviewedAt: new Date().toISOString(),
    reviewedBy,
    reviewNotes,
  };
  await saveData(STORAGE_KEYS.CERTIFICATIONS, certs);
  return certs[index];
}

export async function deleteCertification(id: string): Promise<boolean> {
  const certs = await getCertifications();
  const filtered = certs.filter(c => c.id !== id);
  if (filtered.length === certs.length) return false;
  
  await saveData(STORAGE_KEYS.CERTIFICATIONS, filtered);
  return true;
}
