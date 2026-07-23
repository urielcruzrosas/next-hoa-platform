import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { accountingService, createAssessmentSchema } from '@hoa/domain-accounting';

export async function GET() {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'assessments:read');
      const data = await accountingService.listAssessments();
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}

export async function POST(request: Request) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'assessments:write');
      const input = createAssessmentSchema.parse(await request.json());
      const assessment = await accountingService.createAssessment(input);
      return NextResponse.json({ data: assessment }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
