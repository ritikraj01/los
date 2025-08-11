import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { UserType, Availability } from "@/app/types";

// Proper auth check using cookies
async function checkAuth(request: NextRequest) {
    try {
        const authCookie = request.cookies.get("auth-storage");

        if (!authCookie || !authCookie.value) {
            return { isAuthenticated: false, user: null };
        }

        const authState = JSON.parse(authCookie.value);
        const user = authState?.user || authState?.state?.user;
        const isAuthenticated = authState?.isAuthenticated || authState?.state?.isAuthenticated;

        if (!isAuthenticated || !user) {
            return { isAuthenticated: false, user: null };
        }

        return { isAuthenticated: true, user };
    } catch (error) {
        console.error("Auth check error:", error);
        return { isAuthenticated: false, user: null };
    }
}

// Check if user has admin or super_admin privileges
function hasEmployeeManagementAccess(user: any) {
    if (!user || !user.userType) return false;

    const userRoles: UserType[] = Array.isArray(user.userType) ? user.userType : [user.userType];
    return userRoles.includes(UserType.ADMIN) || userRoles.includes(UserType.SUPER_ADMIN);
}

// Check if user is SUPER_ADMIN
function isSuperAdmin(user: any) {
    if (!user || !user.userType) return false;

    const userRoles: UserType[] = Array.isArray(user.userType) ? user.userType : [user.userType];
    return userRoles.includes(UserType.SUPER_ADMIN);
}

export async function POST(request: NextRequest) {
    try {
        // Check if user is authenticated and has employee management access
        const { isAuthenticated, user } = await checkAuth(request);
        if (!isAuthenticated || !hasEmployeeManagementAccess(user)) {
            return NextResponse.json(
                { error: "Unauthorized. Admin or Super Admin access required." },
                { status: 401 }
            );
        }

        const {
            username,
            password,
            name,
            userType: userTypeRaw,
            states = [],
            cities = [],
            branches = [],
            pincodes = [],
            managerId = null,
            availability = Availability.ACTIVE,
            mobile,
            email
        } = await request.json();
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

        // Restrict SUPER_ADMIN to only manage ADMIN users
        if (isSuperAdmin(user)) {
            if (!userType.every((ut: UserType) => ut === UserType.ADMIN)) {
                return NextResponse.json(
                    { error: "Super Admin can only create employees with ADMIN role." },
                    { status: 403 }
                );
            }
        }

        // Prevent ADMIN users from assigning ADMIN roles
        if (user.userType.includes(UserType.ADMIN) && !isSuperAdmin(user)) {
            if (userType.includes(UserType.ADMIN)) {
                return NextResponse.json(
                    { error: "Admin users cannot assign ADMIN roles to employees." },
                    { status: 403 }
                );
            }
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
        const newEmployee = await prisma.user.create({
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

        return NextResponse.json(
            {
                message: "Employee created successfully",
                employee: newEmployee
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error creating employee:", error);
        return NextResponse.json(
            { error: "Failed to create employee" },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        // Check if user is authenticated and has employee management access
        const { isAuthenticated, user } = await checkAuth(request);
        if (!isAuthenticated || !hasEmployeeManagementAccess(user)) {
            return NextResponse.json(
                { error: "Unauthorized. Admin or Super Admin access required." },
                { status: 401 }
            );
        }

        let employees = await prisma.user.findMany({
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
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Filter employees based on user role
        if (isSuperAdmin(user)) {
            // SUPER_ADMIN can only see ADMIN users
            employees = employees.filter(employee => {
                const employeeRoles: UserType[] = Array.isArray(employee.userType) ? employee.userType as any : [employee.userType as any];
                return employeeRoles.includes(UserType.ADMIN);
            });
        }

        return NextResponse.json(employees);
    } catch (error) {
        console.error("Error fetching employees:", error);
        return NextResponse.json(
            { error: "Failed to fetch employees" },
            { status: 500 }
        );
    }
} 