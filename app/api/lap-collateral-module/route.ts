import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const { applicationId, id, tempAppId, ...lapLoanDetails } = data;

        if (!applicationId) {
            return NextResponse.json(
                { message: 'Application ID is required' },
                { status: 400 }
            );
        }

        // Parse numeric fields (customize as needed for LAP collateral fields)
        const parsedData = {
            ...lapLoanDetails,
            // Example: numberOfProperties: parseInt(lapLoanDetails.numberOfProperties) || 0,
            // totalValue: parseFloat(lapLoanDetails.totalValue) || 0
        };

        // Update or create LAP collateral module
        const lapCollateralModule = await prisma.lapColleteralModule.upsert({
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

        return NextResponse.json(lapCollateralModule);
    } catch (error) {
        console.error('Error saving LAP loan details:', error);
        return NextResponse.json(
            { message: 'Failed to save LAP loan details' },
            { status: 500 }
        );
    }
} 