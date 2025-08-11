import React, { useState } from 'react';
import { useAuth } from '@/app/lib/auth';
import { useToast } from '@/app/hooks/use-toast';

interface CreditFormData {
    cibilFile: File | null;
    cibilScore: string;
    commercialCibilFile: File | null;
    commercialCibilScore: string;
    bankStatementFile: File | null;
    bankStatementScore: string;
    financialAnalyserFile: File | null;
    financialAnalyserScore: string;
    valuationFile: File | null;
    valuationScore: string;
}

interface CreditFormProps {
    applicationId: string;
    onSuccess?: () => void;
}

const CreditForm: React.FC<CreditFormProps> = ({ applicationId, onSuccess }) => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [formData, setFormData] = useState<CreditFormData>({
        cibilFile: null,
        cibilScore: '',
        commercialCibilFile: null,
        commercialCibilScore: '',
        bankStatementFile: null,
        bankStatementScore: '',
        financialAnalyserFile: null,
        financialAnalyserScore: '',
        valuationFile: null,
        valuationScore: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [hiddenFields, setHiddenFields] = useState<Record<string, boolean>>({
        cibil: false,
        commercialCibil: false,
        bankStatement: false,
        financialAnalyser: false,
        valuation: false,
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof CreditFormData) => {
        if (e.target.files && e.target.files[0]) {
            setFormData({ ...formData, [field]: e.target.files[0] });
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof CreditFormData) => {
        setFormData({ ...formData, [field]: e.target.value });
    };

    const handleSkip = (fieldName: string) => {
        setHiddenFields(prev => ({ ...prev, [fieldName]: !prev[fieldName] }));
    };

    const uploadFiles = async () => {
        const uploadFormData = new FormData();
        uploadFormData.append('applicationId', applicationId);

        if (formData.cibilFile) {
            uploadFormData.append('cibilFile', formData.cibilFile);
        }
        if (formData.commercialCibilFile) {
            uploadFormData.append('commercialCibilFile', formData.commercialCibilFile);
        }
        if (formData.bankStatementFile) {
            uploadFormData.append('bankStatementFile', formData.bankStatementFile);
        }
        if (formData.financialAnalyserFile) {
            uploadFormData.append('financialAnalyserFile', formData.financialAnalyserFile);
        }
        if (formData.valuationFile) {
            uploadFormData.append('valuationFile', formData.valuationFile);
        }

        const response = await fetch('/api/upload-credit', {
            method: 'POST',
            body: uploadFormData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'File upload failed');
        }

        return await response.json();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setUploading(true);

        try {
            let urls: Record<string, string> = {};

            // Upload files if any are selected
            const hasFiles = formData.cibilFile || formData.commercialCibilFile ||
                formData.bankStatementFile || formData.financialAnalyserFile ||
                formData.valuationFile;

            if (hasFiles) {
                const uploadResult = await uploadFiles();
                urls = uploadResult.urls || {};
            }

            setUploading(false);

            // Prepare the update data
            const updateData: Record<string, any> = {};

            // Add URLs if files were uploaded
            if (urls.CibilUrl) updateData.CibilUrl = urls.CibilUrl;
            if (urls.ComercialCibilUrl) updateData.ComercialCibilUrl = urls.ComercialCibilUrl;
            if (urls.BankStatementUrl) updateData.BankStatementUrl = urls.BankStatementUrl;
            if (urls.FinancialAnalyserUrl) updateData.FinancialAnalyserUrl = urls.FinancialAnalyserUrl;
            if (urls.ValuationUrl) updateData.ValuationUrl = urls.ValuationUrl;

            // Add scores
            if (formData.cibilScore) updateData.Cibil = formData.cibilScore;
            if (formData.commercialCibilScore) updateData.ComercialCibil = formData.commercialCibilScore;
            if (formData.bankStatementScore) updateData.BankStatement = formData.bankStatementScore;
            if (formData.financialAnalyserScore) updateData.FinancialAnalyser = formData.financialAnalyserScore;
            if (formData.valuationScore) updateData.Valuation = formData.valuationScore;

            const res = await fetch(`/api/applications/${applicationId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'update_credit',
                    formData: updateData,
                    userId: user?.id || 'system',
                }),
            });

            if (res.ok) {
                toast({
                    title: "Success",
                    description: "Credit information updated successfully!",
                });

                // Reset form
                setFormData({
                    cibilFile: null,
                    cibilScore: '',
                    commercialCibilFile: null,
                    commercialCibilScore: '',
                    bankStatementFile: null,
                    bankStatementScore: '',
                    financialAnalyserFile: null,
                    financialAnalyserScore: '',
                    valuationFile: null,
                    valuationScore: '',
                });

                // Call onSuccess callback to close dialog and refresh
                if (onSuccess) {
                    onSuccess();
                }
            } else {
                const data = await res.json();
                toast({
                    title: "Error",
                    description: "Failed to update credit information: " + (data.error || 'Unknown error'),
                    variant: "destructive",
                });
            }
        } catch (err) {
            toast({
                title: "Error",
                description: "Failed to update credit information: " + (err instanceof Error ? err.message : 'Unknown error'),
                variant: "destructive",
            });
        } finally {
            setSubmitting(false);
            setUploading(false);
        }
    };

    return (
        <div className="max-h-[70vh] overflow-y-auto">
            <form onSubmit={handleSubmit} className="space-y-6 p-4 bg-white rounded shadow">
                {/* Cibil Fields */}
                {!hiddenFields.cibil && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <label className="block font-medium">Cibil</label>
                            <button
                                type="button"
                                onClick={() => handleSkip('cibil')}
                                className="bg-gray-500 text-white px-2 py-1 rounded text-sm hover:bg-gray-600"
                            >
                                Skip
                            </button>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Upload File (PDF, JPEG)</label>
                                <input
                                    type="file"
                                    accept=".pdf,image/jpeg,image/jpg,image/png,image/webp"
                                    onChange={e => handleFileChange(e, 'cibilFile')}
                                    className="block w-full border rounded p-2"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Score</label>
                                <input
                                    type="text"
                                    value={formData.cibilScore}
                                    onChange={e => handleInputChange(e, 'cibilScore')}
                                    className="block w-full border rounded p-2"
                                    placeholder="Enter Cibil Score"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Commercial Cibil Fields */}
                {!hiddenFields.commercialCibil && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <label className="block font-medium">Commercial Cibil</label>
                            <button
                                type="button"
                                onClick={() => handleSkip('commercialCibil')}
                                className="bg-gray-500 text-white px-2 py-1 rounded text-sm hover:bg-gray-600"
                            >
                                Skip
                            </button>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Upload File (PDF, JPEG)</label>
                                <input
                                    type="file"
                                    accept=".pdf,image/jpeg,image/jpg,image/png,image/webp"
                                    onChange={e => handleFileChange(e, 'commercialCibilFile')}
                                    className="block w-full border rounded p-2"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Score</label>
                                <input
                                    type="text"
                                    value={formData.commercialCibilScore}
                                    onChange={e => handleInputChange(e, 'commercialCibilScore')}
                                    className="block w-full border rounded p-2"
                                    placeholder="Enter Commercial Cibil Score"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Bank Statement Fields */}
                {!hiddenFields.bankStatement && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <label className="block font-medium">Bank Statement</label>
                            <button
                                type="button"
                                onClick={() => handleSkip('bankStatement')}
                                className="bg-gray-500 text-white px-2 py-1 rounded text-sm hover:bg-gray-600"
                            >
                                Skip
                            </button>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Upload File (PDF, JPEG)</label>
                                <input
                                    type="file"
                                    accept=".pdf,image/jpeg,image/jpg,image/png,image/webp"
                                    onChange={e => handleFileChange(e, 'bankStatementFile')}
                                    className="block w-full border rounded p-2"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Score</label>
                                <input
                                    type="text"
                                    value={formData.bankStatementScore}
                                    onChange={e => handleInputChange(e, 'bankStatementScore')}
                                    className="block w-full border rounded p-2"
                                    placeholder="Enter Bank Statement Score"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Financial Analyser Fields */}
                {!hiddenFields.financialAnalyser && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <label className="block font-medium">Financial Analyser</label>
                            <button
                                type="button"
                                onClick={() => handleSkip('financialAnalyser')}
                                className="bg-gray-500 text-white px-2 py-1 rounded text-sm hover:bg-gray-600"
                            >
                                Skip
                            </button>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Upload File (PDF, JPEG)</label>
                                <input
                                    type="file"
                                    accept=".pdf,image/jpeg,image/jpg,image/png,image/webp"
                                    onChange={e => handleFileChange(e, 'financialAnalyserFile')}
                                    className="block w-full border rounded p-2"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Score</label>
                                <input
                                    type="text"
                                    value={formData.financialAnalyserScore}
                                    onChange={e => handleInputChange(e, 'financialAnalyserScore')}
                                    className="block w-full border rounded p-2"
                                    placeholder="Enter Financial Analyser Score"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Valuation Fields */}
                {!hiddenFields.valuation && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <label className="block font-medium">Valuation</label>
                            <button
                                type="button"
                                onClick={() => handleSkip('valuation')}
                                className="bg-gray-500 text-white px-2 py-1 rounded text-sm hover:bg-gray-600"
                            >
                                Skip
                            </button>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Upload File (PDF, JPEG)</label>
                                <input
                                    type="file"
                                    accept=".pdf,image/jpeg,image/jpg,image/png,image/webp"
                                    onChange={e => handleFileChange(e, 'valuationFile')}
                                    className="block w-full border rounded p-2"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm text-gray-600 mb-1">Amount</label>
                                <input
                                    type="text"
                                    value={formData.valuationScore}
                                    onChange={e => handleInputChange(e, 'valuationScore')}
                                    className="block w-full border rounded p-2"
                                    placeholder="Enter Valuation Amount"
                                />
                            </div>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
                    disabled={submitting}
                >
                    {uploading ? 'Uploading files...' : submitting ? 'Submitting...' : 'Submit'}
                </button>
            </form>
        </div>
    );
};

export default CreditForm; 