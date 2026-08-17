'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { residentsService } from '@hoa/domain-residents';

export async function handleCreateResident(formData: FormData) {
  // 1. Validación de seguridad (Zero Trust mediante headers del middleware)
  const headerList = await headers();
  const tenantId = headerList.get('x-hoa-tenant-id');

  if (!tenantId) {
    throw new Error('Unauthorized: Tenant context missing');
  }

  // 2. Extracción de los campos del formulario HTML
  const unitId = formData.get('unitId') as string;
  const firstName = formData.get('firstName') as string;
  const lastName = formData.get('lastName') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone') as string;

  // 3. Invocación al servicio del dominio respetando su contrato de entrada
  await residentsService.createResidentProfile({
    unitId,
    firstName,
    lastName,
    email,
    phone,
  } as any);

  // 4. Refrescar la caché de la vista de residentes
  revalidatePath('/residents');
}