import * as z from 'zod';

export const accountDetailsSchema = z.object({
    // Employment and Income Details
    householdIncome: z.coerce.number().optional(),
    occupationType: z.enum([
        'Salaried',
        'Self-Employed Professional (Doctor/Engr/Architect/CA)',
        'Self-Employed Professional Other Than Doctor/Engr/Architect/CA',
        'Business',
        'Agriculturist',
        'Retired',
        'Pensioner',
        'Student',
        'Home Maker',
        'Unemployed',
    ]),
    currentWorkExperienceMonths: z.coerce.number().min(0, "Current work experience must be a positive number"),
    workExperienceMonths: z.coerce.number().min(0, "Total work experience must be a positive number"),
    currentEmployerName: z.string().optional(),
    industryType: z.enum([
        'Manufacturing',
        'Trader',
        'Service Provider',
        'Job Works',
        'Contractor',
        'Agriculture',
    ]).optional(),
    organizationType: z.enum([
        'Central Govt.',
        'State Govt',
        'Pvt Sector',
        'Public Sector Units',
        'Defense',
        'Corporate',
        'Other Institution',
    ]).optional(),
    employmentType: z.enum([
        'Permanent',
        'Contractual',
        'Petainership',
        'Part time',
    ]).optional(),
    monthlyNetSalary: z.coerce.number().min(0, "Monthly net salary must be a positive number"),
    employerBusinessName: z.string().refine((val) => val.trim() !== "", {
        message: "Employer business name is required",
    }),
    employerBusinessAddress: z.string().refine((val) => val.trim() !== "", {
        message: "Employer business address is required",
    }),
    employerLandmark: z.string().optional(),
    employerPincode: z.string().min(6, "Pincode must be 6 digits").max(6, "Pincode must be 6 digits"),
    employerCity: z.string().refine((val) => val.trim() !== "", {
        message: "Employer city is required",
    }),
    employerDistrict: z.string().refine((val) => val.trim() !== "", {
        message: "Employer district is required",
    }),
    employerState: z.string().refine((val) => val.trim() !== "", {
        message: "Employer state is required",
    }),
    employerCountry: z.string().refine((val) => val.trim() !== "", {
        message: "Employer country is required",
    }),
    employerTelephone: z.string().optional(),
    employerMobile: z.string().min(10, "Mobile number must be at least 10 digits"),
    netAnnualIncome: z.enum([
        '1,00,000-3,00,000',
        '3,00,000-5,00,000',
        '5,00,000-10,00,000',
        '10,00,000-25,00,000',
        '25,00,000 and above',
    ]).optional(),
    natureOfBusiness: z.string().optional(),
    // banking details
    repaymentMode: z.enum(['Standing Instruction', 'NACH', 'PDC']).optional(),
    salariedOrBusinessAccountHolderName: z.string().refine((val) => val.trim() !== "", {
        message: "Account holder name is required",
    }),
    salariedOrBusinessAccountNo: z.string().refine((val) => val.trim() !== "", {
        message: "Account number is required",
    }),
    salariedOrBusinessBankName: z.string().refine((val) => val.trim() !== "", {
        message: "Bank name is required",
    }),
    salariedOrBusinessBranchName: z.string().refine((val) => val.trim() !== "", {
        message: "Branch name is required",
    }),
    salariedOrBusinessIfscCode: z.string().min(11, "IFSC code must be 11 characters").max(11, "IFSC code must be 11 characters"),
    salariedOrBusinessAccountType: z.enum(['Savings', 'Current', 'Overdraft']).optional(),
    additionalAccounts: z.array(z.object({
        accountNo: z.string().min(1, "Account number is required"),
        accountHolderName: z.string().min(1, "Account holder name is required"),
        bankName: z.string().min(1, "Bank name is required"),
        branchName: z.string().min(1, "Branch name is required"),
        accountType: z.enum(['Savings', 'Current', 'Overdraft']),
    })).optional(),
    accountNo: z.string().min(1, "Account number is required"),
    accountHolderName: z.string().min(1, "Account holder name is required"),
    bankName: z.string().min(1, "Bank name is required"),
    branchName: z.string().min(1, "Branch name is required"),
    accountType: z.enum(['Savings', 'Current', 'Overdraft']),
    ifscCode: z.string().min(11, "IFSC code must be 11 characters"),
    siNachStartDate: z.coerce.date().optional(),
    numberOfTranches: z.coerce.number().optional(),
    // seller builder details
    sellerBuilderName: z.string().optional(),
    sellerBuilderAccountNo: z.string().optional(),
    sellerBuilderAccountHolderName: z.string().optional(),
    sellerBuilderBankName: z.string().optional(),
    sellerBuilderBranchName: z.string().optional(),
    sellerBuilderIfscCode: z.string().optional(),

    hasExistingLoans: z.boolean().optional(),
    existingLoanAccountNo: z.string().optional(),
    existingLoanBankName: z.string().optional(),
    existingLoanProductName: z.string().optional(),
    existingLoanSanctionedAmount: z.coerce.number().optional(),
    existingLoanOutstanding: z.coerce.number().optional(),
    existingLoanEMI: z.coerce.number().optional(),

    // Takeover Details
    isTakeover: z.boolean().default(false),
    takeoverCompanyName: z.string().optional(),
    takeoverLoanAccountNo: z.string().optional(),
    takeoverProductName: z.string().optional(),
    takeoverSanctionedAmount: z.coerce.number().optional(),
    takeoverPresentOutstanding: z.coerce.number().optional(),
    takeoverEmiAmount: z.coerce.number().optional(),
});

export const defaultAccountDetails = {
    householdIncome: 0,
    occupationType: 'Salaried' as const,
    workExperienceMonths: 0,
    currentWorkExperienceMonths: 0,
    industryType: 'Manufacturing' as const,
    organizationType: 'Central Govt.' as const,
    employmentType: 'Permanent' as const,
    monthlyNetSalary: 0,
    employerBusinessName: '',
    employerBusinessAddress: '',
    employerLandmark: '',
    employerPincode: '',
    employerCity: '',
    employerDistrict: '',
    employerState: '',
    employerCountry: '',
    employerTelephone: '',
    employerMobile: '',
    netAnnualIncome: '1,00,000-3,00,000' as const,
    natureOfBusiness: '',
    repaymentMode: 'Standing Instruction' as const,
    accountNo: '',
    accountHolderName: '',
    bankName: '',
    branchName: '',
    accountType: 'Savings' as const,
    ifscCode: '',
    salariedOrBusinessAccountHolderName: '',
    salariedOrBusinessAccountNo: '',
    salariedOrBusinessBankName: '',
    salariedOrBusinessBranchName: '',
    salariedOrBusinessIfscCode: '',
    salariedOrBusinessAccountType: 'Savings' as const,
    additionalAccounts: [],
    siNachStartDate: undefined,
    numberOfTranches: 0,
    sellerBuilderName: '',
    sellerBuilderAccountNo: '',
    sellerBuilderAccountHolderName: '',
    sellerBuilderBankName: '',
    sellerBuilderBranchName: '',
    sellerBuilderIfscCode: '',
    hasExistingLoans: false,
    existingLoanAccountNo: '',
    existingLoanBankName: '',
    existingLoanProductName: '',
    existingLoanSanctionedAmount: 0,
    existingLoanOutstanding: 0,
    existingLoanEMI: 0,

    // Takeover Details
    isTakeover: false,
    takeoverCompanyName: '',
    takeoverLoanAccountNo: '',
    takeoverProductName: '',
    takeoverSanctionedAmount: 0,
    takeoverPresentOutstanding: 0,
    takeoverEmiAmount: 0,
};

// const referenceSchema = z.object({
//     name: z.string().refine((val) => val.trim() !== "", {
//         message: "Name is required",
//     }),
//     address: z.string().refine((val) => val.trim() !== "", {
//         message: "Address is required",
//     }),
//     mobile: z.string().refine((val) => val.trim() !== "", {
//         message: "Mobile number is required",
//     }),
//     email: z.string().optional(),
//     relationship: z.string().refine((val) => val.trim() !== "", {
//         message: "Relationship is required",
//     }),
// });

export const personalDetailsSchema = z.object({
    // Loan Details
    loanAmount: z.coerce.number().min(0, "Loan amount must be a positive number"),
    loanPurpose: z.string().refine((val) => val.trim() !== "", {
        message: "Loan purpose is required",
    }),

    // Basic Details
    firstName: z.string().refine((val) => val.trim() !== "", {
        message: "First name is required",
    }),
    middleName: z.string().optional(),
    lastName: z.string().refine((val) => val.trim() !== "", {
        message: "Last name is required",
    }),
    aadhar: z.string().refine((val) => val.trim() !== "", {
        message: "Aadhar number is required",
    }),
    voterId: z.string().optional(),
    mobile: z.string().refine((val) => val.trim() !== "", {
        message: "Mobile number is required",
    }),
    email: z.string().optional(),
    DOB: z.coerce.date({
        required_error: "Date of birth is required",
    }),
    pan: z.string().refine((val) => val.trim() !== "", {
        message: "PAN number is required",
    }),
    otherDoc: z.string().optional(),
    gender: z.enum(['Male', 'Female', 'Third Gender']).optional(),
    religion: z.string().refine((val) => val.trim() !== "", {
        message: "Religion is required",
    }),
    education: z.string().refine((val) => val.trim() !== "", {
        message: "Education is required",
    }),
    maritalStatus: z.enum(['Single', 'Married', 'Divorced', 'Widow']).optional(),
    fatherName: z.string().refine((val) => val.trim() !== "", {
        message: "Father name is required",
    }),
    motherName: z.string().refine((val) => val.trim() !== "", {
        message: "Mother name is required",
    }),
    spouseName: z.string().optional(),
    numberOfFamilyMembers: z.number().refine((val) => val > 0, {
        message: "Number of family members must be greater than 0",
    }),
    residentialStatus: z.enum(['Indian', 'Non-Resident Indian (NRI)']).optional(),
    visaNo: z.string().optional(),
    visaIssueDate: z.coerce.date().optional(),

    // Current Address
    currentAddress: z.string().refine((val) => val.trim() !== "", {
        message: "Current address is required",
    }),
    currentLandmark: z.string().optional(),
    currentPincode: z.string().min(6, "Pincode must be 6 digits").max(6, "Pincode must be 6 digits"),
    currentCity: z.string().refine((val) => val.trim() !== "", {
        message: "Current city is required",
    }),
    currentDistrict: z.string().refine((val) => val.trim() !== "", {
        message: "Current district is required",
    }),
    currentState: z.string().refine((val) => val.trim() !== "", {
        message: "Current state is required",
    }),
    currentCountry: z.string().refine((val) => val.trim() !== "", {
        message: "Current country is required",
    }),
    currentResidentialType: z.enum(['Rented', 'Company Lease', 'Owned', 'Parental House']).optional(),
    currentResidingInMonths: z.coerce.number().min(0, "Current Residing in years must be a positive number"),

    // Permanent Address
    sameAsPermanent: z.enum(['Yes', 'No']).refine((val) => val === 'Yes' || val === 'No', {
        message: "Please select an option",
    }),
    permanentAddress: z.string().refine((val) => val.trim() !== "", {
        message: "Permanent address is required",
    }),
    permanentLandmark: z.string().optional(),
    permanentPincode: z.string().min(6, "Pincode must be 6 digits").max(6, "Pincode must be 6 digits"),
    permanentCity: z.string().refine((val) => val.trim() !== "", {
        message: "Permanent city is required",
    }),
    permanentDistrict: z.string().refine((val) => val.trim() !== "", {
        message: "Permanent district is required",
    }),
    permanentState: z.string().refine((val) => val.trim() !== "", {
        message: "Permanent state is required",
    }),
    permanentCountry: z.string().refine((val) => val.trim() !== "", {
        message: "Permanent country is required",
    }),
    permanentResidentialType: z.enum(['Rented', 'Company Lease', 'Owned', 'Parental House']).optional(),
    permanentResidingInMonths: z.coerce.number().min(0, "Permanent Residing in years must be a positive number"),

    // Communication Address
    communicationAddressType: z.enum(['current', 'permanent']).refine((val) => val === 'current' || val === 'permanent', {
        message: "Please select an option",
    }),


    // Co-applicant/Guarantor
    hasCoApplicantOrGuarantor: z.enum(['none', 'coApplicant', 'guarantor', 'both']).refine((val) => val === 'none' || val === 'coApplicant' || val === 'guarantor' || val === 'both', {
        message: "Please select an option",
    }),
    numberOfCoApplicants: z.coerce.number().min(0, "Number of co-applicants must be a positive number"),
    numberOfGuarantors: z.coerce.number().min(0, "Number of guarantors must be a positive number"),
    coApplicants: z.array(z.object({
        // Same fields as personal details with same constraints
        firstName: z.string().refine((val) => val.trim() !== "", {
            message: "First name is required",
        }),
        middleName: z.string().optional(),
        lastName: z.string().refine((val) => val.trim() !== "", {
            message: "Last name is required",
        }),
        mobile: z.string().refine((val) => val.trim() !== "", {
            message: "Mobile number is required",
        }),
        email: z.string().optional(),
        DOB: z.coerce.date().optional(),
        pan: z.string().refine((val) => val.trim() !== "", {
            message: "PAN number is required",
        }),
        aadhar: z.string().refine((val) => val.trim() !== "", {
            message: "Aadhar number is required",
        }),
        otherDoc: z.string().optional(),
        gender: z.enum(['Male', 'Female', 'Third Gender']).optional(),
        religion: z.string().refine((val) => val.trim() !== "", {
            message: "Religion is required",
        }),
        education: z.string().refine((val) => val.trim() !== "", {
            message: "Education is required",
        }),
        maritalStatus: z.enum(['Single', 'Married', 'Divorced', 'Widow']).optional(),
        fatherName: z.string().refine((val) => val.trim() !== "", {
            message: "Father name is required",
        }),
        motherName: z.string().refine((val) => val.trim() !== "", {
            message: "Mother name is required",
        }),
        spouseName: z.string().optional(),
        numberOfFamilyMembers: z.number().refine((val) => val > 0, {
            message: "Number of family members must be greater than 0",
        }),
        residentialStatus: z.enum(['Indian', 'Non-Resident Indian (NRI)']).optional(),
        visaNo: z.string().optional(),
        visaIssueDate: z.coerce.date().optional(),
        // Address fields with same constraints
        currentAddress: z.string().refine((val) => val.trim() !== "", {
            message: "Current address is required",
        }),
        currentLandmark: z.string().optional(),
        currentPincode: z.string().min(6, "Pincode must be 6 digits").max(6, "Pincode must be 6 digits"),
        currentCity: z.string().refine((val) => val.trim() !== "", {
            message: "Current city is required",
        }),
        currentDistrict: z.string().refine((val) => val.trim() !== "", {
            message: "Current district is required",
        }),
        currentState: z.string().refine((val) => val.trim() !== "", {
            message: "Current state is required",
        }),
        currentCountry: z.string().refine((val) => val.trim() !== "", {
            message: "Current country is required",
        }),
        currentResidentialType: z.enum(['Rented', 'Company Lease', 'Owned', 'Parental House']).optional(),
        currentResidingInMonths: z.coerce.number().optional(),
        sameAsPermanent: z.enum(['Yes', 'No']).refine((val) => val === 'Yes' || val === 'No', {
            message: "Please select an option",
        }),
        permanentAddress: z.string().optional(),
        permanentLandmark: z.string().optional(),
        permanentPincode: z.string().optional(),
        permanentCity: z.string().optional(),
        permanentDistrict: z.string().optional(),
        permanentState: z.string().optional(),
        permanentCountry: z.string().optional(),
        permanentResidentialType: z.enum(['Rented', 'Company Lease', 'Owned', 'Parental House']).optional(),
        permanentResidingInMonths: z.coerce.number().optional(),

        // Communication Address
        communicationAddressType: z.enum(['current', 'permanent']).refine((val) => val === 'current' || val === 'permanent', {
            message: "Please select an option",
        }),

    })).optional(),
    guarantors: z.array(z.object({
        // Same fields as co-applicants with same constraints
        firstName: z.string().refine((val) => val.trim() !== "", {
            message: "First name is required",
        }),
        middleName: z.string().optional(),
        lastName: z.string().refine((val) => val.trim() !== "", {
            message: "Last name is required",
        }),
        mobile: z.string().refine((val) => val.trim() !== "", {
            message: "Mobile number is required",
        }),
        email: z.string().optional(),
        DOB: z.coerce.date().optional(),
        pan: z.string().refine((val) => val.trim() !== "", {
            message: "PAN number is required",
        }),
        aadhar: z.string().refine((val) => val.trim() !== "", {
            message: "Aadhar number is required",
        }),
        otherDoc: z.string().optional(),
        gender: z.enum(['Male', 'Female', 'Third Gender']).optional(),
        religion: z.string().refine((val) => val.trim() !== "", {
            message: "Religion is required",
        }),
        education: z.string().refine((val) => val.trim() !== "", {
            message: "Education is required",
        }),
        maritalStatus: z.enum(['Single', 'Married', 'Divorced', 'Widow']).optional(),
        fatherName: z.string().refine((val) => val.trim() !== "", {
            message: "Father name is required",
        }),
        motherName: z.string().refine((val) => val.trim() !== "", {
            message: "Mother name is required",
        }),
        spouseName: z.string().optional(),
        numberOfFamilyMembers: z.number().refine((val) => val > 0, {
            message: "Number of family members must be greater than 0",
        }),
        residentialStatus: z.enum(['Indian', 'Non-Resident Indian (NRI)']).optional(),
        visaNo: z.string().optional(),
        visaIssueDate: z.coerce.date().optional(),
        // Address fields with same constraints
        currentAddress: z.string().refine((val) => val.trim() !== "", {
            message: "Current address is required",
        }),
        currentLandmark: z.string().optional(),
        currentPincode: z.string().min(6, "Pincode must be 6 digits").max(6, "Pincode must be 6 digits"),
        currentCity: z.string().refine((val) => val.trim() !== "", {
            message: "Current city is required",
        }),
        currentDistrict: z.string().refine((val) => val.trim() !== "", {
            message: "Current district is required",
        }),
        currentState: z.string().refine((val) => val.trim() !== "", {
            message: "Current state is required",
        }),
        currentCountry: z.string().refine((val) => val.trim() !== "", {
            message: "Current country is required",
        }),
        currentResidentialType: z.enum(['Rented', 'Company Lease', 'Owned', 'Parental House']).optional(),
        currentResidingInMonths: z.coerce.number().optional(),
        sameAsPermanent: z.enum(['Yes', 'No']).refine((val) => val === 'Yes' || val === 'No', {
            message: "Please select an option",
        }),
        permanentAddress: z.string().optional(),
        permanentLandmark: z.string().optional(),
        permanentPincode: z.string().optional(),
        permanentCity: z.string().optional(),
        permanentDistrict: z.string().optional(),
        permanentState: z.string().optional(),
        permanentCountry: z.string().optional(),
        permanentResidentialType: z.enum(['Rented', 'Company Lease', 'Owned', 'Parental House']).optional(),
        permanentResidingInMonths: z.coerce.number().optional(),

        // Communication Address
        communicationAddressType: z.enum(['current', 'permanent']).refine((val) => val === 'current' || val === 'permanent', {
            message: "Please select an option",
        }),

    })).optional(),
    references: z.array(z.object({
        name: z.string().refine((val) => val.trim() !== "", {
            message: "Name is required",
        }),
        relationship: z.string().refine((val) => val.trim() !== "", {
            message: "Relationship is required",
        }),
        address: z.string().refine((val) => val.trim() !== "", {
            message: "Address is required",
        }),
        mobile: z.string().refine((val) => val.trim() !== "", {
            message: "Mobile number is required",
        }),
        email: z.string().optional(),
    })).optional(),
    physicalSignatureVerification: z.boolean().refine((val) => val === true, {
        message: "You must verify your signature",
    }),
});

export const formSchema = z.object({
    personalDetails: personalDetailsSchema,
    homeLoanDetails: z.object({
        propertyStatus: z.enum([
            "Flat/Home/Bungalow/Villa",
            "Under Construction Apartment/Society",
            "Resale Flat/House",
            "Construction not started"
        ], {
            required_error: "Property status is required"
        }),
        isJointProperty: z.enum(["individual", "joint"], {
            required_error: "Please select property ownership type"
        }),
        propertyHolderName: z.string().min(1, "Current Property Owner Name is required"),
        propertyValue: z.coerce.number().min(0, "Property value must be a positive number"),
        previousOwnerName: z.string().min(1, "Previous Property Purchaser Name is required"),
        legalTechnicalFees: z.coerce.number().min(0, "Legal and technical fees must be a positive number"),
        reraNumber: z.string().optional(),
        saleTransactionCategory: z.enum([
            "Normal Sale",
            "POA Sale",
            "Gift Deed",
            "Sale through third party Guarantor"
        ], {
            required_error: "Sale transaction category is required"
        }),
        builtUpArea: z.coerce.number().min(0, "Built up area must be a positive number"),
        carpetArea: z.coerce.number().min(0, "Carpet area must be a positive number"),
        propertyAge: z.coerce.number().min(0, "Property age must be a positive number"),
        location: z.enum(["Corporation", "Municipality", "Gram Panchayat"], {
            required_error: "Location type is required"
        }),
        buildingName: z.string().optional(),
        wingBlockNumber: z.string().optional(),
        floorFlatNumber: z.string().optional(),
        landmark: z.string().optional(),
        address: z.string().min(1, "Address is required").optional(),
        city: z.string().min(1, "City is required"),
        district: z.string().min(1, "District is required"),
        state: z.string().min(1, "State is required"),
        country: z.string().min(1, "Country is required"),
        pincode: z.string().min(6, "PIN code must be 6 digits").max(6, "PIN code must be 6 digits"),
        sourceOfMarginMoney: z.enum([
            "Own Savings",
            "From Friend and relatives",
            "Realty Gold Loan",
            "Other Loan",
            "Others"
        ], {
            required_error: "Source of margin money is required"
        }),
        hasCollateral: z.boolean(),
        collateralType: z.enum([
            "Term Deposit",
            "NSC/KVP",
            "Life Insurance Policy",
            "Govt. Promissory Note",
            "Immovable Property",
            "Third Party Guarantee",
            "Shares & Mutual Fund",
            "Others"
        ]).optional(),
        collateralOwner: z.string().optional(),
        collateralDescription: z.string().optional(),
        collateralAddress: z.string().optional(),
        collateralLandmark: z.string().optional(),
        collateralPincode: z.string().optional(),
        collateralCity: z.string().optional(),
        collateralDistrict: z.string().optional(),
        collateralState: z.string().optional(),
        collateralCountry: z.string().optional(),
        collateralValue: z.coerce.number().optional(),
        collateralLienValue: z.coerce.number().optional(),
    }).superRefine((data, ctx) => {
        // Add conditional validation for collateral fields
        if (data.hasCollateral) {
            if (!data.collateralType) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Collateral type is required when collateral is selected",
                    path: ["collateralType"],
                });
            }
            if (!data.collateralOwner) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Collateral owner is required when collateral is selected",
                    path: ["collateralOwner"],
                });
            }
        }
    }),
    accountDetails: accountDetailsSchema,
});

export const lapFormSchema = z.object({
    personalDetails: personalDetailsSchema,
    lapDetails: z.object({
        propertyType: z.enum([
            "Residential",
            "Commercial",
            "Factory/Godown",
            "Hotel/Guest House",
            "School/College",
            "Land",
            "Others"
        ], {
            required_error: "Property type is required"
        }),
        propertyStatus: z.enum([
            "Flat/Home/Bungalow/Villa",
            "Under Construction Apartment/Society",
            "Resale Flat/House",
            "Construction not started"
        ], {
            required_error: "Property status is required"
        }),
        isJointProperty: z.enum(["individual", "joint"], {
            required_error: "Please select property ownership type"
        }),
        propertyHolderName: z.string().min(1, "Current Property Owner Name is required"),
        propertyValue: z.coerce.number().min(0, "Property value must be a positive number"),
        previousOwnerName: z.string().min(1, "Previous Property Purchaser Name is required"),
        legalTechnicalFees: z.coerce.number().min(0, "Legal and technical fees must be a positive number"),
        reraNumber: z.string().optional(),
        saleTransactionCategory: z.enum([
            "Normal Sale",
            "POA Sale",
            "Gift Deed",
            "Sale through third party Guarantor"
        ], {
            required_error: "Sale transaction category is required"
        }),
        builtUpArea: z.coerce.number().min(0, "Built up area must be a positive number"),
        carpetArea: z.coerce.number().min(0, "Carpet area must be a positive number"),
        propertyAge: z.coerce.number().min(0, "Property age must be a positive number"),
        location: z.enum(["Corporation", "Municipality", "Gram Panchayat"], {
            required_error: "Location type is required"
        }),
        buildingName: z.string().optional(),
        wingBlockNumber: z.string().optional(),
        floorFlatNumber: z.string().optional(),
        landmark: z.string().optional(),
        address: z.string().min(1, "Address is required").optional(),
        city: z.string().min(1, "City is required"),
        district: z.string().min(1, "District is required"),
        state: z.string().min(1, "State is required"),
        country: z.string().min(1, "Country is required"),
        pincode: z.string().min(6, "PIN code must be 6 digits").max(6, "PIN code must be 6 digits"),
        sourceOfMarginMoney: z.enum([
            "Own Savings",
            "From Friend and relatives",
            "Realty Gold Loan",
            "Other Loan",
            "Others"
        ], {
            required_error: "Source of margin money is required"
        }),
        hasCollateral: z.boolean(),
        collateralType: z.enum([
            "Term Deposit",
            "NSC/KVP",
            "Life Insurance Policy",
            "Govt. Promissory Note",
            "Immovable Property",
            "Third Party Guarantee",
            "Shares & Mutual Fund",
            "Others"
        ]).optional(),
        collateralOwner: z.string().optional(),
        collateralDescription: z.string().optional(),
        collateralAddress: z.string().optional(),
        collateralLandmark: z.string().optional(),
        collateralPincode: z.string().optional(),
        collateralCity: z.string().optional(),
        collateralDistrict: z.string().optional(),
        collateralState: z.string().optional(),
        collateralCountry: z.string().optional(),
        collateralValue: z.coerce.number().optional(),
        collateralLienValue: z.coerce.number().optional(),
    }).superRefine((data, ctx) => {
        // Add conditional validation for collateral fields
        if (data.hasCollateral) {
            if (!data.collateralType) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Collateral type is required when collateral is selected",
                    path: ["collateralType"],
                });
            }
            if (!data.collateralOwner) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Collateral owner is required when collateral is selected",
                    path: ["collateralOwner"],
                });
            }
        }
    }),
    accountDetails: accountDetailsSchema,
});

export const goldLoanSchema = z.object({
    numberOfJewelries: z.coerce.number().min(1, "Number of jewelries must be at least 1"),
    jewelryItems: z.array(z.object({
        type: z.enum([
            'Chain',
            'Bangles',
            'Rings',
            'Earrings',
            'Necklace',
            'Pendant',
            'Mangalsutra',
            'Bracelet',
            'Other'
        ], {
            required_error: "Jewelry type is required"
        }).optional(),
        customName: z.string().optional(),
        quality: z.enum([
            '18K',
            '20K',
            '22K',
            'No Hallmark'
        ]).optional(),
        grossWeight: z.coerce.number().optional(),
        netWeight: z.coerce.number().optional()
    })),
    totalGrossWeight: z.coerce.number().min(0, "Total gross weight must be a positive number"),
    totalNetWeight: z.coerce.number().min(0, "Total net weight must be a positive number"),
    totalValue: z.coerce.number().min(0, "Total value must be a positive number")
});

export const goldFormSchema = z.object({
    personalDetails: personalDetailsSchema,
    goldLoanDetails: goldLoanSchema,
    accountDetails: accountDetailsSchema,
});

// Business Loan Schema
export const businessLoanSchema = z.object({
    businessType: z.enum(['Manufacturing', 'Trading', 'Service']),
    businessName: z.string().min(1, "Business name is required"),
    businessAddress: z.string().min(1, "Business address is required"),
    businessLandmark: z.string().optional(),
    businessPincode: z.string().min(6, "PIN code must be 6 digits"),
    businessCity: z.string().min(1, "City is required"),
    businessDistrict: z.string().min(1, "District is required"),
    businessState: z.string().min(1, "State is required"),
    businessCountry: z.string().min(1, "Country is required"),
    businessPhone: z.string().min(10, "Phone number must be at least 10 digits"),
    businessEmail: z.string().email("Invalid email address"),
    businessWebsite: z.string().optional(),
    businessGSTIN: z.string().optional(),
    businessPAN: z.string().min(10, "PAN must be 10 characters"),
    businessRegistrationNumber: z.string().optional(),
    businessRegistrationDate: z.coerce.date().optional(),
    businessTurnover: z.coerce.number().min(0, "Turnover must be a positive number"),
    businessProfit: z.coerce.number().min(0, "Profit must be a positive number"),
    businessAssets: z.coerce.number().min(0, "Assets must be a positive number"),
    businessLiabilities: z.coerce.number().min(0, "Liabilities must be a positive number"),
    businessNetWorth: z.coerce.number().min(0, "Net worth must be a positive number"),
    businessBankName: z.string().min(1, "Bank name is required"),
    businessAccountNumber: z.string().min(1, "Account number is required"),
    businessIFSCCode: z.string().min(11, "IFSC code must be 11 characters"),
    businessBranchName: z.string().min(1, "Branch name is required"),
});

// Consumer Electronics Loan Schema
export const consumerElectronicsSchema = z.object({
    productType: z.enum(['Mobile', 'Laptop', 'TV', 'Refrigerator', 'Washing Machine', 'Other']),
    productBrand: z.string().min(1, "Brand is required"),
    productModel: z.string().min(1, "Model is required"),
    productPrice: z.coerce.number().min(0, "Price must be a positive number"),
    productSerialNumber: z.string().optional(),
    productWarranty: z.string().optional(),
    dealerName: z.string().min(1, "Dealer name is required"),
    dealerAddress: z.string().min(1, "Dealer address is required"),
    dealerPhone: z.string().min(10, "Phone number must be at least 10 digits"),
    dealerEmail: z.string().email("Invalid email address"),
});

// Commercial Vehicle Loan Schema
export const commercialVehicleSchema = z.object({
    vehicleType: z.enum(['Truck', 'Bus', 'Van', 'Other']),
    vehicleBrand: z.string().min(1, "Brand is required"),
    vehicleModel: z.string().min(1, "Model is required"),
    vehicleYear: z.coerce.number().min(1900, "Invalid year"),
    vehiclePrice: z.coerce.number().min(0, "Price must be a positive number"),
    vehicleRegistrationNumber: z.string().optional(),
    vehicleChassisNumber: z.string().optional(),
    vehicleEngineNumber: z.string().optional(),
    dealerName: z.string().min(1, "Dealer name is required"),
    dealerAddress: z.string().min(1, "Dealer address is required"),
    dealerPhone: z.string().min(10, "Phone number must be at least 10 digits"),
    dealerEmail: z.string().email("Invalid email address"),
});

// Loan Against Securities Schema
export const loanAgainstSecuritiesSchema = z.object({
    securityType: z.enum(['Shares & Mutual Fund', 'Term Deposit', 'NSC/KVP', 'LIC', 'Govt Bond', 'Others']),
    totalValue: z.coerce.number().min(0, "Total value must be a positive number"),
    collateralDescription: z.string().optional(),
});

// Personal Loan Schema
export const personalLoanSchema = z.object({
    loanPurpose: z.enum(['Wedding', 'Education', 'Medical', 'Home Renovation', 'Travel', 'Other']),
    loanAmount: z.coerce.number().min(0, "Loan amount must be a positive number"),
    loanTenure: z.coerce.number().min(1, "Tenure must be at least 1 month"),
    monthlyIncome: z.coerce.number().min(0, "Monthly income must be a positive number"),
    monthlyExpenses: z.coerce.number().min(0, "Monthly expenses must be a positive number"),
    existingLoans: z.coerce.number().min(0, "Existing loans must be a positive number"),
    existingEMI: z.coerce.number().min(0, "Existing EMI must be a positive number"),
});

// Two Wheeler Loan Schema
export const twoWheelerSchema = z.object({
    vehicleType: z.enum(['Scooter', 'Motorcycle', 'Moped']),
    vehicleBrand: z.string().min(1, "Brand is required"),
    vehicleModel: z.string().min(1, "Model is required"),
    vehicleYear: z.coerce.number().min(1900, "Invalid year"),
    vehiclePrice: z.coerce.number().min(0, "Price must be a positive number"),
    vehicleRegistrationNumber: z.string().optional(),
    vehicleChassisNumber: z.string().optional(),
    vehicleEngineNumber: z.string().optional(),
    dealerName: z.string().min(1, "Dealer name is required"),
    dealerAddress: z.string().min(1, "Dealer address is required"),
    dealerPhone: z.string().min(10, "Phone number must be at least 10 digits"),
    dealerEmail: z.string().email("Invalid email address"),
});

// Form Schemas for each loan type
export const blFormSchema = z.object({
    personalDetails: personalDetailsSchema,
    accountDetails: accountDetailsSchema,
});

export const ceFormSchema = z.object({
    personalDetails: personalDetailsSchema,
    consumerElectronicsDetails: consumerElectronicsSchema,
    accountDetails: accountDetailsSchema,
});

export const cvFormSchema = z.object({
    personalDetails: personalDetailsSchema,
    commercialVehicleDetails: commercialVehicleSchema,
    accountDetails: accountDetailsSchema,
});

export const lasFormSchema = z.object({
    personalDetails: personalDetailsSchema,
    lasDetails: loanAgainstSecuritiesSchema,
    accountDetails: accountDetailsSchema,
});

export const plFormSchema = z.object({
    personalDetails: personalDetailsSchema,
    accountDetails: accountDetailsSchema,
});

export const totoFormSchema = z.object({
    personalDetails: personalDetailsSchema,
    twoWheelerDetails: twoWheelerSchema,
    accountDetails: accountDetailsSchema,
});


