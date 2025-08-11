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

// Check if user can manage a specific employee
function canManageEmployee(user: any, employee: any) {
    if (!user || !employee) return false;

    // SUPER_ADMIN can only manage ADMIN users
    if (isSuperAdmin(user)) {
        const employeeRoles: UserType[] = Array.isArray(employee.userType) ? employee.userType as any : [employee.userType as any];
        return employeeRoles.includes(UserType.ADMIN);
    }

    // ADMIN users can manage all users except other ADMIN users
    if (user.userType.includes(UserType.ADMIN)) {
        const employeeRoles: UserType[] = Array.isArray(employee.userType) ? employee.userType as any : [employee.userType as any];
        return !employeeRoles.includes(UserType.ADMIN);
    }

    return false;
}

// GET - Get specific employee by ID
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        // Check if user is authenticated and has employee management access
        const { isAuthenticated, user } = await checkAuth(request);
        if (!isAuthenticated || !hasEmployeeManagementAccess(user)) {
            return NextResponse.json(
                { error: "Unauthorized. Admin or Super Admin access required." },
                { status: 401 }
            );
        }

        const { id } = params;

        const employee = await prisma.user.findUnique({
            where: { id },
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

        if (!employee) {
            return NextResponse.json(
                { error: "Employee not found" },
                { status: 404 }
            );
        }

        // Check if user can manage this specific employee
        if (!canManageEmployee(user, employee)) {
            return NextResponse.json(
                { error: "You don't have permission to view this employee" },
                { status: 403 }
            );
        }

        return NextResponse.json(employee);
    } catch (error) {
        console.error("Error fetching employee:", error);
        return NextResponse.json(
            { error: "Failed to fetch employee" },
            { status: 500 }
        );
    }
}

// PUT - Update employee
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        // Check if user is authenticated and has employee management access
        const { isAuthenticated, user } = await checkAuth(request);
        if (!isAuthenticated || !hasEmployeeManagementAccess(user)) {
            return NextResponse.json(
                { error: "Unauthorized. Admin or Super Admin access required." },
                { status: 401 }
            );
        }

        const { id } = params;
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

        // Check if the employee exists and if user can manage them
        const existingEmployee = await prisma.user.findUnique({
            where: { id },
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

        if (!existingEmployee) {
            return NextResponse.json(
                { error: "Employee not found" },
                { status: 404 }
            );
        }

        // Check if user can manage this specific employee
        if (!canManageEmployee(user, existingEmployee)) {
            return NextResponse.json(
                { error: "You don't have permission to edit this employee" },
                { status: 403 }
            );
        }

        // Validate required fields
        if (!username || !userType || !name) {
            return NextResponse.json(
                { error: "Username, userType, and name are required" },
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
                    { error: "Super Admin can only edit employees with ADMIN role." },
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

        // Check if username already exists (excluding current employee)
        const existingUser = await prisma.user.findFirst({
            where: {
                username,
                id: { not: id },
            },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: "Username already exists" },
                { status: 409 }
            );
        }

        // Update the employee
        const updateData: any = {
            username,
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
        };
        // Only update password if provided
        if (password) {
            updateData.password = password;
        }

        const updatedEmployee = await prisma.user.update({
            where: { id },
            data: updateData,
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
                message: "Employee updated successfully",
                employee: updatedEmployee
            }
        );
    } catch (error) {
        console.error("Error updating employee:", error);
        return NextResponse.json(
            { error: "Failed to update employee" },
            { status: 500 }
        );
    }
}

// DELETE - Delete employee
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        // Check if user is authenticated and has employee management access
        const { isAuthenticated, user } = await checkAuth(request);
        if (!isAuthenticated || !hasEmployeeManagementAccess(user)) {
            return NextResponse.json(
                { error: "Unauthorized. Admin or Super Admin access required." },
                { status: 401 }
            );
        }

        const { id } = params;

        // Check if employee exists
        const employee = await prisma.user.findUnique({
            where: { id },
        });

        if (!employee) {
            return NextResponse.json(
                { error: "Employee not found" },
                { status: 404 }
            );
        }

        // Check if user can manage this specific employee
        if (!canManageEmployee(user, employee)) {
            return NextResponse.json(
                { error: "You don't have permission to delete this employee" },
                { status: 403 }
            );
        }

        // Delete the employee
        await prisma.user.delete({
            where: { id },
        });

        return NextResponse.json(
            { message: "Employee deleted successfully" }
        );
    } catch (error) {
        console.error("Error deleting employee:", error);
        return NextResponse.json(
            { error: "Failed to delete employee" },
            { status: 500 }
        );
    }
} 