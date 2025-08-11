"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/app/lib/auth";
import { useDataStore } from "@/app/lib/data";
import { MainLayout } from "@/app/components/layout/main-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { AppStatus, UserType, Application } from "@/app/types";
import {
  Activity,
  Loader2,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  TrendingUp,
  Users,
  Building2,
  DollarSign,
  MapPin
} from "lucide-react";

interface StatusCounts {
  DRAFT: number;
  FORM_SUBMITTED: number;
  SALES_APPROVED: number;
  REJECTED: number;
  CREDIT_APPROVED: number;
  DEVIATION_L1_CREDIT: number;
  DEVIATION_L2_CREDIT: number;
  DEVIATION_L3_CREDIT: number;
  DEVIATION_L4_CREDIT: number;
  DEVIATION_L5_CREDIT: number;
  CREDIT_FILLED: number;
  OPS_APPROVED: number;
}

interface LoanTypeCounts {
  [key: string]: number;
}

export default function DashboardPage(): JSX.Element {
  const { user } = useAuth();
  const { getApplicationsByPincode } = useDataStore();

  const [statusCounts, setStatusCounts] = useState<StatusCounts>({
    DRAFT: 0,
    FORM_SUBMITTED: 0,
    SALES_APPROVED: 0,
    REJECTED: 0,
    CREDIT_APPROVED: 0,
    DEVIATION_L1_CREDIT: 0,
    DEVIATION_L2_CREDIT: 0,
    DEVIATION_L3_CREDIT: 0,
    DEVIATION_L4_CREDIT: 0,
    DEVIATION_L5_CREDIT: 0,
    CREDIT_FILLED: 0,
    OPS_APPROVED: 0
  });
  const [loanTypeCounts, setLoanTypeCounts] = useState<LoanTypeCounts>({});
  const [totalApplications, setTotalApplications] = useState(0);
  const [loading, setLoading] = useState(true);

  // Function to get applications by multiple pincodes
  const getApplicationsByPincodes = async (pincodes: string[]): Promise<Application[]> => {
    const allApplications: Application[] = [];

    for (const pincode of pincodes) {
      try {
        const applications = await getApplicationsByPincode(pincode);
        allApplications.push(...applications);
      } catch (error) {
        console.error(`Error fetching applications for pincode ${pincode}:`, error);
      }
    }

    return allApplications;
  };

  // Fetch applications and calculate statistics
  const fetchDashboardData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      let applications: Application[] = [];

      // Load applications based on user's assigned pincodes
      if (user.pincodes && user.pincodes.length > 0) {
        applications = await getApplicationsByPincodes(user.pincodes);
      }

      // Calculate status counts
      const statusCountsData: StatusCounts = {
        DRAFT: 0,
        FORM_SUBMITTED: 0,
        SALES_APPROVED: 0,
        REJECTED: 0,
        CREDIT_APPROVED: 0,
        DEVIATION_L1_CREDIT: 0,
        DEVIATION_L2_CREDIT: 0,
        DEVIATION_L3_CREDIT: 0,
        DEVIATION_L4_CREDIT: 0,
        DEVIATION_L5_CREDIT: 0,
        CREDIT_FILLED: 0,
        OPS_APPROVED: 0
      };

      // Calculate loan type counts
      const loanTypeCountsData: LoanTypeCounts = {};

      applications.forEach(app => {
        // Status counts
        if (app.status in statusCountsData) {
          statusCountsData[app.status as keyof StatusCounts]++;
        }

        // Loan type counts
        const loanType = app.loanType;
        loanTypeCountsData[loanType] = (loanTypeCountsData[loanType] || 0) + 1;
      });

      setStatusCounts(statusCountsData);
      setLoanTypeCounts(loanTypeCountsData);
      setTotalApplications(applications.length);

    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, [user, getApplicationsByPincode]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const getLoanTypeDisplayName = (loanType: string) => {
    const loanTypeMap: Record<string, string> = {
      GOLD_LOAN: 'Gold Loan',
      HOME_LOAN: 'Home Loan',
      BUSINESS_LOAN: 'Business Loan',
      PERSONAL_LOAN: 'Personal Loan',
      LOAN_AGAINST_SECURITIES: 'Loan Against Securities',
      LOAN_AGAINST_PROPERTY: 'Loan Against Property',
      AUTO_LOAN: 'Auto Loan',
      ADVANCE_SALARY: 'Advance Salary',
      INVOICE: 'Invoice',
      GROUP_LOAN: 'Group Loan',
      OTHER: 'Other'
    };
    return loanTypeMap[loanType] || loanType;
  };

  const getStatusDisplayName = (status: string) => {
    const statusMap: Record<string, string> = {
      DRAFT: 'Draft',
      FORM_SUBMITTED: 'Form Submitted',
      SALES_APPROVED: 'Sales Approved',
      REJECTED: 'Rejected',
      CREDIT_APPROVED: 'Credit Approved',
      DEVIATION_L1_CREDIT: 'Deviation L1',
      DEVIATION_L2_CREDIT: 'Deviation L2',
      DEVIATION_L3_CREDIT: 'Deviation L3',
      DEVIATION_L4_CREDIT: 'Deviation L4',
      DEVIATION_L5_CREDIT: 'Deviation L5',
      CREDIT_FILLED: 'Credit Filled',
      OPS_APPROVED: 'Ops Approved'
    };
    return statusMap[status] || status;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return <FileText className="h-4 w-4 text-blue-500" />;
      case 'FORM_SUBMITTED':
        return <Clock className="h-4 w-4 text-orange-500" />;
      case 'SALES_APPROVED':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'REJECTED':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'CREDIT_APPROVED':
        return <TrendingUp className="h-4 w-4 text-emerald-500" />;
      case 'DEVIATION_L1':
      case 'DEVIATION_L2_CREDIT':
      case 'DEVIATION_L3_CREDIT':
      case 'DEVIATION_L4_CREDIT':
      case 'DEVIATION_L5_CREDIT':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'CREDIT_FILLED':
        return <CheckCircle className="h-4 w-4 text-emerald-600" />;
      case 'OPS_APPROVED':
        return <CheckCircle className="h-4 w-4 text-purple-500" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return 'text-blue-600';
      case 'FORM_SUBMITTED':
        return 'text-orange-600';
      case 'SALES_APPROVED':
        return 'text-green-600';
      case 'REJECTED':
        return 'text-red-600';
      case 'CREDIT_APPROVED':
        return 'text-emerald-600';
      case 'DEVIATION_L1_CREDIT':
      case 'DEVIATION_L2_CREDIT':
      case 'DEVIATION_L3_CREDIT':
      case 'DEVIATION_L4_CREDIT':
      case 'DEVIATION_L5_CREDIT':
        return 'text-yellow-600';
      case 'CREDIT_FILLED':
        return 'text-emerald-700';
      case 'OPS_APPROVED':
        return 'text-purple-600';
      default:
        return 'text-muted-foreground';
    }
  };

  if (!user) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Please log in to view dashboard.</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user.username}. Here's an overview of applications in your assigned areas.
        </p>
      </div>

      {/* Total Applications */}
      <div className="mb-6">
        <Card>
          <CardHeader className="flex justify-between items-center pb-2">
            <CardTitle className="text-lg font-medium">Total Applications</CardTitle>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4 text-muted-foreground" />}
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{totalApplications}</div>
            <p className="text-sm text-muted-foreground">All applications in your assigned areas</p>
          </CardContent>
        </Card>
      </div>

      {/* Application Status Analytics */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Application Status Analytics</h2>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Object.entries(statusCounts).map(([status, count]) => (
            <Card key={status}>
              <CardHeader className="flex justify-between items-center pb-2">
                <CardTitle className="text-sm font-medium">{getStatusDisplayName(status)}</CardTitle>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : getStatusIcon(status)}
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-semibold ${getStatusColor(status)}`}>{count}</div>
                <p className="text-sm text-muted-foreground">applications</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Loan Type Distribution */}
      {Object.keys(loanTypeCounts).length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Loan Type Distribution</h2>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Object.entries(loanTypeCounts).map(([loanType, count]) => (
              <Card key={loanType}>
                <CardHeader className="flex justify-between items-center pb-2">
                  <CardTitle className="text-sm font-medium">{getLoanTypeDisplayName(loanType)}</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-semibold">{count}</div>
                  <p className="text-sm text-muted-foreground">applications</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* User Info Card */}
      {!(Array.isArray(user.userType) ? user.userType.includes(UserType.ADMIN) : user.userType === UserType.ADMIN) && <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>User Information</CardTitle>
            <CardDescription>Your current role and assigned areas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div>
                <h3 className="font-medium">Role</h3>
                <p className="text-sm text-muted-foreground">
                  {Array.isArray(user.userType)
                    ? user.userType.map(type => String(type).toUpperCase()).join(", ")
                    : user?.userType ? String(user.userType).toUpperCase() : ""}
                </p>
              </div>
              {user.pincodes && user.pincodes.length > 0 && (
                <div>
                  <h3 className="font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Assigned Pincodes
                  </h3>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {user.pincodes.map((pincode, index) => (
                      <span
                        key={index}
                        className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-md"
                      >
                        {pincode}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>}
    </MainLayout>
  );
}