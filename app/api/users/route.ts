import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { UserType, Availability } from "@/app/types";

export async function POST(request: NextRequest) {
  try {
    const { username, password, name, userType: userTypeRaw, states = [], cities = [], branches = [], pincodes = [], managerId = null, availability = Availability.ACTIVE, mobile, email } = await request.json();
    const userType: UserType[] = Array.isArray(userTypeRaw) ? userTypeRaw : [userTypeRaw];

    // Validate required fields
    if (!username || !password || !userType || !name) {
      return NextResponse.json(
        { error: "All fields are required: username, password, userType, name" },
        { status: 400 }
      );
    }

    // Validate userType
    const validUserTypes = Object.values(UserType);
    if (!Array.isArray(userType) || userType.length === 0 || !userType.every((ut: UserType) => validUserTypes.includes(ut))) {
      return NextResponse.json(
        { error: `Invalid userType. Must be a non-empty array of: ${validUserTypes.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate availability
    const validAvailabilities = Object.values(Availability);
    if (!validAvailabilities.includes(availability)) {
      return NextResponse.json(
        { error: `Invalid availability. Must be one of: ${validAvailabilities.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate email format if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate mobile format if provided (10 digits)
    if (mobile && !/^\d{10}$/.test(mobile)) {
      return NextResponse.json(
        { error: "Mobile number must be exactly 10 digits" },
        { status: 400 }
      );
    }

    // Check if username already exists
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username already exists" },
        { status: 409 }
      );
    }

    // TODO: Ensure prisma schema expects userType as UserType[] (array). Remove 'as any' after schema update.
    const newUser = await prisma.user.create({
      data: {
        username,
        password,
        name,
        userType: userType as any,
        states,
        cities,
        branches,
        pincodes,
        managerId,
        availability,
        mobile,
        email,
      },
      select: {
        id: true,
        username: true,
        name: true,
        userType: true,
        states: true,
        cities: true,
        branches: true,
        pincodes: true,
        managerId: true,
        availability: true,
        mobile: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(newUser);
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        userType: true,
        states: true,
        cities: true,
        branches: true,
        pincodes: true,
        managerId: true,
        availability: true,
        mobile: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
