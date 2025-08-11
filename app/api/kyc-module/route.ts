import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { z } from "zod";

export async function PATCH(req: Request) {
    try {
        const body = await req.json();
        console.log("body" + JSON.stringify(body));

        // Remove any numeric keys from the root level
        const cleanBody = Object.entries(body).reduce((acc, [key, value]) => {
            if (!/^\d+$/.test(key)) {
                acc[key] = value;
            }
            return acc;
        }, {} as Record<string, any>);

        // Destructure tempId out so it is not included in kycData
        const { applicationId, id, tempAppId, ...kycData } = cleanBody;

        if (!applicationId) {
            return NextResponse.json(
                { error: "Application ID is required" },
                { status: 400 }
            );
        }

        // Ensure references is an array
        if (kycData.references) {
            // If references is an object with numeric keys, convert it to an array
            if (typeof kycData.references === 'object' && !Array.isArray(kycData.references)) {
                kycData.references = Object.values(kycData.references);
            }
        }

        // First check if the record exists
        const existingRecord = await prisma.kycModule.findUnique({
            where: {
                applicationId: applicationId,
            },
        });

        let kycModule;
        if (existingRecord) {
            // Update existing record
            kycModule = await prisma.kycModule.update({
                where: {
                    applicationId: applicationId,
                },
                data: {
                    ...kycData,
                },
            });
        } else {
            // Create new record
            kycModule = await prisma.kycModule.create({
                data: {
                    applicationId,
                    ...kycData,
                },
            });
        }

        return NextResponse.json(kycModule);
    } catch (error) {
        console.error("Error saving KYC data:", error);
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Invalid request data", details: error.errors },
                { status: 400 }
            );
        }
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
} 