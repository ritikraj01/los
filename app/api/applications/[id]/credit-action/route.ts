import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { AppStatus, UserType } from "@/app/types";

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { actionType, userId, comment } = await request.json();
        const { id } = params;



        // Check if application exists and is in SALES_APPROVED status (for L1 credit checker)
        const application = await prisma.application.findUnique({
            where: { id },
            include: { customer: true },
        });

        if (!application) {
            return NextResponse.json(
                { error: "Application not found" },
                { status: 404 }
            );
        }

        // Get user information to check if admin
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        // Handle different action types
        let statusUpdate: { status?: AppStatus } = {};
        let toStatus: AppStatus = application.status as AppStatus;
        // Only allow status updates to valid AppStatus values
        if (actionType === AppStatus.REJECTED) {
            statusUpdate = { status: AppStatus.REJECTED };
            toStatus = AppStatus.REJECTED;
        } else if (actionType === AppStatus.DEVIATION_L1_CREDIT) {
            statusUpdate = { status: AppStatus.DEVIATION_L1_CREDIT };
            toStatus = AppStatus.DEVIATION_L1_CREDIT;
        } else if (actionType === AppStatus.DEVIATION_L2_CREDIT) {
            statusUpdate = { status: AppStatus.DEVIATION_L2_CREDIT };
            toStatus = AppStatus.DEVIATION_L2_CREDIT;
        } else if (actionType === AppStatus.DEVIATION_L3_CREDIT) {
            statusUpdate = { status: AppStatus.DEVIATION_L3_CREDIT };
            toStatus = AppStatus.DEVIATION_L3_CREDIT;
        } else if (actionType === AppStatus.DEVIATION_L4_CREDIT) {
            statusUpdate = { status: AppStatus.DEVIATION_L4_CREDIT };
            toStatus = AppStatus.DEVIATION_L4_CREDIT;
        } else if (actionType === AppStatus.DEVIATION_L5_CREDIT) {
            statusUpdate = { status: AppStatus.DEVIATION_L5_CREDIT };
            toStatus = AppStatus.DEVIATION_L5_CREDIT;
        } else if (actionType === AppStatus.CREDIT_FILLED) {
            statusUpdate = { status: AppStatus.CREDIT_FILLED };
            toStatus = AppStatus.CREDIT_FILLED;
        } else if (actionType === AppStatus.CREDIT_APPROVED) {
            statusUpdate = { status: AppStatus.CREDIT_APPROVED };
            toStatus = AppStatus.CREDIT_APPROVED;
        } else if (actionType === AppStatus.SALES_APPROVED) {
            statusUpdate = { status: AppStatus.SALES_APPROVED };
            toStatus = AppStatus.SALES_APPROVED;
        } else {
            return NextResponse.json(
                { error: "Invalid action type for credit checker" },
                { status: 400 }
            );
        }

        // Create activity log for the credit action
        await prisma.activityLog.create({
            data: {
                applicationId: id,
                from: application.status,
                to: toStatus,
                comment: comment || `Credit action: ${actionType}`,
                performedBy: userId,
            },
        });

        // Update application status if needed
        if (Object.keys(statusUpdate).length > 0) {
            await prisma.application.update({
                where: { id },
                data: {
                    ...statusUpdate,
                    followUp: false, // Reset followUp for any credit action
                },
            });
        }

        // Return the updated application with activities
        const updatedApplication = await prisma.application.findUnique({
            where: { id },
            include: {
                customer: true,
                activities: {
                    orderBy: {
                        performedAt: "desc",
                    },
                    take: 10,
                },
            },
        });

        return NextResponse.json(updatedApplication);
    } catch (error) {
        console.error("Error performing credit action:", error);
        return NextResponse.json(
            { error: "Failed to perform credit action" },
            { status: 500 }
        );
    }
} 