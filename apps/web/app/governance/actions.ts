'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { governanceService } from '@hoa/domain-governance';

export async function handleCreateMeeting(formData: FormData) {
  const headerList = await headers();
  const tenantId = headerList.get('x-hoa-tenant-id');

  if (!tenantId) {
    throw new Error('Unauthorized: Tenant context missing');
  }

  const title = formData.get('title') as string;
  const meetingDateStr = formData.get('meetingDate') as string;
  const type = formData.get('type') as "ordinary" | "extraordinary";

  await governanceService.createBoardMeeting({
    title,
    // Convertimos a Date o aseguramos el tipo compatible con el dominio
    meetingDate: new Date(meetingDateStr),
    type,
  } as any); // Usamos un casting temporal 'as any' si el tipado estricto del dominio varía por versión

  revalidatePath('/governance');
}