import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const activities = await prisma.activityLog.findMany({
      where: { applicationId: params.id },
      orderBy: {
        performedAt: "desc",
      },
    });

    return NextResponse.json(activities);
  } catch (error) {
    console.error("Error fetching activities:", error);
    return NextResponse.json(
      { error: "Failed to fetch activities" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { from, to, comment, performedBy } = body;

    if (!from || !to || !performedBy) {
      return NextResponse.json(
        { error: "'from', 'to', and 'performedBy' are required fields" },
        { status: 400 }
      );
    }

    const activity = await prisma.activityLog.create({
      data: {
        applicationId: params.id,
        from,
        to,
        comment,
        performedBy,
        performedAt: new Date(),
      },
    });

    return NextResponse.json(activity);
  } catch (error) {
    console.error("Error creating activity:", error);
    return NextResponse.json(
      { error: "Failed to create activity" },
      { status: 500 }
    );
  }
}
