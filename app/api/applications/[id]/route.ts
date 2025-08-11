import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { AppStatus, UserType } from "@/app/types";

// Generate app IDs
const generateTempAppId = () => {
  const random = Math.floor(10000 + Math.random() * 90000);
  return `TEMP-${random}`;
};

const generateAppId = () => {
  const random = Math.floor(10000 + Math.random() * 90000);
  return `LOS-APP-${random}`;
};

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const application = await prisma.application.findUnique({
      where: { id: params.id },
      include: {
        customer: true,
        kycModule: true,
        financialModule: true,
        GoldColleteralModule: true,
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(application);
  } catch (error) {
    console.error("Error fetching application:", error);
    return NextResponse.json(
      { error: "Failed to fetch application" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { action, formData, userId, comment, followUpDate } = await request.json();
    const { id } = params;

    let updateData: Record<string, unknown> = {};
    let activityComment = comment;
    let activityFrom: AppStatus | undefined;
    let activityTo: AppStatus | undefined;
    let existingApp;
    let appForKyc;
    let appForApproval;

    switch (action) {

      case "followUp":
        // Set followUp field to true and create activity log
        updateData = { followUp: true };
        activityFrom = AppStatus.FORM_SUBMITTED; // Keep current status
        activityTo = AppStatus.FORM_SUBMITTED; // Keep current status
        activityComment = comment || "Follow-up scheduled";
        break;

      case "submit":
        // First, check if application already has an appId, if not assign temp appId
        existingApp = await prisma.application.findUnique({
          where: { id },
          include: { customer: true },
        });

        if (!existingApp?.appId) {
          updateData = {
            appId: generateTempAppId(),
            formData: formData,
            status: AppStatus.FORM_SUBMITTED,
            followUp: false, // Reset followUp for other actions
          };
        } else {
          updateData = {
            formData: formData,
            status: AppStatus.FORM_SUBMITTED,
            followUp: false, // Reset followUp for other actions
          };
        }

        // Check if KYC is verified and status is FORM_SUBMITTED to generate final appId
        if (existingApp?.customer.kycVerified && existingApp?.status === AppStatus.FORM_SUBMITTED) {
          updateData.appId = generateAppId();
          activityComment = "Application form submitted and final appId generated";
        } else {
          activityComment = "Application form submitted with temp appId";
        }

        activityFrom = AppStatus.DRAFT;
        activityTo = AppStatus.FORM_SUBMITTED;
        break;

      case "kyc_verified":
        // Check if application status is FORM_SUBMITTED and generate final appId
        appForKyc = await prisma.application.findUnique({
          where: { id },
          include: { customer: true },
        });

        if (!appForKyc) {
          return NextResponse.json(
            { error: "Application not found" },
            { status: 404 }
          );
        }

        if (appForKyc.status === AppStatus.FORM_SUBMITTED && appForKyc.customer.kycVerified) {
          updateData = {
            appId: generateAppId(),
            followUp: false // Reset followUp for other actions
          };
          activityComment = "KYC verified and final appId generated";
          activityFrom = AppStatus.FORM_SUBMITTED;
          activityTo = AppStatus.FORM_SUBMITTED; // Same status, just KYC verified
        } else {
          return NextResponse.json(
            { error: "Cannot generate final appId. Application must be submitted and KYC must be verified." },
            { status: 400 }
          );
        }
        break;

      case "approve":
        // Check if customer KYC is verified
        appForApproval = await prisma.application.findUnique({
          where: { id },
          include: { customer: true },
        });

        if (!appForApproval?.customer.kycVerified) {
          return NextResponse.json(
            { error: "Customer KYC not verified" },
            { status: 400 }
          );
        }

        updateData = {
          status: AppStatus.SALES_APPROVED,
          followUp: false // Reset followUp for other actions
        };
        activityFrom = AppStatus.FORM_SUBMITTED;
        activityTo = AppStatus.SALES_APPROVED;
        activityComment = comment || "Loan application approved";
        break;

      case "reject":
        updateData = {
          status: AppStatus.REJECTED,
          followUp: false // Reset followUp for other actions
        };
        activityFrom = AppStatus.FORM_SUBMITTED;
        activityTo = AppStatus.REJECTED;
        activityComment = comment || "Loan application rejected";
        break;

      case "update_credit":
        // Accept credit info fields from formData
        const {
          CibilUrl,
          Cibil,
          ComercialCibilUrl,
          ComercialCibil,
          FinancialAnalyserUrl,
          FinancialAnalyser,
          BankStatementUrl,
          BankStatement,
          ValuationUrl,
          Valuation
        } = formData || {};
        // Fetch current application to get status
        const currentApp = await prisma.application.findUnique({ where: { id } });
        updateData = {
          ...(CibilUrl !== undefined && { CibilUrl }),
          ...(Cibil !== undefined && { Cibil }),
          ...(ComercialCibilUrl !== undefined && { ComercialCibilUrl }),
          ...(ComercialCibil !== undefined && { ComercialCibil }),
          ...(FinancialAnalyserUrl !== undefined && { FinancialAnalyserUrl }),
          ...(FinancialAnalyser !== undefined && { FinancialAnalyser }),
          ...(BankStatementUrl !== undefined && { BankStatementUrl }),
          ...(BankStatement !== undefined && { BankStatement }),
          ...(ValuationUrl !== undefined && { ValuationUrl }),
          ...(Valuation !== undefined && { Valuation }),
          status: AppStatus.CREDIT_FILLED,
          followUp: false // Reset followUp for other actions
        };
        activityComment = "Credit information updated";
        activityFrom = (currentApp?.status as AppStatus) || AppStatus.SALES_APPROVED;
        activityTo = AppStatus.CREDIT_FILLED;
        break;

      default:
        return NextResponse.json(
          { error: "Invalid action" },
          { status: 400 }
        );
    }

    const application = await prisma.application.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
      },
    });

    // Add activity log
    await prisma.activityLog.create({
      data: {
        applicationId: id,
        from: activityFrom,
        to: activityTo,
        comment: activityComment,
        date: followUpDate ? new Date(followUpDate) : undefined,
        performedBy: userId,
      },
    });

    return NextResponse.json(application);
  } catch (error) {
    console.error("Error updating application:", error);
    return NextResponse.json(
      { error: "Failed to update application" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { actionType, userId, comment } = await req.json();

  // Fetch user to determine type (assume you have a way to get user by userId)
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Allowed actions for each user type
  const salesCheckerActions = [
    AppStatus.SALES_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L1_SALES,
    AppStatus.DEVIATION_L2_SALES,
    AppStatus.DEVIATION_L3_SALES,
    AppStatus.DEVIATION_L4_SALES,
    AppStatus.DEVIATION_L5_SALES,
  ];
  const salesL1CheckerActions = [
    AppStatus.SALES_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L2_SALES,
    AppStatus.DEVIATION_L3_SALES,
    AppStatus.DEVIATION_L4_SALES,
    AppStatus.DEVIATION_L5_SALES,
  ];
  const salesL2CheckerActions = [
    AppStatus.SALES_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L3_SALES,
    AppStatus.DEVIATION_L4_SALES,
    AppStatus.DEVIATION_L5_SALES,
  ];
  const salesL3CheckerActions = [
    AppStatus.SALES_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L4_SALES,
    AppStatus.DEVIATION_L5_SALES,
  ];
  const salesL4CheckerActions = [
    AppStatus.SALES_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L5_SALES,
  ];
  const salesL5CheckerActions = [
    AppStatus.SALES_APPROVED,
    AppStatus.REJECTED,
  ];

  // Credit team actions
  const creditCheckerActions = [
    AppStatus.CREDIT_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L1_CREDIT,
    AppStatus.DEVIATION_L2_CREDIT,
    AppStatus.DEVIATION_L3_CREDIT,
    AppStatus.DEVIATION_L4_CREDIT,
    AppStatus.DEVIATION_L5_CREDIT,
    AppStatus.CREDIT_FILLED,
  ];
  const creditL1CheckerActions = [
    AppStatus.CREDIT_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L2_CREDIT,
    AppStatus.DEVIATION_L3_CREDIT,
    AppStatus.DEVIATION_L4_CREDIT,
    AppStatus.DEVIATION_L5_CREDIT,
  ];
  const creditL2CheckerActions = [
    AppStatus.CREDIT_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L3_CREDIT,
    AppStatus.DEVIATION_L4_CREDIT,
    AppStatus.DEVIATION_L5_CREDIT,
  ];
  const creditL3CheckerActions = [
    AppStatus.CREDIT_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L4_CREDIT,
    AppStatus.DEVIATION_L5_CREDIT,
  ];
  const creditL4CheckerActions = [
    AppStatus.CREDIT_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L5_CREDIT,
  ];
  const creditL5CheckerActions = [
    AppStatus.CREDIT_APPROVED,
    AppStatus.REJECTED,
  ];
  const operationsCheckerActions = [
    AppStatus.OPS_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L1_OPS,
  ];
  const operationsL1CheckerActions = [
    AppStatus.OPS_APPROVED,
    AppStatus.DEVIATION_L2_OPS,
    AppStatus.REJECTED,
  ];
  const operationsL2CheckerActions = [
    AppStatus.OPS_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L3_OPS,
  ];
  const operationsL3CheckerActions = [
    AppStatus.OPS_APPROVED,
    AppStatus.REJECTED,
  ];
  const collectionCheckerActions = [
    AppStatus.COLLECTION_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L1_COLLECTION,
  ];
  const collectionL1CheckerActions = [
    AppStatus.COLLECTION_APPROVED,
    AppStatus.REJECTED,
    AppStatus.DEVIATION_L2_COLLECTION,
  ];
  const collectionL2CheckerActions = [
    AppStatus.COLLECTION_APPROVED,
    AppStatus.REJECTED,
  ];
  let allowedActions: AppStatus[] = [];
  const userTypes = Array.isArray(user.userType) ? user.userType : [user.userType];
  if (userTypes.includes(UserType.SALES_CHECKER)) allowedActions = salesCheckerActions;
  if (userTypes.includes(UserType.SALES_L1_CHECKER)) allowedActions = salesL1CheckerActions;
  if (userTypes.includes(UserType.SALES_L2_CHECKER)) allowedActions = salesL2CheckerActions;
  if (userTypes.includes(UserType.SALES_L3_CHECKER)) allowedActions = salesL3CheckerActions;
  if (userTypes.includes(UserType.SALES_L4_CHECKER)) allowedActions = salesL4CheckerActions;
  if (userTypes.includes(UserType.SALES_L5_CHECKER)) allowedActions = salesL5CheckerActions;
  if (userTypes.includes(UserType.CREDIT_CHECKER)) allowedActions = creditCheckerActions;
  if (userTypes.includes(UserType.CREDIT_L1_CHECKER)) allowedActions = creditL1CheckerActions;
  if (userTypes.includes(UserType.CREDIT_L2_CHECKER)) allowedActions = creditL2CheckerActions;
  if (userTypes.includes(UserType.CREDIT_L3_CHECKER)) allowedActions = creditL3CheckerActions;
  if (userTypes.includes(UserType.CREDIT_L4_CHECKER)) allowedActions = creditL4CheckerActions;
  if (userTypes.includes(UserType.CREDIT_L5_CHECKER)) allowedActions = creditL5CheckerActions;
  if (userTypes.includes(UserType.OPS_CHECKER)) allowedActions = operationsCheckerActions;
  if (userTypes.includes(UserType.OPS_L1_CHECKER)) allowedActions = operationsL1CheckerActions;
  if (userTypes.includes(UserType.OPS_L2_CHECKER)) allowedActions = operationsL2CheckerActions;
  if (userTypes.includes(UserType.OPS_L3_CHECKER)) allowedActions = operationsL3CheckerActions;
  if (userTypes.includes(UserType.AREA_COLLECTION_MANAGER)) allowedActions = collectionCheckerActions;
  if (userTypes.includes(UserType.NATIONAL_COLLECTION_HEAD)) allowedActions = collectionL1CheckerActions;
  if (userTypes.includes(UserType.OVERALL_COLLECTION_HEAD)) allowedActions = collectionL2CheckerActions;
  if (userTypes.includes(UserType.ADMIN)) allowedActions = Object.values(AppStatus);

  if (!allowedActions.includes(actionType)) {
    return NextResponse.json({ error: "Action not allowed for this user type" }, { status: 403 });
  }

  // Fetch previous application status for activity log
  const prevApp = await prisma.application.findUnique({ where: { id } });
  if (!prevApp) return NextResponse.json({ error: "Application not found" }, { status: 404 });

  // Update application status and reset followUp
  const application = await prisma.application.update({
    where: { id },
    data: {
      status: actionType,
      followUp: false // Reset followUp when status is updated
    },
  });

  // Add activity log
  await prisma.activityLog.create({
    data: {
      applicationId: id,
      from: prevApp.status,
      to: actionType,
      comment,
      performedBy: userId,
      performedAt: new Date(),
    },
  });

  return NextResponse.json({ application });
}
