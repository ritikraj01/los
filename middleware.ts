import { NextRequest, NextResponse } from "next/server";
import { UserType } from "@/app/types";

// Define route access patterns for each role
const roleAccess: Record<UserType, string[]> = {
  [UserType.ADMIN]: [
    "/dashboard",
    "/form",
    "/form/gold",
    "/form/home",
    "/form/lap",
    "/form/pl",
    "/form/bl",
    "/applications",
    "/employees",
    "/customers",
    "/profile"
  ],
  [UserType.SALES_MAKER]: [
    "/dashboard",
    "/form",
    "/form/gold",
    "/form/home",
    "/form/lap",
    "/form/pl",
    "/form/bl",
    "/applications",
    "/profile"
  ],
  [UserType.SALES_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.SALES_L1_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.SALES_L2_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.SALES_L3_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.SALES_L4_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.SALES_L5_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.CREDIT_MAKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.CREDIT_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.CREDIT_L1_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.CREDIT_L2_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.CREDIT_L3_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.CREDIT_L4_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.CREDIT_L5_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.OPS_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.OPS_L1_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.OPS_L2_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.OPS_L3_CHECKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.COLLECTION_OFFICER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.AREA_COLLECTION_MANAGER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.NATIONAL_COLLECTION_HEAD]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.OVERALL_COLLECTION_HEAD]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.OPS_MAKER]: [
    "/dashboard",
    "/applications",
    "/profile"
  ],
  [UserType.SUPER_ADMIN]: [
    "/dashboard",
    "/employees",
    "/profile"
  ]

};

// Helper function to check if a path matches any of the allowed patterns
function isPathAllowed(path: string, allowedPatterns: string[]) {
  return allowedPatterns.some(pattern =>
    path === pattern || // Exact match
    (pattern.endsWith('/') && path.startsWith(pattern)) || // Directory match
    path.startsWith(`${pattern}/`) // Subdirectory match
  );
}

export function middleware(request: NextRequest) {
  console.log("🔍 Middleware running for:", request.nextUrl.pathname);

  // Skip authentication check for signin page and API routes
  if (
    request.nextUrl.pathname.startsWith("/signin") ||
    request.nextUrl.pathname.startsWith("/api") ||
    request.nextUrl.pathname.startsWith("/_next") ||
    request.nextUrl.pathname === "/favicon.ico"
  ) {
    console.log("✅ Skipping auth check");
    return NextResponse.next();
  }

  // Get auth cookie
  const authCookie = request.cookies.get("auth-storage");
  console.log("🍪 Auth cookie:", authCookie?.value ? "exists" : "missing");

  // If no auth cookie, check if this is a fresh login attempt
  if (!authCookie || !authCookie.value) {
    console.log("❌ No auth cookie, redirecting to signin");

    // Add a small delay for fresh login attempts by checking referer
    const referer = request.headers.get("referer");
    if (referer?.includes("/signin")) {
      console.log("🔄 Fresh login attempt, allowing temporary access");
      // For fresh logins, allow the request but add a header
      const response = NextResponse.next();
      response.headers.set("x-auth-check", "pending");
      return response;
    }

    return NextResponse.redirect(new URL("/signin", request.url));
  }

  try {
    const authState = JSON.parse(authCookie.value);
    console.log("🔐 Parsed auth state:", authState);

    // Try both state structures
    const user = authState?.user || authState?.state?.user;
    const isAuthenticated = authState?.isAuthenticated || authState?.state?.isAuthenticated;

    console.log("🔐 Auth check:", { user, isAuthenticated });

    if (!isAuthenticated || !user) {
      console.log("❌ Not authenticated, redirecting to signin");
      return NextResponse.redirect(new URL("/signin", request.url));
    }

    // userType is now an array
    const userRoles: UserType[] = Array.isArray(user.userType) ? user.userType : [user.userType];
    console.log("👤 User roles:", userRoles);

    // Admin users have access to all paths (but not SUPER_ADMIN)
    if (userRoles.includes(UserType.ADMIN) && !userRoles.includes(UserType.SUPER_ADMIN)) {
      console.log("👑 Admin user - full access granted");
      return NextResponse.next();
    }

    const currentPath = request.nextUrl.pathname;
    // Collect all allowed paths for all user roles
    const allowedPaths = userRoles.flatMap(role => roleAccess[role] || []);
    const uniqueAllowedPaths = Array.from(new Set(allowedPaths));

    console.log("🛣️ Path check:", {
      currentPath,
      allowedPaths: uniqueAllowedPaths,
      hasAccess: isPathAllowed(currentPath, uniqueAllowedPaths)
    });

    if (!isPathAllowed(currentPath, uniqueAllowedPaths)) {
      console.log("❌ Access denied for roles:", userRoles);
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

  } catch (error) {
    console.error("💥 Error parsing auth cookie:", error);
    console.error("💥 Cookie value:", authCookie.value);
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  console.log("✅ Auth check passed, proceeding");
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next (Next.js internals)
     * - public (static files)
     * - favicon.ico (browser handled)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};