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

        // Check if application exists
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

        // Define the strict status hierarchy for reco/revoke
        const statusHierarchy = [
            AppStatus.DRAFT,
            AppStatus.FORM_SUBMITTED,
            AppStatus.DEVIATION_L1_SALES,
            AppStatus.DEVIATION_L2_SALES,
            AppStatus.DEVIATION_L3_SALES,
            AppStatus.DEVIATION_L4_SALES,
            AppStatus.DEVIATION_L5_SALES,
            AppStatus.SALES_APPROVED,
            AppStatus.CREDIT_FILLED,
            AppStatus.DEVIATION_L1_CREDIT,
            AppStatus.DEVIATION_L2_CREDIT,
            AppStatus.DEVIATION_L3_CREDIT,
            AppStatus.DEVIATION_L4_CREDIT,
            AppStatus.DEVIATION_L5_CREDIT,
            AppStatus.CREDIT_APPROVED,
            AppStatus.OPS_FILLED,
            AppStatus.DEVIATION_L1_OPS,
            AppStatus.DEVIATION_L2_OPS,
            AppStatus.DEVIATION_L3_OPS,
            AppStatus.OPS_APPROVED,
            AppStatus.COLLECTION_FILLED,
            AppStatus.DEVIATION_L1_COLLECTION,
            AppStatus.DEVIATION_L2_COLLECTION,
            AppStatus.COLLECTION_APPROVED,
            AppStatus.REJECTED,
        ];

        let statusUpdate: { status?: AppStatus } = {};
        let toStatus: AppStatus = application.status as AppStatus;

        if (actionType === '__RECO__' || actionType === '__REVOKE__') {
            const currentIndex = statusHierarchy.indexOf(application.status as AppStatus);
            if (currentIndex === -1) {
                return NextResponse.json(
                    { error: "Current status is not in the defined hierarchy" },
                    { status: 400 }
                );
            }
            let newIndex = currentIndex;
            if (actionType === '__RECO__') {
                if (currentIndex < statusHierarchy.length - 1) {
                    newIndex = currentIndex + 1;
                }
            } else if (actionType === '__REVOKE__') {
                if (currentIndex > 0) {
                    newIndex = currentIndex - 1;
                }
            }
            if (newIndex === currentIndex) {
                return NextResponse.json(
                    { error: "Cannot move status further in this direction" },
                    { status: 400 }
                );
            }
            statusUpdate = { status: statusHierarchy[newIndex] };
            toStatus = statusHierarchy[newIndex];
        } else if (Object.values(AppStatus).includes(actionType as AppStatus)) {
            statusUpdate = { status: actionType as AppStatus };
            toStatus = actionType as AppStatus;
        } else {
            return NextResponse.json(
                { error: "Invalid AppStatus value" },
                { status: 400 }
            );
        }

        // Create activity log for the admin credit action
        await prisma.activityLog.create({
            data: {
                applicationId: id,
                from: application.status,
                to: toStatus,
                comment: comment || `Admin credit action: ${actionType}`,
                performedBy: userId,
            },
        });

        // Update application status
        await prisma.application.update({
            where: { id },
            data: {
                ...statusUpdate,
                followUp: false, // Reset followUp for any credit action
            },
        });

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
        console.error("Error performing admin credit action:", error);
        return NextResponse.json(
            { error: "Failed to perform admin credit action" },
            { status: 500 }
        );
    }
} 