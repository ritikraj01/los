"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { MainLayout } from "@/app/components/layout/main-layout";
import { useAuth } from "@/app/lib/auth";
import { useDataStore } from "@/app/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Button } from "@/app/components/ui/button";
import { Label } from "@/app/components/ui/label";
import { Switch } from "@/app/components/ui/switch";
import { Textarea } from "@/app/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/app/components/ui/dialog";
import { AppStatus, UserType, LoanType, Application, ActivityLog } from "@/app/types";
import { toast } from "sonner";
import { formatDistance } from "date-fns";
import { Eye } from "lucide-react";
import React from "react";
import CreditActionDialog from "@/app/components/application/credit-action-dialog";

// Helper to safely stringify unknown values for ReactNode
const safeString = (v: unknown) => (typeof v === 'string' ? v : v != null ? String(v) : '');

export default function ApplicationDetailPage(): JSX.Element {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const {
    getApplicationById,
    getActivitiesByApplicationId,
    updateCustomerKyc,
    approveApplication,
    rejectApplication
  } = useDataStore();

  const [application, setApplication] = useState<Application | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [showApproveDialog, setShowApproveDialog] = useState<boolean>(false);
  const [showRejectDialog, setShowRejectDialog] = useState<boolean>(false);
  const [comment, setComment] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);

  const id = params?.id as string | undefined;

  useEffect(() => {
    const loadApplication = async () => {
      if (!id) {
        setError("No application ID provided");
        setIsLoading(false);
        return;
      }

      try {
        const app = await getApplicationById(id);
        if (!app) {
          setError("Application not found");
          setIsLoading(false);
          return;
        }

        setApplication(app);

        const logs = await getActivitiesByApplicationId(id);
        setActivities(logs || []);
        setError("");
      } catch (err) {
        console.error("Error loading application:", err);
        setError("Failed to load application");
      } finally {
        setIsLoading(false);
      }
    };

    loadApplication();
  }, [id, getApplicationById, getActivitiesByApplicationId]);

  // Safe formatter functions with null checks
  const safeGetStatusColor = (status: AppStatus | undefined): string => {
    if (!status) return "bg-gray-100 text-gray-800 border-gray-200";

    switch (status) {
      case AppStatus.DRAFT:
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case AppStatus.FORM_SUBMITTED:
        return "bg-blue-100 text-blue-800 border-blue-200";
      case AppStatus.SALES_APPROVED:
        return "bg-green-100 text-green-800 border-green-200";
      case AppStatus.REJECTED:
        return "bg-red-100 text-red-800 border-red-200";
      case AppStatus.CREDIT_APPROVED:
        return "bg-green-100 text-green-800 border-green-200";
      case AppStatus.CREDIT_FILLED:
        return "bg-green-100 text-green-800 border-green-200";
      case AppStatus.OPS_APPROVED:
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const safeFormatStatus = (status: AppStatus | undefined): string => {
    if (!status) return "Unknown";
    return String(status).replace(/_/g, " ");
  };

  const safeFormatLoanType = (type: LoanType | undefined): string => {
    if (!type) return "Unknown";
    return String(type).replace(/_/g, " ");
  };

  const safeFormatEmploymentStatus = (status: string | undefined): string => {
    if (!status) return "Unknown";
    return String(status).replace(/_/g, " ");
  };

  const safeFormatLeadSource = (source: string | undefined): string => {
    if (!source) return "Unknown";
    return String(source).replace(/_/g, " ");
  };

  const safeFormatActivityType = (from: AppStatus | undefined, to: AppStatus | undefined): string => {
    if (!from || !to) return "Unknown";

    if (from === to) {
      return "Status Update";
    }

    // Format the transition
    const fromFormatted = String(from).replace(/_/g, " ");
    const toFormatted = String(to).replace(/_/g, " ");

    return `${fromFormatted} → ${toFormatted}`;
  };

  const getActivityIcon = (from: AppStatus | undefined, to: AppStatus | undefined): string => {
    if (!from || !to) return "bg-gray-100 text-gray-800";

    // Determine icon based on the transition
    if (to === AppStatus.REJECTED) {
      return "bg-red-100 text-red-800";
    } else if (to === AppStatus.SALES_APPROVED || to === AppStatus.CREDIT_APPROVED || to === AppStatus.CREDIT_FILLED || to === AppStatus.OPS_APPROVED) {
      return "bg-green-100 text-green-800";
    } else if (to === AppStatus.FORM_SUBMITTED) {
      return "bg-blue-100 text-blue-800";
    } else if (to === AppStatus.DRAFT) {
      return "bg-yellow-100 text-yellow-800";
    } else {
      return "bg-gray-100 text-gray-800";
    }
  };

  const handleKycToggle = async (checked: boolean): Promise<void> => {
    if (!user || !application?.customer?.custId) {
      toast.error("Unable to update KYC status");
      return;
    }

    try {
      const success = await updateCustomerKyc(
        application.customer.custId,
        checked,
        user.id
      );

      if (success) {
        toast.success(`KYC verification ${checked ? "approved" : "revoked"}`);

        // Refresh application data
        const app = await getApplicationById(id!);
        setApplication(app);

        // Refresh activity logs
        const logs = await getActivitiesByApplicationId(id!);
        setActivities(logs || []);
      } else {
        toast.error("Failed to update KYC status");
      }
    } catch (error) {
      console.error("KYC update error:", error);
      toast.error("Failed to update KYC status");
    }
  };

  const handleApprove = async (): Promise<void> => {
    if (!user || !id || !comment.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    try {
      const result = await approveApplication(id, user.id, comment);

      if (result) {
        toast.success("Application approved successfully");
        setShowApproveDialog(false);
        setComment("");

        // Refresh application data
        const app = await getApplicationById(id);
        setApplication(app);

        // Refresh activity logs
        const logs = await getActivitiesByApplicationId(id);
        setActivities(logs || []);
      } else {
        toast.error("Failed to approve application. KYC must be verified first.");
      }
    } catch (error) {
      console.error("Approval error:", error);
      toast.error("Failed to approve application");
    }
  };

  const handleReject = async (): Promise<void> => {
    if (!user || !id || !comment.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    try {
      const result = await rejectApplication(id, user.id, comment);

      if (result) {
        toast.success("Application rejected successfully");
        setShowRejectDialog(false);
        setComment("");

        // Refresh application data
        const app = await getApplicationById(id);
        setApplication(app);

        // Refresh activity logs
        const logs = await getActivitiesByApplicationId(id);
        setActivities(logs || []);
      } else {
        toast.error("Failed to reject application");
      }
    } catch (error) {
      console.error("Rejection error:", error);
      toast.error("Failed to reject application");
    }
  };

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return "N/A";
    return `₹${Number(amount).toLocaleString()}`;
  };

  const formatDate = (date: Date | string | undefined): string => {
    if (!date) return "N/A";
    try {
      return new Date(date).toLocaleDateString();
    } catch {
      return "N/A";
    }
  };

  const formatTimeAgo = (date: Date | string | undefined): string => {
    if (!date) return "Unknown time";
    try {
      return formatDistance(new Date(date), new Date(), { addSuffix: true });
    } catch {
      return "Unknown time";
    }
  };

  const closeApproveDialog = (): void => {
    setShowApproveDialog(false);
    setComment("");
  };

  const closeRejectDialog = (): void => {
    setShowRejectDialog(false);
    setComment("");
  };

  const print = async () => {
    if (!id) return;
    try {
      const response = await fetch(`/api/applications/${id}/pdf`);
      if (!response.ok) throw new Error("Failed to fetch print view");
      const html = await response.text();
      const htmlBlob = new Blob([html], { type: "text/html" });
      const blobUrl = window.URL.createObjectURL(htmlBlob);
      const printWindow = window.open(blobUrl, "_blank");
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      }
    } catch (err: any) {
      setError(err?.message || "Error generating print view");
    }
  };

  const handleAction = (applicationId: string) => {
    setSelectedApplicationId(applicationId);
    setShowActionDialog(true);
  };

  // Loading state
  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading application...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Error state
  if (error || !application) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold mb-2">Application Not Found</h2>
            <p className="text-muted-foreground mb-4">{error || "The requested application could not be found."}</p>
            <Button onClick={() => router.back()}>Go Back</Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  const isChecker = Array.isArray(user?.userType)
    ? !user.userType.includes(UserType.SALES_MAKER)
    : user?.userType !== UserType.SALES_MAKER;
  const canApproveReject = isChecker && (application.status === AppStatus.FORM_SUBMITTED || application.status === AppStatus.DRAFT);

  return (
    <MainLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            Application Details
            <Badge variant="outline" className={safeGetStatusColor(application.status)}>
              {safeFormatStatus(application.status)}
            </Badge>
          </h1>
          <p className="text-muted-foreground">
            Lead ID: {application.leadId || "N/A"} |
            {application.appId ? ` Application ID: ${application.appId}` :
              application.tempAppId ? ` Temp ID: ${application.tempAppId}` :
                " No ID assigned yet"}
          </p>
        </div>

        <div className="flex gap-2">
          {((Array.isArray(user?.userType) ? user.userType.includes(UserType.ADMIN) : user?.userType === UserType.ADMIN) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.CREDIT_CHECKER) : user?.userType === UserType.CREDIT_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.CREDIT_L1_CHECKER) : user?.userType === UserType.CREDIT_L1_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.CREDIT_L2_CHECKER) : user?.userType === UserType.CREDIT_L2_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.CREDIT_L3_CHECKER) : user?.userType === UserType.CREDIT_L3_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.CREDIT_L4_CHECKER) : user?.userType === UserType.CREDIT_L4_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.CREDIT_L5_CHECKER) : user?.userType === UserType.CREDIT_L5_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.SALES_CHECKER) : user?.userType === UserType.SALES_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.SALES_L1_CHECKER) : user?.userType === UserType.SALES_L1_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.SALES_L2_CHECKER) : user?.userType === UserType.SALES_L2_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.SALES_L3_CHECKER) : user?.userType === UserType.SALES_L3_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.SALES_L4_CHECKER) : user?.userType === UserType.SALES_L4_CHECKER) ||
            (Array.isArray(user?.userType) ? user.userType.includes(UserType.SALES_L5_CHECKER) : user?.userType === UserType.SALES_L5_CHECKER)) &&
            <Button variant="outline" onClick={print}>
              Print
            </Button>
          }
          <Button variant="outline" onClick={() => router.back()}>
            Back
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Tabs defaultValue="details" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="details">Application Details</TabsTrigger>
              <TabsTrigger value="activity">Activity Log</TabsTrigger>
            </TabsList>

            <TabsContent value="details">
              <div className="grid grid-cols-1 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Customer Information</CardTitle>
                    <CardDescription>
                      Customer ID: {application.customer?.custId || "N/A"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-muted-foreground">Name</Label>
                          <p className="font-medium">{application.customer?.name || "N/A"}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Phone</Label>
                          <p className="font-medium">{application.customer?.phone || "N/A"}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Pincode</Label>
                          <p className="font-medium">{application.customer?.pincode || "N/A"}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">KYC Status</Label>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={application.customer?.kycVerified
                              ? "bg-green-100 text-green-800 border-green-200"
                              : "bg-amber-100 text-amber-800 border-amber-200"
                            }>
                              {application.customer?.kycVerified ? "Verified" : "Pending"}
                            </Badge>

                            {(() => {
                              const userTypes: UserType[] = Array.isArray(user?.userType)
                                ? user.userType
                                : user?.userType ? [user.userType] : [];

                              const isAdmin = userTypes.includes(UserType.ADMIN);
                              const isChecker = userTypes.some(type => [
                                UserType.CREDIT_CHECKER,
                                UserType.CREDIT_L1_CHECKER,
                                UserType.CREDIT_L2_CHECKER,
                                UserType.CREDIT_L3_CHECKER,
                                UserType.CREDIT_L4_CHECKER,
                                UserType.CREDIT_L5_CHECKER,
                                UserType.CREDIT_MAKER,
                                UserType.SALES_CHECKER,
                                UserType.SALES_L1_CHECKER,
                                UserType.SALES_L2_CHECKER,
                                UserType.SALES_L3_CHECKER,
                                UserType.SALES_L4_CHECKER,
                                UserType.SALES_L5_CHECKER,
                                UserType.OPS_MAKER,
                                UserType.OPS_CHECKER,
                                UserType.OPS_L1_CHECKER,
                                UserType.OPS_L2_CHECKER,
                                UserType.OPS_L3_CHECKER,
                                UserType.COLLECTION_OFFICER,
                                UserType.AREA_COLLECTION_MANAGER,
                                UserType.NATIONAL_COLLECTION_HEAD,
                                UserType.OVERALL_COLLECTION_HEAD
                              ].includes(type));

                              // Show switch if user is admin OR if user is a checker and KYC is not verified
                              if (isAdmin || (isChecker && !application.customer?.kycVerified)) {
                                return (
                                  <div className="flex items-center space-x-2">
                                    <Switch
                                      checked={application.customer?.kycVerified}
                                      onCheckedChange={handleKycToggle}
                                      id="kyc-verified"
                                    />
                                  </div>
                                );
                              }
                              return null;
                            })()}

                          </div>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">Aadhar Number</Label>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{application.customer?.aadharNumber || "N/A"}</p>
                            {application.customer?.aadharUrl && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={async () => {
                                  if (!application.customer?.aadharUrl) return;
                                  const urlParts = application.customer.aadharUrl.split(".amazonaws.com/");
                                  const key = urlParts[1];
                                  if (!key) return;
                                  const res = await fetch("/api/s3-presigned-url", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ key }),
                                  });
                                  const data = await res.json();
                                  if (data.url) window.open(data.url, "_blank");
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                        <div>
                          <Label className="text-muted-foreground">PAN Number</Label>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{application.customer?.panNumber !== "Form60 used" ? application.customer?.panNumber : "N/A"}</p>
                            {application.customer?.panUrl && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={async () => {
                                  if (!application.customer?.panUrl) return;
                                  const urlParts = application.customer.panUrl.split(".amazonaws.com/");
                                  const key = urlParts[1];
                                  if (!key) return;
                                  const res = await fetch("/api/s3-presigned-url", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ key }),
                                  });
                                  const data = await res.json();
                                  if (data.url) window.open(data.url, "_blank");
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {/* {canApproveReject && (
                        <div className="flex justify-end gap-3 pt-2 border-t">
                          <Button
                            variant="destructive"
                            onClick={() => setShowRejectDialog(true)}
                            className="min-w-[100px]"
                          >
                            Reject
                          </Button>
                          <Button
                            onClick={() => setShowApproveDialog(true)}
                            className="min-w-[100px]"
                          >
                            Approve
                          </Button>
                        </div>
                      )} */}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Loan Information</CardTitle>
                    <CardDescription>
                      Loan Type: {safeFormatLoanType(application.loanType)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {application.kycModule ? (
                      <div className="flex flex-col gap-3">
                        {/* Loan Amount and Purpose in same line */}
                        <div className="flex items-center justify-between gap-6">
                          <div className="flex-1">
                            <Label className="text-sm text-muted-foreground">Loan Amount</Label>
                            <p className="font-semibold text-lg">
                              {formatCurrency((typeof application.kycModule === 'object' && application.kycModule && 'loanAmount' in application.kycModule ? (application.kycModule as { loanAmount?: number }).loanAmount : 0) || 0)}
                            </p>
                          </div>
                          <div className="flex-1">
                            <Label className="text-sm text-muted-foreground">Loan Purpose</Label>
                            <p className="font-medium">
                              {(typeof application.kycModule === 'object' && application.kycModule && 'loanPurpose' in application.kycModule ? (application.kycModule as { loanPurpose?: string }).loanPurpose : "N/A")}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No form data available</p>
                      </div>
                    )}

                    <div className="space-y-6">
                      {application.kycModule ? (
                        <React.Fragment key="kyc">
                          <div>
                            <h3 className="text-lg font-semibold mb-4">Personal Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-muted-foreground">Name</Label>
                                <p className="font-medium">
                                  {safeString(typeof application.kycModule === 'object' && application.kycModule && 'firstName' in application.kycModule ? (application.kycModule as { firstName?: unknown }).firstName : '')} {safeString(typeof application.kycModule === 'object' && application.kycModule && 'middleName' in application.kycModule ? (application.kycModule as { middleName?: unknown }).middleName : '')} {safeString(typeof application.kycModule === 'object' && application.kycModule && 'lastName' in application.kycModule ? (application.kycModule as { lastName?: unknown }).lastName : '')}
                                </p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Mobile</Label>
                                <p className="font-medium">{typeof application.kycModule === 'object' && application.kycModule && 'mobile' in application.kycModule ? (application.kycModule as { mobile?: string }).mobile : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Email</Label>
                                <p className="font-medium">{typeof application.kycModule === 'object' && application.kycModule && 'email' in application.kycModule ? (application.kycModule as { email?: string }).email : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">PAN</Label>
                                <p className="font-medium">{typeof application.kycModule === 'object' && application.kycModule && 'pan' in application.kycModule ? ((application.kycModule as { pan?: string }).pan !== "Form60 used" ? (application.kycModule as { pan?: string }).pan : "N/A") : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Aadhar</Label>
                                <p className="font-medium">{typeof application.kycModule === 'object' && application.kycModule && 'aadhar' in application.kycModule ? (application.kycModule as { aadhar?: string }).aadhar : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Date of Birth</Label>
                                <p className="font-medium">
                                  {typeof application.kycModule === 'object' && application.kycModule && 'DOB' in application.kycModule && (application.kycModule as { DOB?: string | Date }).DOB ? new Date((application.kycModule as { DOB?: string | Date }).DOB as string).toLocaleDateString() : "N/A"}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-lg font-semibold mb-4">Address Details</h4>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-muted-foreground">Address</Label>
                                <p className="font-medium">{typeof application.kycModule === 'object' && application.kycModule && 'currentAddress' in application.kycModule ? (application.kycModule as { currentAddress?: string }).currentAddress : "N/A"}</p>
                              </div>

                              <div>
                                <Label className="text-muted-foreground">City</Label>
                                <p className="font-medium">{typeof application.kycModule === 'object' && application.kycModule && 'currentCity' in application.kycModule ? (application.kycModule as { currentCity?: string }).currentCity : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">State</Label>
                                <p className="font-medium">{typeof application.kycModule === 'object' && application.kycModule && 'currentState' in application.kycModule ? (application.kycModule as { currentState?: string }).currentState : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Pincode</Label>
                                <p className="font-medium">{typeof application.kycModule === 'object' && application.kycModule && 'currentPincode' in application.kycModule ? (application.kycModule as { currentPincode?: string }).currentPincode : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Country</Label>
                                <p className="font-medium">{typeof application.kycModule === 'object' && application.kycModule && 'currentCountry' in application.kycModule ? (application.kycModule as { currentCountry?: string }).currentCountry : "N/A"}</p>
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      ) : null}

                      {/* Financial Module Section */}
                      {application.financialModule ? (
                        <React.Fragment key="fin">
                          <div>
                            <h3 className="text-lg font-semibold mb-4">Financial Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-muted-foreground">Occupation Type</Label>
                                <p className="font-medium">{safeString(typeof application.financialModule === 'object' && application.financialModule && 'occupationType' in application.financialModule ? (application.financialModule as { occupationType?: unknown }).occupationType : 'N/A')}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Monthly Net Salary</Label>
                                <p className="font-medium">{safeString(formatCurrency(typeof application.financialModule === 'object' && application.financialModule && 'monthlyNetSalary' in application.financialModule ? Number((application.financialModule as { monthlyNetSalary?: number }).monthlyNetSalary) : 0))}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Net Annual Income</Label>
                                <p className="font-medium">{typeof application.financialModule === 'object' && application.financialModule && 'netAnnualIncome' in application.financialModule ? (application.financialModule as { netAnnualIncome?: string }).netAnnualIncome : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Work Experience (Months)</Label>
                                <p className="font-medium">{typeof application.financialModule === 'object' && application.financialModule && 'workExperienceMonths' in application.financialModule ? (application.financialModule as { workExperienceMonths?: string | number }).workExperienceMonths : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Employed Since (Months)</Label>
                                <p className="font-medium">{typeof application.financialModule === 'object' && application.financialModule && 'employedSinceMonths' in application.financialModule ? (application.financialModule as { employedSinceMonths?: string | number }).employedSinceMonths : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Has Existing Loans</Label>
                                <p className="font-medium">
                                  {typeof application.financialModule === 'object' && application.financialModule && 'hasExistingLoans' in application.financialModule ? ((application.financialModule as { hasExistingLoans?: boolean }).hasExistingLoans ? "Yes" : "No") : "No"}
                                </p>
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      ) : null}

                      {/* Gold Collateral Module Section */}
                      {application.GoldColleteralModule ? (
                        <React.Fragment key="gold">
                          <div>
                            <h3 className="text-lg font-semibold mb-4">Gold Collateral Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-muted-foreground">Number of Jewelries</Label>
                                <p className="font-medium">{typeof application.GoldColleteralModule === 'object' && application.GoldColleteralModule && 'numberOfJewelries' in application.GoldColleteralModule ? (application.GoldColleteralModule as { numberOfJewelries?: number }).numberOfJewelries : "N/A"}</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Total Gross Weight</Label>
                                <p className="font-medium">{typeof application.GoldColleteralModule === 'object' && application.GoldColleteralModule && 'totalGrossWeight' in application.GoldColleteralModule ? String((application.GoldColleteralModule as { totalGrossWeight?: number }).totalGrossWeight) : "N/A"} grams</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Total Net Weight</Label>
                                <p className="font-medium">{typeof application.GoldColleteralModule === 'object' && application.GoldColleteralModule && 'totalNetWeight' in application.GoldColleteralModule ? String((application.GoldColleteralModule as { totalNetWeight?: number }).totalNetWeight) : "N/A"} grams</p>
                              </div>
                              <div>
                                <Label className="text-muted-foreground">Total Value</Label>
                                <p className="font-medium">{formatCurrency(typeof application.GoldColleteralModule === 'object' && application.GoldColleteralModule && 'totalValue' in application.GoldColleteralModule ? Number((application.GoldColleteralModule as { totalValue?: number }).totalValue) : 0)}</p>
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      ) : null}

                      {/* Credit Details Section */}
                      {(application.CibilUrl || application.Cibil || application.ComercialCibilUrl || application.ComercialCibil ||
                        application.FinancialAnalyserUrl || application.FinancialAnalyser || application.BankStatementUrl ||
                        application.BankStatement || application.ValuationUrl || application.Valuation) && (
                          <React.Fragment key="credit">
                            <div>
                              <h3 className="text-lg font-semibold mb-4">Credit Details</h3>
                              <div className="space-y-4">
                                {/* CIBIL */}
                                {(application.CibilUrl || application.Cibil) && (
                                  <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                                    <div>
                                      <Label className="text-muted-foreground">CIBIL Document</Label>
                                      <div className="flex items-center gap-2">
                                        <p className="font-medium">{application.CibilUrl ? "Available" : "Not Available"}</p>
                                        {application.CibilUrl && (
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0"
                                            onClick={async () => {
                                              if (!application.CibilUrl) return;
                                              const urlParts = application.CibilUrl.split(".amazonaws.com/");
                                              const key = urlParts[1];
                                              if (!key) return;
                                              const res = await fetch("/api/s3-presigned-url", {
                                                method: "POST",
                                                headers: { "Content-Type": "application/json" },
                                                body: JSON.stringify({ key }),
                                              });
                                              const data = await res.json();
                                              if (data.url) window.open(data.url, "_blank");
                                            }}
                                          >
                                            <Eye className="h-4 w-4" />
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                    <div>
                                      <Label className="text-muted-foreground">CIBIL Score</Label>
                                      <p className="font-medium">{application.Cibil || "N/A"}</p>
                                    </div>
                                  </div>
                                )}

                                {/* Commercial CIBIL */}
                                {(application.ComercialCibilUrl || application.ComercialCibil) && (
                                  <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                                    <div>
                                      <Label className="text-muted-foreground">Commercial CIBIL Document</Label>
                                      <div className="flex items-center gap-2">
                                        <p className="font-medium">{application.ComercialCibilUrl ? "Available" : "Not Available"}</p>
                                        {application.ComercialCibilUrl && (
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0"
                                            onClick={async () => {
                                              if (!application.ComercialCibilUrl) return;
                                              const urlParts = application.ComercialCibilUrl.split(".amazonaws.com/");
                                              const key = urlParts[1];
                                              if (!key) return;
                                              const res = await fetch("/api/s3-presigned-url", {
                                                method: "POST",
                                                headers: { "Content-Type": "application/json" },
                                                body: JSON.stringify({ key }),
                                              });
                                              const data = await res.json();
                                              if (data.url) window.open(data.url, "_blank");
                                            }}
                                          >
                                            <Eye className="h-4 w-4" />
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                    <div>
                                      <Label className="text-muted-foreground">Commercial CIBIL Score</Label>
                                      <p className="font-medium">{application.ComercialCibil || "N/A"}</p>
                                    </div>
                                  </div>
                                )}

                                {/* Financial Analyser */}
                                {(application.FinancialAnalyserUrl || application.FinancialAnalyser) && (
                                  <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                                    <div>
                                      <Label className="text-muted-foreground">Financial Analyser Document</Label>
                                      <div className="flex items-center gap-2">
                                        <p className="font-medium">{application.FinancialAnalyserUrl ? "Available" : "Not Available"}</p>
                                        {application.FinancialAnalyserUrl && (
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0"
                                            onClick={async () => {
                                              if (!application.FinancialAnalyserUrl) return;
                                              const urlParts = application.FinancialAnalyserUrl.split(".amazonaws.com/");
                                              const key = urlParts[1];
                                              if (!key) return;
                                              const res = await fetch("/api/s3-presigned-url", {
                                                method: "POST",
                                                headers: { "Content-Type": "application/json" },
                                                body: JSON.stringify({ key }),
                                              });
                                              const data = await res.json();
                                              if (data.url) window.open(data.url, "_blank");
                                            }}
                                          >
                                            <Eye className="h-4 w-4" />
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                    <div>
                                      <Label className="text-muted-foreground">Financial Analyser Score</Label>
                                      <p className="font-medium">{application.FinancialAnalyser || "N/A"}</p>
                                    </div>
                                  </div>
                                )}

                                {/* Bank Statement */}
                                {(application.BankStatementUrl || application.BankStatement) && (
                                  <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                                    <div>
                                      <Label className="text-muted-foreground">Bank Statement Document</Label>
                                      <div className="flex items-center gap-2">
                                        <p className="font-medium">{application.BankStatementUrl ? "Available" : "Not Available"}</p>
                                        {application.BankStatementUrl && (
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0"
                                            onClick={async () => {
                                              if (!application.BankStatementUrl) return;
                                              const urlParts = application.BankStatementUrl.split(".amazonaws.com/");
                                              const key = urlParts[1];
                                              if (!key) return;
                                              const res = await fetch("/api/s3-presigned-url", {
                                                method: "POST",
                                                headers: { "Content-Type": "application/json" },
                                                body: JSON.stringify({ key }),
                                              });
                                              const data = await res.json();
                                              if (data.url) window.open(data.url, "_blank");
                                            }}
                                          >
                                            <Eye className="h-4 w-4" />
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                    <div>
                                      <Label className="text-muted-foreground">Bank Statement Score</Label>
                                      <p className="font-medium">{application.BankStatement || "N/A"}</p>
                                    </div>
                                  </div>
                                )}

                                {/* Valuation */}
                                {(application.ValuationUrl || application.Valuation) && (
                                  <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                                    <div>
                                      <Label className="text-muted-foreground">Valuation Document</Label>
                                      <div className="flex items-center gap-2">
                                        <p className="font-medium">{application.ValuationUrl ? "Available" : "Not Available"}</p>
                                        {application.ValuationUrl && (
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0"
                                            onClick={async () => {
                                              if (!application.ValuationUrl) return;
                                              const urlParts = application.ValuationUrl.split(".amazonaws.com/");
                                              const key = urlParts[1];
                                              if (!key) return;
                                              const res = await fetch("/api/s3-presigned-url", {
                                                method: "POST",
                                                headers: { "Content-Type": "application/json" },
                                                body: JSON.stringify({ key }),
                                              });
                                              const data = await res.json();
                                              if (data.url) window.open(data.url, "_blank");
                                            }}
                                          >
                                            <Eye className="h-4 w-4" />
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                    <div>
                                      <Label className="text-muted-foreground">Valuation Amount</Label>
                                      <p className="font-medium">{application.Valuation || "N/A"}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </React.Fragment>
                        )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="activity">
              <Card>
                <CardHeader>
                  <CardTitle>Activity Log</CardTitle>
                </CardHeader>
                <CardContent>
                  {activities.length === 0 ? (
                    <p className="text-muted-foreground py-4 text-center">No activity recorded</p>
                  ) : (
                    <div className="space-y-4">
                      {activities.map((activity: ActivityLog) => (
                        <div key={activity.id} className="flex items-start gap-3 pb-4 border-b">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getActivityIcon(activity.from, activity.to)}`}>
                            {activity.from ? String(activity.from).charAt(0) : "?"}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{safeFormatActivityType(activity.from, activity.to)}</p>
                              <span className="text-xs text-muted-foreground">
                                {formatTimeAgo(activity.performedAt)}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">{activity.comment || "No comment"}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Application Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">Application Status</Label>
                  <p className="font-medium">{safeFormatStatus(application.status)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Loan Type</Label>
                  <p className="font-medium">{safeFormatLoanType(application.loanType)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Customer</Label>
                  <p className="font-medium">{application.customer?.name || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Created Date</Label>
                  <p className="font-medium">{formatDate(application.createdAt)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Last Updated</Label>
                  <p className="font-medium">{formatDate(application.updatedAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Application</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="approve-comment">Comment</Label>
              <Textarea
                id="approve-comment"
                placeholder="Enter reason for approval"
                value={comment}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeApproveDialog}>
              Cancel
            </Button>
            <Button onClick={handleApprove}>
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Application</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reject-comment">Reason for Rejection</Label>
              <Textarea
                id="reject-comment"
                placeholder="Enter reason for rejection"
                value={comment}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeRejectDialog}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject}>
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>



    </MainLayout>
  );
}