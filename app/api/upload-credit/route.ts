import { NextRequest, NextResponse } from "next/server";
import { uploadToS3 } from "@/app/lib/s3-upload";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        const applicationId = formData.get('applicationId') as string;
        const cibilFile = formData.get('cibilFile') as File | null;
        const commercialCibilFile = formData.get('commercialCibilFile') as File | null;
        const bankStatementFile = formData.get('bankStatementFile') as File | null;
        const financialAnalyserFile = formData.get('financialAnalyserFile') as File | null;
        const valuationFile = formData.get('valuationFile') as File | null;

        if (!applicationId) {
            return NextResponse.json(
                { error: "Application ID is required" },
                { status: 400 }
            );
        }

        // Validate file types
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];

        const validateFile = (file: File | null, fieldName: string) => {
            if (file && !allowedTypes.includes(file.type)) {
                return `Invalid file type for ${fieldName}. Only JPEG, PNG, WebP, and PDF are allowed`;
            }
            // Validate file sizes (10MB max for PDFs, 5MB for images)
            if (file) {
                const maxSize = file.type === 'application/pdf' ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
                if (file.size > maxSize) {
                    return `${fieldName} file size too large. Maximum ${file.type === 'application/pdf' ? '10MB' : '5MB'} allowed`;
                }
            }
            return null;
        };

        const errors = [
            validateFile(cibilFile, 'Cibil'),
            validateFile(commercialCibilFile, 'Commercial Cibil'),
            validateFile(bankStatementFile, 'Bank Statement'),
            validateFile(financialAnalyserFile, 'Financial Analyser'),
            validateFile(valuationFile, 'Valuation')
        ].filter(Boolean);

        if (errors.length > 0) {
            return NextResponse.json(
                { error: errors.join(', ') },
                { status: 400 }
            );
        }

        // Upload files and get URLs
        const timestamp = Date.now();
        const urls: Record<string, string> = {};

        if (cibilFile) {
            const extension = cibilFile.name.split('.').pop() || (cibilFile.type === 'application/pdf' ? 'pdf' : 'jpg');
            const key = `credit/${applicationId}/cibil_${timestamp}.${extension}`;
            urls.CibilUrl = await uploadToS3(cibilFile, key);
        }

        if (commercialCibilFile) {
            const extension = commercialCibilFile.name.split('.').pop() || (commercialCibilFile.type === 'application/pdf' ? 'pdf' : 'jpg');
            const key = `credit/${applicationId}/commercial_cibil_${timestamp}.${extension}`;
            urls.ComercialCibilUrl = await uploadToS3(commercialCibilFile, key);
        }

        if (bankStatementFile) {
            const extension = bankStatementFile.name.split('.').pop() || (bankStatementFile.type === 'application/pdf' ? 'pdf' : 'jpg');
            const key = `credit/${applicationId}/bank_statement_${timestamp}.${extension}`;
            urls.BankStatementUrl = await uploadToS3(bankStatementFile, key);
        }

        if (financialAnalyserFile) {
            const extension = financialAnalyserFile.name.split('.').pop() || (financialAnalyserFile.type === 'application/pdf' ? 'pdf' : 'jpg');
            const key = `credit/${applicationId}/financial_analyser_${timestamp}.${extension}`;
            urls.FinancialAnalyserUrl = await uploadToS3(financialAnalyserFile, key);
        }

        if (valuationFile) {
            const extension = valuationFile.name.split('.').pop() || (valuationFile.type === 'application/pdf' ? 'pdf' : 'jpg');
            const key = `credit/${applicationId}/valuation_${timestamp}.${extension}`;
            urls.ValuationUrl = await uploadToS3(valuationFile, key);
        }

        // Return the S3 URLs
        const response = {
            success: true,
            message: "Files uploaded successfully",
            urls,
            applicationId
        };

        return NextResponse.json(response);

    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json(
            { error: "Internal server error during upload" },
            { status: 500 }
        );
    }
} 