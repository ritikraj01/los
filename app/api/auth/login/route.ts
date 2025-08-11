import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        password: true,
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

    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const { password: _, ...userWithoutPassword } = user;

    // Create the auth state that matches your Zustand structure
    const authState = {
      user: userWithoutPassword,
      isAuthenticated: true,
      state: {
        user: userWithoutPassword,
        isAuthenticated: true
      }
    };

    const response = NextResponse.json(userWithoutPassword);

    // Set the cookie on the server side so middleware can access it immediately
    response.cookies.set({
      name: "auth-storage",
      value: JSON.stringify(authState),
      httpOnly: false, // Allow client-side access for Zustand
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/"
    });

    return response;

  } catch (error) {
    console.error("Error during login:", error);
    return NextResponse.json(
      { error: "Login failed" },
      { status: 500 }
    );
  }
}