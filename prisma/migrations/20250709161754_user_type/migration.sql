-- CreateEnum
CREATE TYPE "AppSource" AS ENUM ('website', 'app', 'default');

-- CreateEnum
CREATE TYPE "LoanType" AS ENUM ('GOLD_LOAN', 'HOME_LOAN', 'BUSINESS_LOAN', 'PERSONAL_LOAN', 'LOAN_AGAINST_SECURITIES', 'LOAN_AGAINST_PROPERTY', 'TOTO_LOAN', 'CE_LOAN', 'CV_LOAN', 'AUTO_LOAN', 'ADVANCE_SALARY', 'INVOICE', 'GROUP_LOAN', 'OTHER');

-- CreateEnum
CREATE TYPE "AppStatus" AS ENUM ('DRAFT', 'FORM_SUBMITTED', 'L0_SALES', 'DEVIATION_L1_SALES', 'DEVIATION_L2_SALES', 'DEVIATION_L3_SALES', 'DEVIATION_L4_SALES', 'DEVIATION_L5_SALES', 'SALES_APPROVED', 'CREDIT_FILLED', 'L0_CREDIT', 'DEVIATION_L1_CREDIT', 'DEVIATION_L2_CREDIT', 'DEVIATION_L3_CREDIT', 'DEVIATION_L4_CREDIT', 'DEVIATION_L5_CREDIT', 'CREDIT_APPROVED', 'OPS_FILLED', 'OPS_APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "UserType" AS ENUM ('ADMIN', 'SALES_MAKER', 'SALES_CHECKER', 'SALES_L1_CHECKER', 'SALES_L2_CHECKER', 'SALES_L3_CHECKER', 'SALES_L4_CHECKER', 'SALES_L5_CHECKER', 'CREDIT_MAKER', 'CREDIT_CHECKER', 'CREDIT_L1_CHECKER', 'CREDIT_L2_CHECKER', 'CREDIT_L3_CHECKER', 'CREDIT_L4_CHECKER', 'CREDIT_L5_CHECKER', 'OPS_MAKER', 'OPS_CHECKER');

-- CreateEnum
CREATE TYPE "Availability" AS ENUM ('ACTIVE', 'NOT_ACTIVE');

-- CreateTable
CREATE TABLE "Customer" (
    "id" TEXT NOT NULL,
    "custId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "address" TEXT,
    "pincode" TEXT NOT NULL,
    "aadharNumber" TEXT,
    "panNumber" TEXT,
    "panUrl" TEXT,
    "aadharUrl" TEXT,
    "kycVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Application" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "tempAppId" TEXT,
    "appId" TEXT,
    "pincode" TEXT NOT NULL,
    "loanType" "LoanType" NOT NULL,
    "acId" TEXT,
    "agId" TEXT,
    "employeeId" TEXT,
    "appSource" "AppSource" NOT NULL DEFAULT 'default',
    "status" "AppStatus" NOT NULL DEFAULT 'DRAFT',
    "followUp" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "CibilUrl" TEXT,
    "Cibil" TEXT,
    "ComercialCibilUrl" TEXT,
    "ComercialCibil" TEXT,
    "FinancialAnalyserUrl" TEXT,
    "FinancialAnalyser" TEXT,
    "BankStatementUrl" TEXT,
    "BankStatement" TEXT,
    "ValuationUrl" TEXT,
    "Valuation" TEXT,
    "Other1Url" TEXT,
    "Other1" TEXT,
    "Other2Url" TEXT,
    "Other2" TEXT,
    "Other3Url" TEXT,
    "Other3" TEXT,
    "Other4Url" TEXT,
    "Other4" TEXT,
    "Other5Url" TEXT,
    "Other5" TEXT,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KycModule" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "loanAmount" DOUBLE PRECISION,
    "loanPurpose" TEXT,
    "firstName" TEXT,
    "middleName" TEXT,
    "lastName" TEXT,
    "aadhar" TEXT,
    "voterId" TEXT,
    "mobile" TEXT,
    "email" TEXT,
    "DOB" TIMESTAMP(3),
    "pan" TEXT,
    "otherDoc" TEXT,
    "gender" TEXT,
    "religion" TEXT,
    "education" TEXT,
    "maritalStatus" TEXT,
    "fatherName" TEXT,
    "motherName" TEXT,
    "spouseName" TEXT,
    "numberOfFamilyMembers" INTEGER,
    "residentialStatus" TEXT,
    "visaNo" TEXT,
    "visaIssueDate" TIMESTAMP(3),
    "currentAddress" TEXT,
    "currentLandmark" TEXT,
    "currentPincode" TEXT,
    "currentCity" TEXT,
    "currentDistrict" TEXT,
    "currentState" TEXT,
    "currentCountry" TEXT,
    "currentResidentialType" TEXT,
    "currentResidingInMonths" INTEGER,
    "sameAsPermanent" TEXT,
    "permanentAddress" TEXT,
    "permanentLandmark" TEXT,
    "permanentPincode" TEXT,
    "permanentCity" TEXT,
    "permanentDistrict" TEXT,
    "permanentState" TEXT,
    "permanentCountry" TEXT,
    "permanentResidentialType" TEXT,
    "permanentResidingInMonths" INTEGER,
    "communicationAddressType" TEXT,
    "hasCoApplicantOrGuarantor" TEXT,
    "numberOfCoApplicants" INTEGER,
    "numberOfGuarantors" INTEGER,
    "coApplicants" JSONB,
    "guarantors" JSONB,
    "references" JSONB,
    "physicalSignatureVerification" BOOLEAN,

    CONSTRAINT "KycModule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GoldColleteralModule" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "numberOfJewelries" INTEGER,
    "jewelryItems" JSONB,
    "totalGrossWeight" DOUBLE PRECISION,
    "totalNetWeight" DOUBLE PRECISION,
    "totalValue" DOUBLE PRECISION,

    CONSTRAINT "GoldColleteralModule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HomeColleteralModule" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "propertyStatus" TEXT,
    "isJointProperty" TEXT,
    "propertyHolderName" TEXT,
    "propertyValue" DOUBLE PRECISION,
    "previousOwnerName" TEXT,
    "legalTechnicalFees" DOUBLE PRECISION,
    "reraNumber" TEXT,
    "saleTransactionCategory" TEXT,
    "builtUpArea" DOUBLE PRECISION,
    "carpetArea" DOUBLE PRECISION,
    "propertyAge" DOUBLE PRECISION,
    "location" TEXT,
    "buildingName" TEXT,
    "wingBlockNumber" TEXT,
    "floorFlatNumber" TEXT,
    "landmark" TEXT,
    "address" TEXT,
    "city" TEXT,
    "district" TEXT,
    "state" TEXT,
    "country" TEXT,
    "pincode" TEXT,
    "sourceOfMarginMoney" TEXT,
    "hasCollateral" BOOLEAN,
    "collateralType" TEXT,
    "collateralOwner" TEXT,
    "collateralDescription" TEXT,
    "collateralAddress" TEXT,
    "collateralLandmark" TEXT,
    "collateralPincode" TEXT,
    "collateralCity" TEXT,
    "collateralDistrict" TEXT,
    "collateralState" TEXT,
    "collateralCountry" TEXT,
    "collateralValue" DOUBLE PRECISION,
    "collateralLienValue" DOUBLE PRECISION,

    CONSTRAINT "HomeColleteralModule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LapColleteralModule" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "propertyType" TEXT,
    "propertyStatus" TEXT,
    "isJointProperty" TEXT,
    "propertyHolderName" TEXT,
    "propertyValue" DOUBLE PRECISION,
    "previousOwnerName" TEXT,
    "legalTechnicalFees" DOUBLE PRECISION,
    "reraNumber" TEXT,
    "saleTransactionCategory" TEXT,
    "builtUpArea" DOUBLE PRECISION,
    "carpetArea" DOUBLE PRECISION,
    "propertyAge" DOUBLE PRECISION,
    "location" TEXT,
    "buildingName" TEXT,
    "wingBlockNumber" TEXT,
    "floorFlatNumber" TEXT,
    "landmark" TEXT,
    "address" TEXT,
    "city" TEXT,
    "district" TEXT,
    "state" TEXT,
    "country" TEXT,
    "pincode" TEXT,
    "sourceOfMarginMoney" TEXT,
    "hasCollateral" BOOLEAN,
    "collateralType" TEXT,
    "collateralOwner" TEXT,
    "collateralDescription" TEXT,
    "collateralAddress" TEXT,
    "collateralLandmark" TEXT,
    "collateralPincode" TEXT,
    "collateralCity" TEXT,
    "collateralDistrict" TEXT,
    "collateralState" TEXT,
    "collateralCountry" TEXT,
    "collateralValue" DOUBLE PRECISION,
    "collateralLienValue" DOUBLE PRECISION,

    CONSTRAINT "LapColleteralModule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LasColleteralModule" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "securityType" TEXT,
    "totalValue" DOUBLE PRECISION,
    "collateralDescription" TEXT,

    CONSTRAINT "LasColleteralModule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinancialModule" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "householdIncome" DOUBLE PRECISION,
    "occupationType" TEXT,
    "workExperienceMonths" INTEGER,
    "currentWorkExperienceMonths" INTEGER,
    "industryType" TEXT,
    "organizationType" TEXT,
    "employmentType" TEXT,
    "monthlyNetSalary" DOUBLE PRECISION,
    "employerBusinessName" TEXT,
    "employerBusinessAddress" TEXT,
    "employerLandmark" TEXT,
    "employerPincode" TEXT,
    "employerCity" TEXT,
    "employerDistrict" TEXT,
    "employerState" TEXT,
    "employerCountry" TEXT,
    "employerTelephone" TEXT,
    "employerMobile" TEXT,
    "natureOfBusiness" TEXT,
    "netAnnualIncome" TEXT,
    "repaymentMode" TEXT,
    "salariedOrBusinessAccountHolderName" TEXT,
    "salariedOrBusinessAccountNo" TEXT,
    "salariedOrBusinessBankName" TEXT,
    "salariedOrBusinessBranchName" TEXT,
    "salariedOrBusinessIfscCode" TEXT,
    "salariedOrBusinessAccountType" TEXT,
    "additionalAccounts" JSONB,
    "accountNo" TEXT,
    "accountHolderName" TEXT,
    "bankName" TEXT,
    "branchName" TEXT,
    "accountType" TEXT,
    "ifscCode" TEXT,
    "siNachStartDate" TIMESTAMP(3),
    "numberOfTranches" INTEGER,
    "sellerBuilderName" TEXT,
    "sellerBuilderAccountNo" TEXT,
    "sellerBuilderAccountHolderName" TEXT,
    "sellerBuilderBankName" TEXT,
    "sellerBuilderBranchName" TEXT,
    "sellerBuilderIfscCode" TEXT,
    "hasExistingLoans" BOOLEAN,
    "existingLoanAccountNo" TEXT,
    "existingLoanBankName" TEXT,
    "existingLoanProductName" TEXT,
    "existingLoanSanctionedAmount" DOUBLE PRECISION,
    "existingLoanOutstanding" DOUBLE PRECISION,
    "existingLoanEMI" DOUBLE PRECISION,
    "isTakeover" BOOLEAN,
    "takeoverCompanyName" TEXT,
    "takeoverLoanAccountNo" TEXT,
    "takeoverProductName" TEXT,
    "takeoverSanctionedAmount" DOUBLE PRECISION,
    "takeoverPresentOutstanding" DOUBLE PRECISION,
    "takeoverEmiAmount" DOUBLE PRECISION,

    CONSTRAINT "FinancialModule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "mobile" TEXT,
    "userType" "UserType"[],
    "availability" "Availability" DEFAULT 'ACTIVE',
    "states" TEXT[],
    "cities" TEXT[],
    "branches" TEXT[],
    "pincodes" TEXT[],
    "managerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActivityLog" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "from" "AppStatus" NOT NULL,
    "to" "AppStatus" NOT NULL,
    "comment" TEXT,
    "date" TIMESTAMP(3),
    "performedBy" TEXT NOT NULL,
    "performedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActivityLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Customer_custId_key" ON "Customer"("custId");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_phone_key" ON "Customer"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_aadharNumber_key" ON "Customer"("aadharNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_panNumber_key" ON "Customer"("panNumber");

-- CreateIndex
CREATE INDEX "Customer_phone_idx" ON "Customer"("phone");

-- CreateIndex
CREATE INDEX "Customer_pincode_idx" ON "Customer"("pincode");

-- CreateIndex
CREATE INDEX "Customer_aadharNumber_idx" ON "Customer"("aadharNumber");

-- CreateIndex
CREATE INDEX "Customer_panNumber_idx" ON "Customer"("panNumber");

-- CreateIndex
CREATE INDEX "Customer_kycVerified_idx" ON "Customer"("kycVerified");

-- CreateIndex
CREATE INDEX "Customer_createdAt_idx" ON "Customer"("createdAt");

-- CreateIndex
CREATE INDEX "Customer_name_idx" ON "Customer"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Application_leadId_key" ON "Application"("leadId");

-- CreateIndex
CREATE UNIQUE INDEX "Application_tempAppId_key" ON "Application"("tempAppId");

-- CreateIndex
CREATE UNIQUE INDEX "Application_appId_key" ON "Application"("appId");

-- CreateIndex
CREATE INDEX "Application_customerId_idx" ON "Application"("customerId");

-- CreateIndex
CREATE INDEX "Application_status_idx" ON "Application"("status");

-- CreateIndex
CREATE INDEX "Application_loanType_idx" ON "Application"("loanType");

-- CreateIndex
CREATE INDEX "Application_pincode_idx" ON "Application"("pincode");

-- CreateIndex
CREATE INDEX "Application_employeeId_idx" ON "Application"("employeeId");

-- CreateIndex
CREATE INDEX "Application_acId_idx" ON "Application"("acId");

-- CreateIndex
CREATE INDEX "Application_agId_idx" ON "Application"("agId");

-- CreateIndex
CREATE INDEX "Application_createdAt_idx" ON "Application"("createdAt");

-- CreateIndex
CREATE INDEX "Application_updatedAt_idx" ON "Application"("updatedAt");

-- CreateIndex
CREATE INDEX "Application_followUp_idx" ON "Application"("followUp");

-- CreateIndex
CREATE INDEX "Application_appSource_idx" ON "Application"("appSource");

-- CreateIndex
CREATE INDEX "Application_status_loanType_idx" ON "Application"("status", "loanType");

-- CreateIndex
CREATE INDEX "Application_status_employeeId_idx" ON "Application"("status", "employeeId");

-- CreateIndex
CREATE INDEX "Application_createdAt_status_idx" ON "Application"("createdAt", "status");

-- CreateIndex
CREATE UNIQUE INDEX "KycModule_applicationId_key" ON "KycModule"("applicationId");

-- CreateIndex
CREATE INDEX "KycModule_aadhar_idx" ON "KycModule"("aadhar");

-- CreateIndex
CREATE INDEX "KycModule_pan_idx" ON "KycModule"("pan");

-- CreateIndex
CREATE INDEX "KycModule_mobile_idx" ON "KycModule"("mobile");

-- CreateIndex
CREATE INDEX "KycModule_DOB_idx" ON "KycModule"("DOB");

-- CreateIndex
CREATE INDEX "KycModule_currentPincode_idx" ON "KycModule"("currentPincode");

-- CreateIndex
CREATE INDEX "KycModule_permanentPincode_idx" ON "KycModule"("permanentPincode");

-- CreateIndex
CREATE INDEX "KycModule_currentState_idx" ON "KycModule"("currentState");

-- CreateIndex
CREATE INDEX "KycModule_permanentState_idx" ON "KycModule"("permanentState");

-- CreateIndex
CREATE UNIQUE INDEX "GoldColleteralModule_applicationId_key" ON "GoldColleteralModule"("applicationId");

-- CreateIndex
CREATE INDEX "GoldColleteralModule_totalValue_idx" ON "GoldColleteralModule"("totalValue");

-- CreateIndex
CREATE INDEX "GoldColleteralModule_numberOfJewelries_idx" ON "GoldColleteralModule"("numberOfJewelries");

-- CreateIndex
CREATE UNIQUE INDEX "HomeColleteralModule_applicationId_key" ON "HomeColleteralModule"("applicationId");

-- CreateIndex
CREATE INDEX "HomeColleteralModule_propertyValue_idx" ON "HomeColleteralModule"("propertyValue");

-- CreateIndex
CREATE INDEX "HomeColleteralModule_pincode_idx" ON "HomeColleteralModule"("pincode");

-- CreateIndex
CREATE INDEX "HomeColleteralModule_city_idx" ON "HomeColleteralModule"("city");

-- CreateIndex
CREATE INDEX "HomeColleteralModule_state_idx" ON "HomeColleteralModule"("state");

-- CreateIndex
CREATE INDEX "HomeColleteralModule_propertyStatus_idx" ON "HomeColleteralModule"("propertyStatus");

-- CreateIndex
CREATE INDEX "HomeColleteralModule_collateralValue_idx" ON "HomeColleteralModule"("collateralValue");

-- CreateIndex
CREATE UNIQUE INDEX "LapColleteralModule_applicationId_key" ON "LapColleteralModule"("applicationId");

-- CreateIndex
CREATE INDEX "LapColleteralModule_propertyValue_idx" ON "LapColleteralModule"("propertyValue");

-- CreateIndex
CREATE INDEX "LapColleteralModule_pincode_idx" ON "LapColleteralModule"("pincode");

-- CreateIndex
CREATE INDEX "LapColleteralModule_city_idx" ON "LapColleteralModule"("city");

-- CreateIndex
CREATE INDEX "LapColleteralModule_state_idx" ON "LapColleteralModule"("state");

-- CreateIndex
CREATE INDEX "LapColleteralModule_propertyType_idx" ON "LapColleteralModule"("propertyType");

-- CreateIndex
CREATE INDEX "LapColleteralModule_propertyStatus_idx" ON "LapColleteralModule"("propertyStatus");

-- CreateIndex
CREATE INDEX "LapColleteralModule_collateralValue_idx" ON "LapColleteralModule"("collateralValue");

-- CreateIndex
CREATE UNIQUE INDEX "LasColleteralModule_applicationId_key" ON "LasColleteralModule"("applicationId");

-- CreateIndex
CREATE INDEX "LasColleteralModule_totalValue_idx" ON "LasColleteralModule"("totalValue");

-- CreateIndex
CREATE INDEX "LasColleteralModule_securityType_idx" ON "LasColleteralModule"("securityType");

-- CreateIndex
CREATE UNIQUE INDEX "FinancialModule_applicationId_key" ON "FinancialModule"("applicationId");

-- CreateIndex
CREATE INDEX "FinancialModule_householdIncome_idx" ON "FinancialModule"("householdIncome");

-- CreateIndex
CREATE INDEX "FinancialModule_occupationType_idx" ON "FinancialModule"("occupationType");

-- CreateIndex
CREATE INDEX "FinancialModule_employmentType_idx" ON "FinancialModule"("employmentType");

-- CreateIndex
CREATE INDEX "FinancialModule_monthlyNetSalary_idx" ON "FinancialModule"("monthlyNetSalary");

-- CreateIndex
CREATE INDEX "FinancialModule_employerPincode_idx" ON "FinancialModule"("employerPincode");

-- CreateIndex
CREATE INDEX "FinancialModule_employerState_idx" ON "FinancialModule"("employerState");

-- CreateIndex
CREATE INDEX "FinancialModule_hasExistingLoans_idx" ON "FinancialModule"("hasExistingLoans");

-- CreateIndex
CREATE INDEX "FinancialModule_isTakeover_idx" ON "FinancialModule"("isTakeover");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE INDEX "User_availability_idx" ON "User"("availability");

-- CreateIndex
CREATE INDEX "User_managerId_idx" ON "User"("managerId");

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");

-- CreateIndex
CREATE INDEX "User_states_idx" ON "User"("states");

-- CreateIndex
CREATE INDEX "User_cities_idx" ON "User"("cities");

-- CreateIndex
CREATE INDEX "User_pincodes_idx" ON "User"("pincodes");

-- CreateIndex
CREATE INDEX "ActivityLog_applicationId_idx" ON "ActivityLog"("applicationId");

-- CreateIndex
CREATE INDEX "ActivityLog_performedAt_idx" ON "ActivityLog"("performedAt");

-- CreateIndex
CREATE INDEX "ActivityLog_from_idx" ON "ActivityLog"("from");

-- CreateIndex
CREATE INDEX "ActivityLog_to_idx" ON "ActivityLog"("to");

-- CreateIndex
CREATE INDEX "ActivityLog_performedBy_idx" ON "ActivityLog"("performedBy");

-- CreateIndex
CREATE INDEX "ActivityLog_applicationId_performedAt_idx" ON "ActivityLog"("applicationId", "performedAt");

-- CreateIndex
CREATE INDEX "ActivityLog_from_to_idx" ON "ActivityLog"("from", "to");

-- CreateIndex
CREATE INDEX "ActivityLog_performedAt_performedBy_idx" ON "ActivityLog"("performedAt", "performedBy");

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KycModule" ADD CONSTRAINT "KycModule_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GoldColleteralModule" ADD CONSTRAINT "GoldColleteralModule_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HomeColleteralModule" ADD CONSTRAINT "HomeColleteralModule_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LapColleteralModule" ADD CONSTRAINT "LapColleteralModule_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LasColleteralModule" ADD CONSTRAINT "LasColleteralModule_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FinancialModule" ADD CONSTRAINT "FinancialModule_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityLog" ADD CONSTRAINT "ActivityLog_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
