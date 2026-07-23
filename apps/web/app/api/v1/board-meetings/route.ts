import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { governanceService, createBoardMeetingSchema } from '@hoa/domain-governance';

export async function GET() {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'meetings:read');
      const data = await governanceService.listBoardMeetings();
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
      requirePermission(ctx, 'meetings:write');
      const input = createBoardMeetingSchema.parse(await request.json());
      const meeting = await governanceService.createBoardMeeting(input);
      return NextResponse.json({ data: meeting }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
