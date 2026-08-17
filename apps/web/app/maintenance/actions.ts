'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { maintenanceService } from '@hoa/domain-maintenance';

export async function handleCreateMaintenance(formData: FormData) {
  const headerList = await headers();
  const tenantId = headerList.get('x-hoa-tenant-id');

  if (!tenantId) {
    throw new Error('Unauthorized: Tenant context missing');
  }

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const priority = formData.get('priority') as "low" | "medium" | "high" | "urgent";

  // Enviamos únicamente los campos requeridos por el input de creación del dominio
  await maintenanceService.createMaintenanceRequest({
    title,
    description,
    priority,
  } as any);

  revalidatePath('/maintenance');
}