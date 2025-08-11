import { KycFormData } from '@/app/types';

export const getKycData = (): KycFormData | null => {
    if (typeof window === 'undefined') return null;

    const kycData = sessionStorage.getItem('kycData');
    if (!kycData) return null;

    try {
        return JSON.parse(kycData);
    } catch (error) {
        console.error('Error parsing KYC data:', error);
        return null;
    }
};

export const clearKycData = () => {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem('kycData');
};

export function prefillFormWithKycData<T>(formData: T): T {
    const kycData = getKycData();
    console.log(kycData);
    if (!kycData) return formData;
    if (typeof formData !== 'object' || formData === null) return formData;

    const personalDetails = (formData as any).personalDetails;
    return {
        ...formData,
        personalDetails: {
            ...(typeof personalDetails === 'object' && personalDetails !== null ? personalDetails : {}),
            firstName: kycData.firstName,
            middleName: kycData.middleName,
            lastName: kycData.lastName,
            mobile: kycData.phone,
            aadhar: kycData.aadharNumber,
            pan: kycData.panNumber,
            // custId: kycData.customerId,
            applicationId: kycData.applicationId,
            tempAppId: kycData.tempAppId
        }
    } as T;
} 