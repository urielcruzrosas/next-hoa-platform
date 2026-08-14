'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { complianceService } from '@hoa/domain-compliance';

export async function handleCreateComplianceItem(formData: FormData) {
    const headerList = await headers();
    const tenantId = headerList.get('x-hoa-tenant-id');

    if (!tenantId) {
        throw new Error('Unauthorized: Tenant context missing');
    }

    const title = formData.get('title') as string;
    const auditType = formData.get('auditType') as "regulatory" | "internal" | "financial" | "safety";
    const scheduledDateStr = formData.get('scheduledDate') as string;

    await complianceService.createComplianceAudit({
        title,
        auditType,
        scheduledDate: new Date(scheduledDateStr),
    });

    revalidatePath('/compliance');
}