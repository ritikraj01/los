"use client";

import { useState, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/app/lib/auth";
import { useDataStore } from "@/app/lib/data";
import { MainLayout } from "@/app/components/layout/main-layout";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow
} from "@/app/components/ui/table";
import { Badge } from "@/app/components/ui/badge";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Search, ChevronDown, ChevronLeft, ChevronRight, Calendar as CalendarIcon, X, RotateCcw, Eye, Edit, PhoneCall, File } from "lucide-react";
import { UserType, AppStatus, Application, LoanType } from "@/app/types";
import ApplicationForm from "@/app/components/application/application-form";
import { useApplication } from '@/app/lib/application-context';
import Link from "next/link";
import { clearKycData } from "@/app/lib/kyc-utils";
import CreditActionDialog from "@/app/components/application/credit-action-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/app/components/ui/tooltip";

// New imports for Date Picker
import { Popover, PopoverContent, PopoverTrigger } from "@/app/components/ui/popover";
import { Calendar } from "@/app/components/ui/calendar";
import { cn } from "@/app/lib/utils";
import { format, isSameDay, startOfDay, endOfDay } from "date-fns";
import CreditForm from "@/app/components/application/credit-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";


// Move getAllowedActions to the top level, outside of any function, and ensure it is only declared once.
const getAllowedActions = (userTypes: UserType[] | UserType) => {
  const types = Array.isArray(userTypes) ? userTypes : [userTypes];
  const actions = types.flatMap(userType => {
    switch (userType) {
      case UserType.SALES_CHECKER:
        return [
          AppStatus.SALES_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L1_SALES,
          AppStatus.DEVIATION_L2_SALES,
          AppStatus.DEVIATION_L3_SALES,
          AppStatus.DEVIATION_L4_SALES,
          AppStatus.DEVIATION_L5_SALES,
        ];
      case UserType.SALES_L1_CHECKER:
        return [
          AppStatus.SALES_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L2_SALES,
          AppStatus.DEVIATION_L3_SALES,
          AppStatus.DEVIATION_L4_SALES,
          AppStatus.DEVIATION_L5_SALES,
        ];
      case UserType.SALES_L2_CHECKER:
        return [
          AppStatus.SALES_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L3_SALES,
          AppStatus.DEVIATION_L4_SALES,
          AppStatus.DEVIATION_L5_SALES,
        ];
      case UserType.SALES_L3_CHECKER:
        return [
          AppStatus.SALES_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L4_SALES,
          AppStatus.DEVIATION_L5_SALES,
        ];
      case UserType.SALES_L4_CHECKER:
        return [
          AppStatus.SALES_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L5_SALES,
        ];
      case UserType.SALES_L5_CHECKER:
        return [
          AppStatus.SALES_APPROVED,
          AppStatus.REJECTED,
        ];
      case UserType.CREDIT_CHECKER:
        return [
          AppStatus.CREDIT_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L1_CREDIT,
          AppStatus.DEVIATION_L2_CREDIT,
          AppStatus.DEVIATION_L3_CREDIT,
          AppStatus.DEVIATION_L4_CREDIT,
          AppStatus.DEVIATION_L5_CREDIT,
        ];
      case UserType.CREDIT_L1_CHECKER:
        return [
          AppStatus.CREDIT_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L2_CREDIT,
          AppStatus.DEVIATION_L3_CREDIT,
          AppStatus.DEVIATION_L4_CREDIT,
          AppStatus.DEVIATION_L5_CREDIT,
        ];
      case UserType.CREDIT_L2_CHECKER:
        return [
          AppStatus.CREDIT_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L3_CREDIT,
          AppStatus.DEVIATION_L4_CREDIT,
          AppStatus.DEVIATION_L5_CREDIT,
        ];
      case UserType.CREDIT_L3_CHECKER:
        return [
          AppStatus.CREDIT_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L4_CREDIT,
          AppStatus.DEVIATION_L5_CREDIT,
        ];
      case UserType.CREDIT_L4_CHECKER:
        return [
          AppStatus.CREDIT_APPROVED,
          AppStatus.REJECTED,
          AppStatus.DEVIATION_L5_CREDIT,
        ];
      case UserType.CREDIT_L5_CHECKER:
        return [
          AppStatus.CREDIT_APPROVED,
          AppStatus.REJECTED,
        ];
      case UserType.ADMIN:
        return Object.values(AppStatus);
      default:
        return [];
    }
  });
  // Remove duplicates
  return Array.from(new Set(actions));
};

export default function ApplicationsPage() {
  const { user } = useAuth();
  const {
    getApplicationsByPincode,
    performAdminCreditAction
  } = useDataStore();
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editApplication, setEditApplication] = useState<Application | null>(null);
  const [showCreditActionDialog, setShowCreditActionDialog] = useState(false);
  const [selectedApplicationId, setSelectedApplicationId] = useState("");
  const [showFollowUpDialog, setShowFollowUpDialog] = useState(false);
  const [followUpComment, setFollowUpComment] = useState("");
  const [followUpDate, setFollowUpDate] = useState<Date | undefined>(undefined);
  const [isFollowUpDateOpen, setIsFollowUpDateOpen] = useState(false);
  const { setApplicationData } = useApplication();
  const pathname = usePathname();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showCreditFormDialog, setShowCreditFormDialog] = useState(false);

  // --- Filter and Search States ---
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [loanTypeFilter, setLoanTypeFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState<Date | undefined>(undefined);
  const [toDate, setToDate] = useState<Date | undefined>(undefined);
  const [isFromOpen, setIsFromOpen] = useState(false);
  const [isToOpen, setIsToOpen] = useState(false);
  // New state for Credit Status filter
  const [creditStatusFilter, setCreditStatusFilter] = useState<string>('All');

  // --- Pagination States ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Effect to clear KYC data on route change
  useEffect(() => {
    return () => {
      if (pathname !== '/applications') {
        console.log("Leaving applications route, clearing form data.");
        setApplicationData(null);
        clearKycData();
      }
    };
  }, [pathname, setApplicationData]);

  // Function to fetch applications based on user type
  const fetchApplications = async () => {
    if (!user) return [];
    setIsRefreshing(true);
    let allApps: Application[] = [];
    const userTypes = Array.isArray(user.userType) ? user.userType : [user.userType];
    const pincodes = Array.isArray(user.pincodes) ? user.pincodes : [];

    try {
      // Process each user type and collect applications
      const applicationPromises: Promise<Application[]>[] = [];

      // Check each user type and add corresponding fetch promises
      if (userTypes.includes(UserType.ADMIN)) {
        // Fetch all applications for admin, ignoring pincodes
        const allAppsPromise = fetch('/api/applications')
          .then(res => res.json());
        applicationPromises.push(allAppsPromise);
      }

      if (userTypes.includes(UserType.SALES_MAKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DRAFT
        const salesMakerPromises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DRAFT}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(salesMakerPromises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.SALES_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status FORM_SUBMITTED
        const salesCheckerPromises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.FORM_SUBMITTED}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(salesCheckerPromises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.SALES_L1_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L1_SALES
        const salesL1Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L1_SALES}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(salesL1Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.SALES_L2_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L2_SALES
        const salesL2Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L2_SALES}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(salesL2Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.SALES_L3_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L3_SALES
        const salesL3Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L3_SALES}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(salesL3Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.SALES_L4_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L4_SALES
        const salesL4Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L4_SALES}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(salesL4Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.SALES_L5_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L5_SALES
        console.log("Fetching applications for Sales L5 Checker");
        const salesL5Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L5_SALES}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(salesL5Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.CREDIT_MAKER)) {
        // Fetch applications with pincodes matching user's pincodes and status SALES_APPROVED
        const creditMakerPromises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.SALES_APPROVED}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(creditMakerPromises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.CREDIT_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status CREDIT_FILLED
        const creditCheckerPromises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.CREDIT_FILLED}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(creditCheckerPromises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.CREDIT_L1_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L1_CREDIT
        const creditL1Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L1_CREDIT}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(creditL1Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.CREDIT_L2_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L2_CREDIT
        const creditL2Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L2_CREDIT}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(creditL2Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.CREDIT_L3_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L3_CREDIT
        const creditL3Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L3_CREDIT}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(creditL3Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.CREDIT_L4_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L4_CREDIT
        const creditL4Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L4_CREDIT}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(creditL4Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.CREDIT_L5_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L5_CREDIT
        const creditL5Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L5_CREDIT}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(creditL5Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.OPS_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status CREDIT_APPROVED
        const opsCheckerPromises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.CREDIT_APPROVED}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(opsCheckerPromises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.OPS_L1_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L1_OPS
        const opsL1Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L1_OPS}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(opsL1Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.OPS_L2_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L2_OPS
        const opsL2Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L2_OPS}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(opsL2Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.OPS_L3_CHECKER)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L3_OPS
        const opsL3Promises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L3_OPS}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(opsL3Promises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.COLLECTION_OFFICER)) {
        // Fetch applications with pincodes matching user's pincodes and status OPS_APPROVED
        const collectionOfficerPromises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.OPS_APPROVED}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(collectionOfficerPromises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.AREA_COLLECTION_MANAGER)) {
        // Fetch applications with pincodes matching user's pincodes and status COLLECTION_FILLED
        const areaCollectionPromises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.COLLECTION_FILLED}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(areaCollectionPromises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.NATIONAL_COLLECTION_HEAD)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L1_COLLECTION
        const nationalCollectionPromises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L1_COLLECTION}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(nationalCollectionPromises).then(results => results.flat()));
      }

      if (userTypes.includes(UserType.OVERALL_COLLECTION_HEAD)) {
        // Fetch applications with pincodes matching user's pincodes and status DEVIATION_L2_COLLECTION
        console.log("Fetching applications for Overall Collection Head");
        const overallCollectionPromises = pincodes.map(pincode =>
          fetch(`/api/applications?pincode=${pincode}&status=${AppStatus.DEVIATION_L2_COLLECTION}`).then(res => res.json())
        );
        applicationPromises.push(Promise.all(overallCollectionPromises).then(results => results.flat()));
      }

      // Execute all promises in parallel and flatten results
      if (applicationPromises.length > 0) {
        const results = await Promise.all(applicationPromises);
        allApps = results.flat();

        // Deduplicate by application id
        const seen = new Set();
        allApps = allApps.filter(app => {
          if (seen.has(app.id)) return false;
          seen.add(app.id);
          return true;
        });
      }

    } catch (error) {
      console.error("Failed to fetch applications:", error);
      // Optionally show a toast notification for error
    } finally {
      setIsRefreshing(false);
    }
    return allApps;
  };

  // Initial data fetch on component mount or user change
  useEffect(() => {
    handleRefreshData();
  }, [user]);

  // --- Memoized Filtering ---
  const allLoanTypes = useMemo(() =>
    Array.from(new Set(applications.map(app => app.loanType)))
      .filter(Boolean)
      .sort(),
    [applications]
  );

  const filteredApplications = useMemo(() => {
    let filtered = applications;

    // Filter by Status
    if (statusFilter !== 'All') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }

    // Filter by Loan Type
    if (loanTypeFilter !== 'All') {
      filtered = filtered.filter(app => app.loanType === loanTypeFilter);
    }

    // Filter by Credit Status (New)
    if (creditStatusFilter !== 'All') {
      filtered = filtered.filter(app => app.status === creditStatusFilter);
    }

    // Filter by Search Term
    if (searchTerm.trim()) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(app =>
        app.leadId.toLowerCase().includes(lowerCaseSearchTerm) ||
        app.appId?.toLowerCase().includes(lowerCaseSearchTerm) ||
        app.tempAppId?.toLowerCase().includes(lowerCaseSearchTerm) ||
        app.customer?.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        app.customer?.phone.toLowerCase().includes(lowerCaseSearchTerm) ||
        app.customer?.custId.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    // Filter by Date Range (assuming app.createdAt timestamp exists)
    if (fromDate) {
      filtered = filtered.filter(app => {
        const appCreatedAt = new Date(app.createdAt);
        if (toDate) {
          // Range filter: from date to to date
          return appCreatedAt >= startOfDay(fromDate) && appCreatedAt <= endOfDay(toDate);
        } else {
          // Single day filter: only the from date
          return isSameDay(appCreatedAt, fromDate);
        }
      });
    }

    // Reset page to 1 when filters change
    setCurrentPage(1);
    return filtered;
  }, [applications, statusFilter, loanTypeFilter, creditStatusFilter, searchTerm, fromDate, toDate]);

  // --- Pagination Calculations ---
  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedApplications = filteredApplications.slice(startIndex, endIndex);

  // Generate page numbers for pagination control
  const getVisiblePages = () => {
    const delta = 2; // Number of pages to show on each side of current page
    const range = [];
    const rangeWithDots = [];

    // Always include page 1
    rangeWithDots.push(1);

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    // Add '...' if there's a gap between 1 and the start of the range
    if (currentPage - delta > 2) {
      rangeWithDots.push('...');
    }

    rangeWithDots.push(...range);

    // Add '...' if there's a gap between the end of the range and totalPages
    if (currentPage + delta < totalPages - 1 && totalPages > 1) {
      rangeWithDots.push('...');
    }

    // Always include the last page if totalPages > 1 and it's not already included
    if (totalPages > 1 && !rangeWithDots.includes(totalPages)) {
      rangeWithDots.push(totalPages);
    }

    // Ensure no duplicate '...' or numbers
    const uniqueRangeWithDots = [];
    const seen = new Set();
    for (const item of rangeWithDots) {
      if (typeof item === 'number' && seen.has(item)) continue;
      if (item === '...' && uniqueRangeWithDots[uniqueRangeWithDots.length - 1] === '...') continue;
      uniqueRangeWithDots.push(item);
      if (typeof item === 'number') seen.add(item);
    }
    return uniqueRangeWithDots;
  };

  const handlePageChange = (page: number | string) => {
    if (typeof page === 'number' && page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleFromDateSelect = (date: Date | undefined) => {
    setFromDate(date);
    // Reset to date if it's before the new from date
    if (date && toDate && toDate < date) {
      setToDate(undefined);
    }
    setIsFromOpen(false);
  };

  const handleToDateSelect = (date: Date | undefined) => {
    setToDate(date);
    setIsToOpen(false);
  };

  const clearDateFilter = () => {
    setFromDate(undefined);
    setToDate(undefined);
  };

  const getStatusColor = (status: AppStatus) => {
    switch (status) {
      case AppStatus.DRAFT:
        return "bg-gray-100 text-gray-800 border-gray-200";
      case AppStatus.FORM_SUBMITTED:
        return "bg-blue-100 text-blue-800 border-blue-200";
      case AppStatus.SALES_APPROVED:
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case AppStatus.REJECTED:
        return "bg-red-100 text-red-800 border-red-200";
      case AppStatus.DEVIATION_L1_SALES:
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case AppStatus.DEVIATION_L4_SALES:
        return "bg-pink-100 text-pink-800 border-pink-200";
      case AppStatus.DEVIATION_L5_SALES:
        return "bg-purple-100 text-purple-800 border-purple-200";
      case AppStatus.DEVIATION_L1_CREDIT:
        return "bg-indigo-100 text-indigo-800 border-indigo-200";
      case AppStatus.DEVIATION_L2_CREDIT:
        return "bg-green-100 text-green-800 border-green-200";
      case AppStatus.DEVIATION_L3_CREDIT:
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case AppStatus.DEVIATION_L4_CREDIT:
        return "bg-pink-100 text-pink-800 border-pink-200";
      case AppStatus.DEVIATION_L5_CREDIT:
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatStatus = (status: AppStatus) => {
    return status.replace(/_/g, " ");
  };

  const getLoanTypeDisplayName = (loanType: string) => {
    const loanTypeMap: Record<string, string> = {
      [LoanType.GOLD_LOAN]: 'Gold Loan',
      [LoanType.HOME_LOAN]: 'Home Loan',
      [LoanType.BUSINESS_LOAN]: 'Business Loan',
      [LoanType.PERSONAL_LOAN]: 'Personal Loan',
      [LoanType.LOAN_AGAINST_SECURITIES]: 'Loan Against Securities',
      [LoanType.LOAN_AGAINST_PROPERTY]: 'Loan Against Property'
    };
    return loanTypeMap[loanType] || loanType;
  };


  const getLatestRemark = (application: Application): string => {
    // If application has followUp set to true, show follow-up information
    if (application.followUp) {
      // Find the latest follow-up activity
      const sortedActivities = [...(application.activities || [])].sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime());
      const followUpActivity = sortedActivities.find(activity =>
        activity.comment && activity.comment.includes('Follow-up scheduled for')
      );

      if (followUpActivity) {
        return followUpActivity.comment || "Follow-up scheduled";
      }
      return "Follow-up scheduled";
    }

    // Otherwise show the latest activity comment
    const sortedActivities = [...(application.activities || [])].sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime());
    if (!sortedActivities || sortedActivities.length === 0) {
      return "No remarks";
    }
    return sortedActivities[0].comment || "No remarks";
  };

  // Update isCreditTeam, isAdmin, isSalesTeam, shouldShowCreditColumns to accept arrays
  const isCreditTeam = (userTypes: UserType[] | UserType): boolean => {
    const types = Array.isArray(userTypes) ? userTypes : [userTypes];
    return types.some(type => [
      UserType.CREDIT_L1_CHECKER,
      UserType.CREDIT_L2_CHECKER,
      UserType.CREDIT_L3_CHECKER,
      UserType.CREDIT_L4_CHECKER,
      UserType.CREDIT_L5_CHECKER,
      UserType.CREDIT_CHECKER,
      UserType.CREDIT_MAKER
    ].includes(type));
  };
  const isAdmin = (userTypes: UserType[] | UserType): boolean => {
    const types = Array.isArray(userTypes) ? userTypes : [userTypes];
    return types.includes(UserType.ADMIN);
  };
  const isSalesTeam = (userTypes: UserType[] | UserType): boolean => {
    const types = Array.isArray(userTypes) ? userTypes : [userTypes];
    return types.some(type => type === UserType.SALES_MAKER || type === UserType.SALES_CHECKER);
  };
  const shouldShowCreditColumns = (userTypes: UserType[] | UserType): boolean => {
    return isCreditTeam(userTypes) || isAdmin(userTypes);
  };

  // Update handleCreditAction to support userType as array
  const handleCreditAction = async (applicationId: string, actionType: string, userId: string, comment: string): Promise<void> => {
    try {
      const userTypes = (Array.isArray(user?.userType) ? user.userType : [user?.userType]).filter((t): t is UserType => t !== undefined);

      // Check if user is admin - admin can use admin endpoint for all actions
      if (userTypes.includes(UserType.ADMIN)) {
        await performAdminCreditAction(applicationId, actionType as AppStatus, userId, comment);
      } else {
        // For non-admin users, use the main application endpoint for status updates
        // This includes all credit team members and sales team members
        await fetch(`/api/applications/${applicationId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            actionType,
            userId,
            comment
          }),
        });
      }

      await handleRefreshData(); // Refresh data after action
    } catch (error) {
      console.error('Error performing credit action:', error);
      throw error;
    }
  };

  const openCreditActionDialog = (applicationId: string) => {
    setSelectedApplicationId(applicationId);
    setShowCreditActionDialog(true);
  };

  const openFollowUpDialog = (applicationId: string) => {
    setSelectedApplicationId(applicationId);
    setFollowUpComment("");
    setFollowUpDate(undefined);
    setShowFollowUpDialog(true);
  };

  const handleFollowUp = async () => {
    if (!followUpComment.trim() || !followUpDate || !user) return;

    try {
      const timestamp = new Date().toISOString();
      const followUpText = `Follow-up scheduled for ${format(followUpDate, "LLL dd, y")} by ${user.username} at ${formatDateTime(timestamp)}: ${followUpComment}`;

      // Set followUp field to true and create activity log
      const response = await fetch(`/api/applications/${selectedApplicationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: "followUp",
          followUp: true,
          followUpDate: followUpDate.toISOString(),
          comment: followUpText,
          userId: user.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add follow-up');
      }

      setShowFollowUpDialog(false);
      setFollowUpComment("");
      setFollowUpDate(undefined);
      await handleRefreshData();
    } catch (error) {
      console.error('Error adding follow-up:', error);
    }
  };

  const handleRefreshData = async () => {
    // Reset all filters to default state
    setStatusFilter('All');
    setLoanTypeFilter('All');
    setCreditStatusFilter('All');
    setSearchTerm("");
    setFromDate(undefined);
    setToDate(undefined);
    setCurrentPage(1);

    const apps = await fetchApplications();
    setApplications(apps);
    // Filters and pagination will automatically re-apply due to useMemo
  };

  const handleSuccess = () => {
    setShowForm(false);
    setEditApplication(null);
    handleRefreshData();
  };

  const handleEdit = (application: Application) => {
    const name = application.customer.name.split(" ");
    const middleName = name.length > 2 ? name[1] : "";
    const lastName = name.length > 1 ? (name.length > 2 ? name[2] : name[1]) : "";


    sessionStorage.setItem('kycData', JSON.stringify({
      firstName: name[0],
      middleName: middleName,
      lastName: lastName,
      phone: application.customer.phone,
      pincode: application.customer.pincode,
      aadharNumber: application.customer.aadharNumber,
      panNumber: application.customer.panNumber,
      customerId: application.customer.custId,
      tempAppId: application.tempAppId,
      applicationId: application.id
    }));

    setApplicationData({
      id: application.id,
      tempAppId: application.tempAppId || '',
      customerId: application.customerId,
      loanType: application.loanType as LoanType,
      leadId: application.leadId,
      lastApplicationId: application.id,
    });

    // Redirect to respective loan form
    switch (application.loanType) {
      case LoanType.GOLD_LOAN: router.push('/form/gold'); break;
      case LoanType.HOME_LOAN: router.push('/form/home'); break;
      case LoanType.LOAN_AGAINST_SECURITIES: router.push('/form/las'); break;
      case LoanType.LOAN_AGAINST_PROPERTY: router.push('/form/lap'); break;
      case LoanType.PERSONAL_LOAN: router.push('/form/pl'); break;
      case LoanType.BUSINESS_LOAN: router.push('/form/bl'); break;
      default: console.warn("Unknown loan type for edit:", application.loanType);
    }
  };

  // Helper for formatting date-time
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  // Helper to calculate colSpan dynamically based on visible columns
  const getColSpan = () => {
    let count = 0;
    // Lead ID
    if (!isCreditTeam(user?.userType || UserType.ADMIN)) count++;
    // Customer, Phone, App ID, Loan Type, Created On, View
    count += 6;
    // KYC Verified
    if (!isCreditTeam(user?.userType || UserType.ADMIN)) count++;
    // Sales Status / Status
    count++;
    // Credit Status, Remark
    if (shouldShowCreditColumns(user?.userType || UserType.ADMIN)) count += 2;
    // Actions (hidden for SALES_MAKER)
    if (!(Array.isArray(user?.userType) ? user.userType.includes(UserType.SALES_MAKER) : user?.userType === UserType.SALES_MAKER)) count++;
    return count;
  };

  const getRowStyling = (application: Application): string => {
    if (application.followUp) {
      return "bg-yellow-50 border-l-4 border-l-yellow-400 hover:bg-yellow-100";
    }
    return "hover:bg-muted/50";
  };

  return (
    <MainLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Applications</h1>
          {/* <p className="text-muted-foreground mt-1">
            {user?.userType === UserType.SALES_MAKER || user?.userType === UserType.SALES_CHECKER
              ? `Applications for pincodes: ${(user.pincodes || []).join(', ')}`
              : user?.userType === UserType.CREDIT_L1_CHECKER
                ? "Applications pending L1 credit check"
                : user?.userType === UserType.CREDIT_L2_CHECKER
                  ? "Applications pending L2 credit check"
                  : user?.userType === UserType.CREDIT_L3_CHECKER
                    ? "Applications pending L3 credit check"
                    : user?.userType === UserType.CREDIT_L4_CHECKER
                      ? "Applications pending L4 credit check"
                      : user?.userType === UserType.CREDIT_L5_CHECKER
                        ? "Applications pending L5 credit check"
                        : user?.userType === UserType.CREDIT_CHECKER
                          ? "Applications pending credit approval"
                          : user?.userType === UserType.CREDIT_MAKER
                            ? "Applications pending credit approval"
                            : "All applications"}
          </p> */}
        </div>
        {((Array.isArray(user?.userType) ? user.userType.includes(UserType.SALES_MAKER) : user?.userType === UserType.SALES_MAKER) ||
          (Array.isArray(user?.userType) ? user.userType.includes(UserType.ADMIN) : user?.userType === UserType.ADMIN)) && (
            <Button onClick={() => setShowForm(true)}>New Application</Button>
          )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Applications</CardTitle>
          {shouldShowCreditColumns(user?.userType || UserType.ADMIN) && (
            <CardDescription className="text-xs text-muted-foreground">
              Scroll horizontally to view all columns. Hover over remarks to see full text.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {/* --- Filter Controls --- */}
          <div className="flex flex-wrap gap-4 p-4 bg-muted rounded-md mb-6">
            <div className="flex items-center space-x-2">
              <Label htmlFor="statusFilter" className="text-sm font-medium whitespace-nowrap">Status:</Label>
              <select
                id="statusFilter"
                className="border rounded px-2 py-1 text-sm bg-background"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                {Object.values(AppStatus).map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <Label htmlFor="loanTypeFilter" className="text-sm font-medium whitespace-nowrap">Loan Type:</Label>
              <select
                id="loanTypeFilter"
                className="border rounded px-2 py-1 text-sm bg-background"
                value={loanTypeFilter}
                onChange={(e) => setLoanTypeFilter(e.target.value)}
              >
                <option value="All">All Types</option>
                {allLoanTypes.map((type) => (
                  <option key={type} value={type}>
                    {getLoanTypeDisplayName(type)}
                  </option>
                ))}
              </select>
            </div>


            {/* Date Range Picker with separate From and To */}
            <div className="flex items-center space-x-2">
              <Label className="text-sm font-medium whitespace-nowrap">Date:</Label>

              {/* From Date */}
              <Popover open={isFromOpen} onOpenChange={setIsFromOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "justify-start text-left font-normal h-9",
                      !fromDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {fromDate ? format(fromDate, "LLL dd, y") : "From date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={fromDate}
                    onSelect={handleFromDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              {/* To Date - only show if From date is selected */}
              {fromDate && (
                <>
                  <span className="text-sm">to</span>
                  <Popover open={isToOpen} onOpenChange={setIsToOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "justify-start text-left font-normal h-9",
                          !toDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {toDate ? format(toDate, "LLL dd, y") : "To date (optional)"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={toDate}
                        onSelect={handleToDateSelect}
                        disabled={(date) => fromDate ? date < fromDate : false}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </>
              )}

              {/* Clear button */}
              {(fromDate || toDate) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearDateFilter}
                  className="h-8 px-2 text-xs"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <div className="flex items-center space-x-2 flex-grow">
              <Label htmlFor="search" className="text-sm font-medium whitespace-nowrap">Search:</Label>
              <div className="relative flex-grow">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by ID, name, or phone..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Refresh button */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshData}
              disabled={isRefreshing}
              className="h-9"
            >
              <RotateCcw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
              <span className="ml-2">{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
            </Button>
          </div>

          {/* Results summary */}
          <div className="px-1 py-2 mb-4 bg-muted/50 border-y text-sm text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredApplications.length)} of {filteredApplications.length} applications
            {filteredApplications.length !== applications.length && ` (filtered from ${applications.length} total)`}
          </div>

          <div className="border rounded-md overflow-x-auto">
            <div className="min-w-full">
              <Table className="border-collapse">
                <TableHeader>
                  <TableRow>
                    {isSalesTeam(user?.userType || UserType.ADMIN) && (
                      <TableHead className="w-[120px] px-2 text-primary">Lead ID</TableHead>
                    )}
                    <TableHead className="w-[120px] px-2 text-primary">Customer</TableHead>
                    <TableHead className="w-[120px] px-2 text-primary">Phone</TableHead>
                    <TableHead className="w-[120px] px-2 text-primary">App ID</TableHead>
                    <TableHead className="w-[140px] px-2 text-primary">Loan Type</TableHead>
                    <TableHead className="w-[120px] px-2 text-primary">Created On</TableHead>
                    {!isCreditTeam(user?.userType || UserType.ADMIN) && (
                      <TableHead className="w-[120px] px-2 text-primary">KYC Verified</TableHead>
                    )}

                    <TableHead className="w-[100px] px-2 text-primary">Status</TableHead>

                    <TableHead className="!w-[80px]  px-2 text-primary">Remark</TableHead>

                    <TableHead className="w-[80px] px-2 text-primary">View</TableHead>
                    {/* Hide Actions column for SALES_MAKER */}

                    {(Array.isArray(user?.userType)
                      ? !user.userType.includes(UserType.ADMIN)
                      : user?.userType !== UserType.ADMIN) && (
                        <TableHead className="w-[120px] px-2 text-primary">Actions</TableHead>
                      )}

                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedApplications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={getColSpan()} className="text-center text-muted-foreground py-8">
                        No applications found matching your criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedApplications.map((app) => (
                      <TableRow key={app.id} className={getRowStyling(app)}>
                        {isSalesTeam(user?.userType || UserType.ADMIN) && (
                          <TableCell className="w-[120px] px-2 text-sm">
                            <div className="truncate font-medium">{app.leadId}</div>
                            {app.followUp && (
                              <div className="flex items-center mt-1">
                                <div className="w-2 h-2 bg-yellow-500 rounded-full mr-1"></div>
                                <span className="text-xs text-yellow-700">Follow-up</span>
                              </div>
                            )}
                          </TableCell>
                        )}
                        <TableCell className="w-[120px] px-2 text-sm">
                          <div className="truncate font-medium">{app.customer?.name || 'N/A'}</div>
                          <div className="truncate text-xs text-muted-foreground">{app.customer?.custId || ''}</div>
                        </TableCell>
                        <TableCell className="w-[120px] px-2 text-sm">
                          <div className="truncate">{app.customer?.phone || 'N/A'}</div>
                        </TableCell>
                        <TableCell className="w-[120px] px-2 text-sm">
                          <div className="truncate">{app.appId || app.tempAppId || 'N/A'}</div>
                        </TableCell>
                        <TableCell className="w-[140px] px-2 text-sm">
                          <div className="truncate">{getLoanTypeDisplayName(app.loanType)}</div>
                        </TableCell>
                        <TableCell className="w-[120px] px-2 text-sm">
                          <div className="truncate">{app.createdAt ? formatDateTime(app.createdAt.toString()) : 'N/A'}</div>
                        </TableCell>
                        {!isCreditTeam(user?.userType || UserType.ADMIN) && (
                          <TableCell className="w-[120px] px-2 text-sm">
                            {app.customer?.kycVerified ? (
                              <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                                Verified
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                                Pending
                              </Badge>
                            )}
                          </TableCell>
                        )}
                        <TableCell className={`${!isCreditTeam(user?.userType || UserType.ADMIN) ? "w-[120px]" : "w-[100px]"} px-2 text-sm`}>
                          <Badge variant="outline" className={getStatusColor(app.status)}>
                            <div className="truncate">{formatStatus(app.status)}</div>
                          </Badge>
                        </TableCell>

                        <TableCell className="!w-[40px] !min-w-[80px] !max-w-[80px] px-2 text-sm">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="truncate cursor-help">
                                  {getLatestRemark(app)}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-[300px] p-3">
                                <div className="text-sm">
                                  <div className="font-medium mb-1">Latest Remark:</div>
                                  <div className="whitespace-pre-wrap">{getLatestRemark(app)}</div>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell className="w-[80px] px-2 text-sm">
                          <Link
                            href={`/applications/${app.id}`}
                            className="text-blue-600 hover:underline text-sm whitespace-nowrap"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                        </TableCell>
                        {/* Conditional rendering for Actions column based on user type */}

                        {/* Hide this Actions column for userType == ADMIN */}
                        {!(Array.isArray(user?.userType) ? user.userType.includes(UserType.ADMIN) : user?.userType === UserType.ADMIN) && (
                          <TableCell className="w-[120px] px-2 text-sm">
                            <div className="flex gap-2 items-center">
                              {(Array.isArray(user?.userType) ? user.userType.includes(UserType.SALES_MAKER) : user?.userType === UserType.SALES_MAKER) && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(app)}
                                  className="h-7 px-2 text-xs whitespace-nowrap"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              )}
                              {(Array.isArray(user?.userType) ? (
                                user.userType.includes(UserType.CREDIT_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L1_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L2_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L3_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L4_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L5_CHECKER) ||
                                user.userType.includes(UserType.SALES_CHECKER) ||
                                user.userType.includes(UserType.SALES_L1_CHECKER) ||
                                user.userType.includes(UserType.SALES_L2_CHECKER) ||
                                user.userType.includes(UserType.SALES_L3_CHECKER) ||
                                user.userType.includes(UserType.SALES_L4_CHECKER) ||
                                user.userType.includes(UserType.SALES_L5_CHECKER) ||
                                user.userType.includes(UserType.OPS_CHECKER) ||
                                user.userType.includes(UserType.OPS_L1_CHECKER) ||
                                user.userType.includes(UserType.OPS_L2_CHECKER) ||
                                user.userType.includes(UserType.OPS_L3_CHECKER) ||
                                user.userType.includes(UserType.COLLECTION_OFFICER) ||
                                user.userType.includes(UserType.AREA_COLLECTION_MANAGER) ||
                                user.userType.includes(UserType.NATIONAL_COLLECTION_HEAD) ||
                                user.userType.includes(UserType.OVERALL_COLLECTION_HEAD)
                              ) : (
                                user?.userType === UserType.CREDIT_CHECKER ||
                                user?.userType === UserType.CREDIT_L1_CHECKER ||
                                user?.userType === UserType.CREDIT_L2_CHECKER ||
                                user?.userType === UserType.CREDIT_L3_CHECKER ||
                                user?.userType === UserType.CREDIT_L4_CHECKER ||
                                user?.userType === UserType.CREDIT_L5_CHECKER ||
                                user?.userType === UserType.SALES_CHECKER ||
                                user?.userType === UserType.SALES_L1_CHECKER ||
                                user?.userType === UserType.SALES_L2_CHECKER ||
                                user?.userType === UserType.SALES_L3_CHECKER ||
                                user?.userType === UserType.SALES_L4_CHECKER ||
                                user?.userType === UserType.SALES_L5_CHECKER ||
                                user?.userType === UserType.OPS_CHECKER ||
                                user?.userType === UserType.OPS_L1_CHECKER ||
                                user?.userType === UserType.OPS_L2_CHECKER ||
                                user?.userType === UserType.OPS_L3_CHECKER ||
                                user?.userType === UserType.COLLECTION_OFFICER ||
                                user?.userType === UserType.AREA_COLLECTION_MANAGER ||
                                user?.userType === UserType.NATIONAL_COLLECTION_HEAD ||
                                user?.userType === UserType.OVERALL_COLLECTION_HEAD
                              )) && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openFollowUpDialog(app.id)}
                                    className="h-7 px-2 text-xs whitespace-nowrap"
                                    title="Add Follow-up"
                                  >
                                    <PhoneCall className="h-4 w-4" />
                                  </Button>
                                )}

                              {(Array.isArray(user?.userType) ? (
                                user.userType.includes(UserType.CREDIT_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L1_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L2_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L3_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L4_CHECKER) ||
                                user.userType.includes(UserType.CREDIT_L5_CHECKER) ||
                                user.userType.includes(UserType.SALES_CHECKER) ||
                                user.userType.includes(UserType.SALES_L1_CHECKER) ||
                                user.userType.includes(UserType.SALES_L2_CHECKER) ||
                                user.userType.includes(UserType.SALES_L3_CHECKER) ||
                                user.userType.includes(UserType.SALES_L4_CHECKER) ||
                                user.userType.includes(UserType.SALES_L5_CHECKER) ||
                                user.userType.includes(UserType.OPS_CHECKER) ||
                                user.userType.includes(UserType.OPS_L1_CHECKER) ||
                                user.userType.includes(UserType.OPS_L2_CHECKER) ||
                                user.userType.includes(UserType.OPS_L3_CHECKER) ||
                                user.userType.includes(UserType.COLLECTION_OFFICER) ||
                                user.userType.includes(UserType.AREA_COLLECTION_MANAGER) ||
                                user.userType.includes(UserType.NATIONAL_COLLECTION_HEAD) ||
                                user.userType.includes(UserType.OVERALL_COLLECTION_HEAD)
                              ) : (
                                user?.userType === UserType.CREDIT_CHECKER ||
                                user?.userType === UserType.CREDIT_L1_CHECKER ||
                                user?.userType === UserType.CREDIT_L2_CHECKER ||
                                user?.userType === UserType.CREDIT_L3_CHECKER ||
                                user?.userType === UserType.CREDIT_L4_CHECKER ||
                                user?.userType === UserType.CREDIT_L5_CHECKER ||
                                user?.userType === UserType.SALES_CHECKER ||
                                user?.userType === UserType.SALES_L1_CHECKER ||
                                user?.userType === UserType.SALES_L2_CHECKER ||
                                user?.userType === UserType.SALES_L3_CHECKER ||
                                user?.userType === UserType.SALES_L4_CHECKER ||
                                user?.userType === UserType.SALES_L5_CHECKER ||
                                user?.userType === UserType.OPS_CHECKER ||
                                user?.userType === UserType.OPS_L1_CHECKER ||
                                user?.userType === UserType.OPS_L2_CHECKER ||
                                user?.userType === UserType.OPS_L3_CHECKER ||
                                user?.userType === UserType.COLLECTION_OFFICER ||
                                user?.userType === UserType.AREA_COLLECTION_MANAGER ||
                                user?.userType === UserType.NATIONAL_COLLECTION_HEAD ||
                                user?.userType === UserType.OVERALL_COLLECTION_HEAD
                              )) && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openCreditActionDialog(app.id)}
                                    className="h-7 px-2 text-xs whitespace-nowrap"
                                  >
                                    Action
                                  </Button>
                                )}

                              {/* Credit Form Icon Button for CREDIT_MAKER */}
                              {(Array.isArray(user?.userType) ? user.userType.includes(UserType.CREDIT_MAKER) : user?.userType === UserType.CREDIT_MAKER) && (
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                          setSelectedApplicationId(app.id);
                                          setShowCreditFormDialog(true);
                                        }}
                                        className="h-7 px-2 text-xs whitespace-nowrap p-1"
                                        aria-label="Open Credit Form"
                                      >
                                        <File className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Open Credit Form</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              )}
                            </div>
                          </TableCell>
                        )}

                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* --- Pagination Controls --- */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t bg-muted/50 rounded-b-md mt-4">
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
          </div>

          <div className="flex items-center space-x-1">
            {getVisiblePages().map((page, index) => (
              <div key={index}>
                {page === '...' ? (
                  <span className="px-2 py-1 text-muted-foreground select-none">...</span>
                ) : (
                  <Button
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(page as number)}
                    className={cn(
                      "w-8 h-8 p-0",
                      currentPage === page && "bg-primary text-primary-foreground"
                    )}
                  >
                    {page}
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {showForm && (
        <ApplicationForm
          open={showForm}
          onClose={() => setShowForm(false)}
          onSuccess={handleSuccess}
          editApplication={editApplication}
        />
      )}

      {showCreditActionDialog && (
        <CreditActionDialog
          open={showCreditActionDialog}
          onClose={() => setShowCreditActionDialog(false)}
          applicationId={selectedApplicationId}
          onActionComplete={handleRefreshData}
          performCreditAction={handleCreditAction}
          userId={user?.id || ""}
          userType={user?.userType || UserType.ADMIN}
        />
      )}

      {/* Follow-up Dialog */}
      {showFollowUpDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Schedule Follow-up</h3>
            <div className="mb-4">
              <Label htmlFor="followUpDate" className="text-sm font-medium">
                Follow-up Date
              </Label>
              <Popover open={isFollowUpDateOpen} onOpenChange={setIsFollowUpDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal mt-1",
                      !followUpDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {followUpDate ? format(followUpDate, "LLL dd, y") : "Select follow-up date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={followUpDate}
                    onSelect={(date) => {
                      setFollowUpDate(date);
                      setIsFollowUpDateOpen(false);
                    }}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="mb-4">
              <Label htmlFor="followUpComment" className="text-sm font-medium">
                Follow-up Comment
              </Label>
              <textarea
                id="followUpComment"
                value={followUpComment}
                onChange={(e) => setFollowUpComment(e.target.value)}
                className="w-full mt-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                placeholder="Enter your follow-up comment..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowFollowUpDialog(false);
                  setFollowUpComment("");
                  setFollowUpDate(undefined);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleFollowUp}
                disabled={!followUpComment.trim() || !followUpDate}
              >
                Schedule Follow-up
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Credit Form Dialog */}
      <Dialog open={showCreditFormDialog} onOpenChange={setShowCreditFormDialog}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Credit Form</DialogTitle>
            <DialogDescription>Upload Cibil, Commercial Cibil, Bank Statement, Financial Analyser, Valuation</DialogDescription>
          </DialogHeader>
          <CreditForm
            applicationId={selectedApplicationId}
            onSuccess={() => {
              setShowCreditFormDialog(false);
              handleRefreshData();
            }}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreditFormDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}