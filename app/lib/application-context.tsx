'use client';

import { createContext, useContext, ReactNode, useState } from 'react';
import { LoanType } from '@/app/types';

interface ApplicationData {
    id: string;
    tempAppId: string;
    customerId: string;
    loanType: LoanType;
    leadId: string;
    lastApplicationId?: string;
}

interface ApplicationContextType {
    applicationData: {
        id: string;
        tempAppId: string;
        customerId: string;
        loanType: LoanType;
        leadId: string;
        lastApplicationId?: string;
    } | null;
    setApplicationData: (data: {
        id: string;
        tempAppId: string;
        customerId: string;
        loanType: LoanType;
        leadId: string;
        lastApplicationId?: string;
    } | null) => void;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

export function ApplicationProvider({ children }: { children: ReactNode }) {
    const [applicationData, setApplicationData] = useState<ApplicationData | null>(null);

    return (
        <ApplicationContext.Provider value={{ applicationData, setApplicationData }}>
            {children}
        </ApplicationContext.Provider>
    );
}

export function useApplication() {
    const context = useContext(ApplicationContext);
    if (context === undefined) {
        throw new Error('useApplication must be used within an ApplicationProvider');
    }
    return context;
} 