import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const { applicationId, id, tempAppId, ...goldLoanDetails } = data;

        if (!applicationId) {
            return NextResponse.json(
                { message: 'Application ID is required' },
                { status: 400 }
            );
        }

        // Parse numeric fields
        const parsedData = {
            ...goldLoanDetails,
            numberOfJewelries: parseInt(goldLoanDetails.numberOfJewelries) || 0,
            totalValue: parseFloat(goldLoanDetails.totalValue) || 0
        };

        // Update or create gold collateral module
        const goldCollateralModule = await prisma.goldColleteralModule.upsert({
            where: {
                applicationId: applicationId,
            },
            update: {
                ...parsedData,
            },
            create: {
                applicationId: applicationId,
                ...parsedData,
            },
        });

        return NextResponse.json(goldCollateralModule);
    } catch (error) {
        console.error('Error saving gold loan details:', error);
        return NextResponse.json(
            { message: 'Failed to save gold loan details' },
            { status: 500 }
        );
    }
} 