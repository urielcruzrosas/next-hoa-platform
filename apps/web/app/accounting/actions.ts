'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { accountingService } from '@hoa/domain-accounting';

export async function handleCreateInvoice(formData: FormData) {
  // 1. Validamos que el request tenga contexto del tenant gracias al middleware Zero Trust
  const headerList = await headers();
  const tenantId = headerList.get('x-hoa-tenant-id');

  if (!tenantId) {
    throw new Error('Unauthorized: Tenant context missing');
  }

  // 2. Extraemos los campos enviados desde la interfaz web
  const unitId = formData.get('unitId') as string;
  const amountCents = Number(formData.get('amountCents'));
  const dueDateStr = formData.get('dueDate') as string;

  // 3. Invocamos la lógica del dominio contable ajustada al tipo correcto
  await accountingService.createInvoice({
    unitId,
    amountCents,
    dueDate: new Date(dueDateStr),
  });

  // 4. Refrescamos la ruta para actualizar los datos de pantalla al instante
  revalidatePath('/accounting');
}