import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const { applicationId, id, tempAppId, ...lasLoanDetails } = data;

        if (!applicationId) {
            return NextResponse.json(
                { message: 'Application ID is required' },
                { status: 400 }
            );
        }

        // Parse numeric fields (customize as needed for LAS collateral fields)
        const parsedData = {
            ...lasLoanDetails,
        };

        // Update or create LAS collateral module
        const lasCollateralModule = await prisma.lasColleteralModule.upsert({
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

        return NextResponse.json(lasCollateralModule);
    } catch (error) {
        console.error('Error saving LAS loan details:', error);
        return NextResponse.json(
            { message: 'Failed to save LAS loan details' },
            { status: 500 }
        );
    }
} 