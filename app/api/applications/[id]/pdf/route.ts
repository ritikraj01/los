import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import type { Customer, Application, ActivityLog } from "@prisma/client";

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

        // Fetch activity log
        const activityLog = await prisma.activityLog.findMany({
            where: { applicationId: params.id },
            orderBy: { performedAt: "desc" },
        });

        // Inline generateHTML function (from user-provided code)
        const generateHTML = (
            customer: Customer,
            user: any,
            application: Application,
            activityLog: ActivityLog[],
            kycModule: any,
            financialModule: any,
            goldModule: any
        ): string => {
            console.log(
                "new formatted date:",
                kycModule?.DOB
                    ? new Date(kycModule.DOB).toLocaleDateString("en-IN")
                    : "Missing"
            );
            console.log("kycModule.DOB:", kycModule?.DOB);

            //for customer schema data
            const customerDetails = [
                { label: "Customer ID", value: customer?.custId },
                { label: "Customer Name", value: customer?.name },
                { label: "Phone", value: customer?.phone },
                { label: "Pincode", value: customer?.pincode },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Aadhar Number", value: customer?.aadharNumber },
                        { label: "PAN Number", value: customer?.panNumber },
                    ],
                },
            ];

            //for application schema data
            const applicationDetails = [
                { label: "Lead Id", value: application?.leadId },
                { label: "Customer Id", value: application?.customerId },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Temporary Application Id", value: application?.tempAppId },
                        { label: "Application Id", value: application?.appId },
                    ],
                },
                { label: "Loan Type", value: application?.loanType },
                { label: "Status", value: application?.status },
            ];

            //for collateral schema  table
            const collateral = [
                { label: "Application Id", value: goldModule?.applicationId },
                { label: "Number of Jewelries", value: goldModule?.numberOfJewelries },
                ...(
                    (goldModule?.jewelryItems as any[] | undefined)?.map((item, index: number) => [
                        {
                            isCustomRow: true,
                            cols: [
                                { label: `Jewelry ${index + 1} Type`, value: item.type },
                                { label: `Jewelry ${index + 1} Weight`, value: item.weight },
                            ],
                        },
                    ]) ?? []
                ).flat(),
                { label: "Total Gross Weight", value: goldModule?.totalGrossWeight },
                { label: "Total Net Weight", value: goldModule?.totalNetWeight },
                { label: "Total Value", value: goldModule?.totalValue },
            ];

            //for kycDetails table
            const kycDetails = [
                { label: "Application Id", value: kycModule?.applicationId },

                { label: "Loan Amount", value: kycModule?.loanAmount },
                { label: "Loan Purpose", value: kycModule?.loanPurpose },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "First Name", value: kycModule?.firstName },
                        { label: "Middle Name", value: kycModule?.middleName },
                        { label: "Last Name", value: kycModule?.lastName },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Aadhar Id", value: kycModule?.aadhar },
                        { label: "Voter Id", value: kycModule?.voterId },
                        { label: "Pan No", value: kycModule?.pan },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Mobile", value: kycModule?.mobile },
                        { label: "Email", value: kycModule?.email },
                    ],
                },
                {
                    label: "Date of Birth",
                    value:
                        kycModule?.DOB && !isNaN(new Date(kycModule?.DOB).getTime())
                            ? new Date(kycModule?.DOB).toLocaleDateString("en-IN", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })
                            : "Not Provided",
                },

                { label: "Other Doc", value: kycModule?.otherDoc },
                { label: "Education", value: kycModule?.education },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Gender", value: kycModule?.gender },
                        { label: "Religion", value: kycModule?.religion },
                        { label: "Marital Status", value: kycModule?.maritalStatus },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Father Name", value: kycModule?.fatherName },
                        { label: "Mother Name", value: kycModule?.motherName },
                        { label: "Spouse Name", value: kycModule?.spouseName },
                    ],
                },
                {
                    label: "Number of Family Members",
                    value: kycModule?.numberOfFamilyMembers,
                },
                { label: "Residential Status", value: kycModule?.residentialStatus },
                { label: "Visa No", value: kycModule?.visaNo },
                { label: "Vissa Issue Date", value: kycModule?.visaIssueDate },
                { label: "Current Address", value: kycModule?.currentAddress },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Current Landmark", value: kycModule?.currentLandmark },
                        { label: "Current City", value: kycModule?.currentCity },
                        { label: "Current Pincode", value: kycModule?.currentPincode },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Current District", value: kycModule?.currentDistrict },
                        { label: "Current State", value: kycModule?.currentState },
                        { label: "Current Country", value: kycModule?.currentCountry },
                    ],
                },
                {
                    label: "Current Residential Type",
                    value: kycModule?.currentResidentialType,
                },
                {
                    label: "Current Residing in years",
                    value: kycModule?.currentResidingInMonths,
                },
                { label: "Same as Permanent", value: kycModule?.sameAsPermanent },
                { label: "Permanent Address", value: kycModule?.permanentAddress },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Permanent Landmark", value: kycModule?.permanentLandmark },
                        { label: "Permanent City", value: kycModule?.permanentCity },
                        { label: "Permanent Pincode", value: kycModule?.permanentPincode },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Permanent District", value: kycModule?.permanentDistrict },
                        { label: "Permanent State", value: kycModule?.permanentState },
                        { label: "Permanent Country", value: kycModule?.permanentCountry },
                    ],
                },
                {
                    label: "Permanent Residential Type",
                    value: kycModule?.permanentResidentialType,
                },
                {
                    label: "Permanent Residing in years",
                    value: kycModule?.permanentResidingInMonths,
                },
                {
                    label: "Communication Address",
                    value: kycModule?.communicationAddressType,
                },
                {
                    isCustomRow: true,
                    cols: [
                        {
                            label: "Has Coapplicant or Guarantor",
                            value: kycModule?.hasCoApplicantOrGuarantor,
                        },
                        {
                            label: "Number of CoApplicants",
                            value: kycModule?.numberOfCoApplicants,
                        },
                        { label: "Number of Gurantors", value: kycModule?.numberOfGuarantors },
                    ],
                },
            ];

            //financialDetails
            const financialDetails = [
                { label: "Application id", value: financialModule?.applicationId },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Household Income", value: financialModule?.householdIncome },
                        { label: "Occupation Type", value: financialModule?.occupationType },
                        {
                            label: "Work Experience In Months",
                            value: financialModule?.workExperienceMonths,
                        },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Industry Type", value: financialModule?.industryType },
                        {
                            label: "Organisation Type",
                            value: financialModule?.organisationType,
                        },
                        { label: "Employment Type", value: financialModule?.employmentType },
                    ],
                },
                { label: "Monthly Net Salary", value: financialModule?.monthlyNetSalary },
                {
                    label: "Employer Business Name",
                    value: financialModule?.employerBusinessName,
                },
                {
                    label: "Employer Business Address",
                    value: financialModule?.employerBusinessAddress,
                },
                {
                    isCustomRow: true,
                    cols: [
                        {
                            label: "Employer Landmark",
                            value: financialModule?.employerLandmark,
                        },
                        { label: "Employer City", value: financialModule?.employerCity },
                        { label: "Employer Pincode", value: financialModule?.employerPincode },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        {
                            label: "Employer District",
                            value: financialModule?.employerDistrict,
                        },
                        { label: "Employer State", value: financialModule?.employerState },
                        { label: "Employer Country", value: financialModule?.employerCountry },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        {
                            label: "Employer Telephone",
                            value: financialModule?.employerTelephone,
                        },
                        { label: "Employer Mobile", value: financialModule?.employerMobile },
                    ],
                },
                { label: "Net Annual Income", value: financialModule?.netAnnualIncome },
                { label: "Repayment Mode", value: financialModule?.repaymentMode },
                {
                    isCustomRow: true,
                    cols: [
                        {
                            label: "Account Holder Name",
                            value: financialModule?.accountHolderName,
                        },
                        { label: "Account No", value: financialModule?.accountNo },
                        { label: "Account Type", value: financialModule?.accountType },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        { label: "Bank Name", value: financialModule?.bankName },
                        { label: "Branch Name", value: financialModule?.branchName },
                        { label: "IFSC Code", value: financialModule?.ifscCode },
                    ],
                },
                { label: "Si Nach Start Date", value: financialModule?.siNachStartDate },
                { label: "Number Of Tranches", value: financialModule?.numberOfTranches },
                { label: "Seller Builder Name", value: financialModule?.sellerBuilderName },
                {
                    isCustomRow: true,
                    cols: [
                        {
                            label: "Seller Builder Account Holder Name",
                            value: financialModule?.sellerBuilderAccountHolderName,
                        },
                        {
                            label: "Seller Builder Account No",
                            value: financialModule?.sellerBuilderAccountNo,
                        },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        {
                            label: "Seller Builder Bank Name",
                            value: financialModule?.sellerBuilderBankName,
                        },
                        {
                            label: "Seller Builder Branch Name",
                            value: financialModule?.sellerBuilderBranchName,
                        },
                        {
                            label: "Seller Builder IFSC Code",
                            value: financialModule?.sellerBuilderIfscCode,
                        },
                    ],
                },
                {
                    isCustomRow: true,
                    cols: [
                        {
                            label: "Has Existing Loans",
                            value: financialModule?.hasExistingLoans,
                        },
                        {
                            label: "Existing Loan Account No",
                            value: financialModule?.existingLoanAccountNo,
                        },
                        {
                            label: "Existing Loan Bank Name",
                            value: financialModule?.existingLoanBankName,
                        },
                    ],
                },
                {
                    label: "Existing Loan Production Name",
                    value: financialModule?.existingLoanProductName,
                },
                {
                    isCustomRow: true,
                    cols: [
                        {
                            label: "Existing Loan Sanctioned Amount",
                            value: financialModule?.existingLoanSanctionedAmount,
                        },
                        {
                            label: "Existing Loan Outstanding",
                            value: financialModule?.existingLoanOutstanding,
                        },
                        { label: "Existing Loan Emi", value: financialModule?.existingLoanEMI },
                    ],
                },
            ];

            //adding a common font size
            const textFontSize = "10px";

            //for customer table rows
            const customerTableRows = customerDetails
                .map((item, index) => {
                    if (item.isCustomRow) {
                        return `
            <tr class="${index % 2 === 0 ? "bg-gray-200" : ""}">
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.cols[0].label
                            }</td>
              <td class="px-1 text-black">:</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.cols[0].value ?? ""
                            }</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.cols[1].label
                            }</td>
              <td class="px-1 text-black">:</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.cols[1].value ?? ""
                            }</td>
            </tr>`;
                    } else {
                        return `
            <tr class="${index % 2 === 0 ? "bg-gray-200" : ""}">
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.label
                            }</td>
              <td class="px-1 text-black">:</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black" colspan="4">${item.value ?? ""
                            }</td>
                    </tr>`;
                    }
                })
                .join("");

            //for application table rows
            const applicationTableRows = applicationDetails
                .map((item, index) => {
                    if (item.isCustomRow) {
                        return `
            <tr class="${index % 2 === 0 ? "bg-gray-200" : ""}">
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.cols[0].label
                            }</td>
              <td class="px-1 text-black">:</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.cols[0].value ?? ""
                            }</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.cols[1].label
                            }</td>
              <td class="px-1 text-black">:</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.cols[1].value ?? ""
                            }</td>
            </tr>`;
                    } else {
                        return `
            <tr class="${index % 2 === 0 ? "bg-gray-200" : ""}">
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.label
                            }</td>
              <td class="px-1 text-black">:</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black" colspan="4">${item.value ?? ""
                            }</td>
                    </tr>`;
                    }
                })
                .join("");

            //for collateral table rows
            const collateralTableRows = collateral
                .map((item, index) => {
                    if ('isCustomRow' in item && item.isCustomRow) {
                        const cols = item.cols
                            .map(
                                (col: { label: string; value: string }) => `
            <td class="px-2 py-1 text-[${textFontSize}] text-black">${col.label}</td>
            <td class="px-1 text-black">:</td>
            <td class="px-2 py-1 text-[${textFontSize}] text-black">${col.value ?? ""}</td>
          `
                            )
                            .join("");
                        return `<tr class="${index % 2 === 0 ? "bg-gray-200" : ""}">${cols}</tr>`;
                    } else {
                        const simpleItem = item as { label: string; value: any };
                        return `
            <tr class="${index % 2 === 0 ? "bg-gray-200" : ""}">
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${simpleItem.label}</td>
              <td class="px-1 text-black">:</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black" colspan="7">${simpleItem.value ?? ""}</td>
            </tr>`;
                    }
                })
                .join("");

            //for kycDetails table rows
            const kycTableRows = kycDetails
                .map((item, index) => {
                    if (item.isCustomRow) {
                        const cols = item.cols
                            .map(
                                (col: { label: string; value: string }) => `
            <td class="px-2 py-1 text-[${textFontSize}] text-black">${col.label
                                    }</td>
            <td class="px-1 text-black">:</td>
            <td class="px-2 py-1 text-[${textFontSize}] text-black">${col.value ?? ""
                                    }</td>
          `
                            )
                            .join("");

                        return `<tr class="$${index % 2 === 0 ? "bg-gray-200" : ""
                            }">${cols}</tr>`;
                    } else {
                        return `
            <tr class="${index % 2 === 0 ? "bg-gray-200" : ""}">
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.label
                            }</td>
              <td class="px-1 text-black">:</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black" colspan="7">${item.value ?? ""
                            }</td>
                    </tr>`;
                    }
                })
                .join("");

            //for financialDetails table rows
            const financialTableRows = financialDetails
                .map((item, index) => {
                    if (item.isCustomRow) {
                        const cols = item.cols
                            .map(
                                (col: { label: string; value: string }) => `
            <td class="px-2 py-1 text-[${textFontSize}] text-black">${col.label
                                    }</td>
            <td class="px-1 text-black">:</td>
            <td class="px-2 py-1 text-[${textFontSize}] text-black">${col.value ?? ""
                                    }</td>
          `
                            )
                            .join("");

                        return `<tr class="$${index % 2 === 0 ? "bg-gray-200" : ""
                            }">${cols}</tr>`;
                    } else {
                        return `
            <tr class="${index % 2 === 0 ? "bg-gray-200" : ""}">
              <td class="px-2 py-1 text-[${textFontSize}] text-black">${item.label
                            }</td>
              <td class="px-1 text-black">:</td>
              <td class="px-2 py-1 text-[${textFontSize}] text-black" colspan="7">${item.value ?? ""
                            }</td>
                    </tr>`;
                    }
                })
                .join("");

            return `
        <html>
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body class="px-8 py-2 space-y-4">
        <h3 class="text-2xl text-center font-bold mb-4">Loan Details</h3>
        <div class="grid grid-cols-4 gap-2">
          <div class="col-span-2">
            <div class="mb-2">
              <h3 class="text-md font-bold mb-2">Customer Details</h3>
              <table class="border border-black w-full">
                <tbody>
                  ${customerTableRows}
                </tbody>
              </table>
            </div>
          </div>
          <div class="col-span-2">
            <div class="mb-2">
              <h3 class="text-md font-bold mb-2">Application Details</h3>
              <table class="border border-black w-full">
                <tbody>
                  ${applicationTableRows}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-1">
          <div class="col-span-1">
            <div class="mb-2">
              <h3 class="text-md font-bold mb-2">KYC Details</h3>
              <table class="border border-black w-full">
                <tbody>
                  ${kycTableRows}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div style="page-break-before: always;"></div>
        <div class="grid grid-cols-1">
          <div class="col-span-1">
            <div class="mb-2">
              <h3 class="text-md font-bold mb-2">Financial Details</h3>
              <table class="border border-black w-full">
                <tbody>
                  ${financialTableRows}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-1">
          <div class="col-span-1">
            <div class="mb-2">
              <h3 class="text-md font-bold mb-2">Collateral Details</h3>
              <table class="border border-black w-full">
                <tbody>
                  ${collateralTableRows}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </body>
    </html>
      `;
        };
        const html = generateHTML(
            application.customer,
            null,
            application,
            activityLog,
            application.kycModule,
            application.financialModule,
            application.GoldColleteralModule
        );
        return new NextResponse(html, {
            status: 200,
            headers: { "Content-Type": "text/html" },
        });
    } catch (error) {
        console.error("Error fetching application:", error);
        return NextResponse.json(
            { error: "Failed to fetch application" },
            { status: 500 }
        );
    }
} 