import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const { applicationId, id, tempAppId, ...homeLoanDetails } = data;

        if (!applicationId) {
            return NextResponse.json(
                { message: 'Application ID is required' },
                { status: 400 }
            );
        }

        // Parse numeric fields (customize as needed for home collateral fields)
        const parsedData = {
            ...homeLoanDetails,
            // Example: numberOfProperties: parseInt(homeLoanDetails.numberOfProperties) || 0,
            // totalValue: parseFloat(homeLoanDetails.totalValue) || 0
        };

        // Update or create home collateral module
        const homeCollateralModule = await prisma.homeColleteralModule.upsert({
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

        return NextResponse.json(homeCollateralModule);
    } catch (error) {
        console.error('Error saving home loan details:', error);
        return NextResponse.json(
            { message: 'Failed to save home loan details' },
            { status: 500 }
        );
    }
} 