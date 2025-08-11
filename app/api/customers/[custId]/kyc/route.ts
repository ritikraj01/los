import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { AppStatus } from "@/app/types";

// Generate final app ID
const generateAppId = () => {
  const random = Math.floor(10000 + Math.random() * 90000);
  return `LOS-APP-${random}`;
};

export async function PATCH(
  request: NextRequest,
  { params }: { params: { custId: string } }
) {
  try {
    const { verified, userId } = await request.json();
    const { custId } = params;

    const customer = await prisma.customer.update({
      where: { custId },
      data: { kycVerified: verified },
    });

    // Get all applications of this customer
    const applications = await prisma.application.findMany({
      where: { customerId: customer.id },
    });

    for (const app of applications) {
      // Add activity log
      await prisma.activityLog.create({
        data: {
          applicationId: app.id,
          from: AppStatus.FORM_SUBMITTED,
          to: AppStatus.FORM_SUBMITTED,
          comment: verified ? "KYC verified" : "KYC verification revoked",
          performedBy: userId,
        },
      });

      // If KYC is verified and application is in FORM_SUBMITTED status, generate final appId
      if (verified && app.status === AppStatus.FORM_SUBMITTED && app.appId?.startsWith('TEMP-')) {
        await prisma.application.update({
          where: { id: app.id },
          data: { appId: generateAppId() },
        });

        // Add activity log for appId generation
        await prisma.activityLog.create({
          data: {
            applicationId: app.id,
            from: AppStatus.FORM_SUBMITTED,
            to: AppStatus.FORM_SUBMITTED,
            comment: "KYC verified and final appId generated",
            performedBy: userId,
          },
        });
      }
    }

    return NextResponse.json(customer);
  } catch (error) {
    console.error("Error updating KYC:", error);
    return NextResponse.json(
      { error: "Failed to update KYC" },
      { status: 500 }
    );
  }
}
