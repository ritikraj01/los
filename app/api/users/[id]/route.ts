import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { Availability } from "@/app/types";
import bcrypt from "bcryptjs";

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const userId = params.id;

        // Prepare update data
        const updateData: any = {};

        // Handle availability update
        if (body.availability !== undefined) {
            const validAvailabilities = Object.values(Availability);
            if (!validAvailabilities.includes(body.availability)) {
                return NextResponse.json(
                    { error: `Invalid availability. Must be one of: ${validAvailabilities.join(", ")}` },
                    { status: 400 }
                );
            }
            updateData.availability = body.availability;
        }

        // Handle other user fields
        if (body.username !== undefined) {
            updateData.username = body.username;
        }
        if (body.name !== undefined) {
            updateData.name = body.name;
        }
        if (body.email !== undefined) {
            updateData.email = body.email;
        }
        if (body.mobile !== undefined) {
            updateData.mobile = body.mobile;
        }

        // Handle password update
        if (body.password !== undefined) {
            // Hash the password
            const hashedPassword = await bcrypt.hash(body.password, 12);
            updateData.password = hashedPassword;
        }

        // Update user
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: updateData,
            select: {
                id: true,
                username: true,
                name: true,
                email: true,
                mobile: true,
                userType: true,
                availability: true,
                states: true,
                cities: true,
                branches: true,
                pincodes: true,
                managerId: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error("Error updating user:", error);
        return NextResponse.json(
            { error: "Failed to update user" },
            { status: 500 }
        );
    }
}

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const userId = params.id;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                name: true,
                email: true,
                mobile: true,
                userType: true,
                availability: true,
                states: true,
                cities: true,
                branches: true,
                pincodes: true,
                managerId: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(user);
    } catch (error) {
        console.error("Error fetching user:", error);
        return NextResponse.json(
            { error: "Failed to fetch user" },
            { status: 500 }
        );
    }
} 