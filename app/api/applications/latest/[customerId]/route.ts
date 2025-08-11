import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(
    request: NextRequest,
    { params }: { params: { customerId: string } }
) {
    try {
        const latestApplication = await prisma.application.findFirst({
            where: {
                customerId: params.customerId
            },
            include: {
                kycModule: true,
                financialModule: true,
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        if (!latestApplication) {
            return NextResponse.json(null);
        }

        return NextResponse.json(latestApplication);
    } catch (error) {
        console.error("Error fetching latest application:", error);
        return NextResponse.json(
            { error: "Failed to fetch latest application" },
            { status: 500 }
        );
    }
} 