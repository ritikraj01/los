import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { AppStatus } from "@/app/types";


// Generate app IDs
const generateTempAppId = () => {
  const random = Math.floor(10000 + Math.random() * 90000);
  return `TEMP-${random}`;
};

export async function POST(request: NextRequest) {
  try {
    const { customerId, pincode, loanType, userId, leadId } = await request.json();

    if (!leadId) {
      return NextResponse.json(
        { error: "Lead ID is required" },
        { status: 400 }
      );
    }

    const application = await prisma.application.create({
      data: {
        leadId,
        customerId,
        pincode,
        loanType,
        status: AppStatus.DRAFT,
        tempAppId: generateTempAppId(),
      },
      include: {
        customer: true,
      },
    });

    // Add activity log
    await prisma.activityLog.create({
      data: {
        applicationId: application.id,
        from: AppStatus.DRAFT,
        to: AppStatus.DRAFT,
        comment: "Application created",
        performedBy: userId,
      },
    });

    return NextResponse.json(application);
  } catch (error) {
    console.error("Error creating application:", error);
    return NextResponse.json(
      { error: "Failed to create application" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pincode = searchParams.get("pincode");
    const status = searchParams.get("status");

    const where: any = {};

    if (pincode) {
      where.pincode = pincode;
    }

    if (status) {
      where.status = status;
    }

    const applications = await prisma.application.findMany({
      where,
      include: {
        customer: true,
        activities: {
          orderBy: {
            performedAt: "desc",
          },
          take: 5, // Get last 5 activities
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 }
    );
  }
}
