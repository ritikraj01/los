import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const { applicationId, id, tempAppId, ...accountDetails } = data;

        if (!applicationId) {
            return NextResponse.json(
                { message: 'Application ID is required' },
                { status: 400 }
            );
        }

        // Update or create financial module
        const financialModule = await prisma.financialModule.upsert({
            where: {
                applicationId: applicationId,
            },
            update: {
                ...accountDetails,
            },
            create: {
                applicationId: applicationId,
                ...accountDetails,
            },
        });

        return NextResponse.json(financialModule);
    } catch (error) {
        console.error('Error saving financial details:', error);
        return NextResponse.json(
            { message: 'Failed to save financial details' },
            { status: 500 }
        );
    }
} 