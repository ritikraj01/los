'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { MainLayout } from '@/app/components/layout/main-layout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/app/components/ui/card';
import { FaHome, FaBuilding, FaCoins, FaFileInvoiceDollar, FaBriefcase, FaCar } from 'react-icons/fa';
import { useApplication } from '@/app/lib/application-context';
import { clearKycData } from '@/app/lib/kyc-utils';

const loanTypes = [
  {
    title: 'Gold Loan',
    description: 'Get instant loans against your gold jewelry',
    icon: FaCoins,
    path: '/form/gold',
    color: 'from-amber-500 to-yellow-500'
  },
  {
    title: 'Home Loan',
    description: 'Finance your dream home with competitive rates',
    icon: FaHome,
    path: '/form/home',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    title: 'Loan Against Property (LAP)',
    description: 'Leverage your property value for financial needs',
    icon: FaBuilding,
    path: '/form/lap',
    color: 'from-green-500 to-emerald-500'
  },
  {
    title: 'Personal Loan',
    description: 'Quick personal loans for your immediate needs',
    icon: FaFileInvoiceDollar,
    path: '/form/pl',
    color: 'from-purple-500 to-pink-500'
  },
  {
    title: 'Business Loan',
    description: 'Grow your business with flexible financing options',
    icon: FaBriefcase,
    path: '/form/bl',
    color: 'from-red-500 to-orange-500'
  },
  {
    title: 'Loan Against Securities (LAS)',
    description: 'Leverage your securities for financial needs',
    icon: FaBuilding,
    path: '/form/las',
    color: 'from-green-500 to-emerald-500'
  },
  {
    title: 'Commercial Vehicle (CV)',
    description: 'Leverage your CV for financial needs',
    icon: FaCar,
    path: '/form/cv',
    color: 'from-green-500 to-emerald-500'
  },
  {
    title: 'Commercial Equipment (CE)',
    description: 'Leverage your CE for financial needs',
    icon: FaCar,
    path: '/form/ce',
    color: 'from-green-500 to-emerald-500'
  },
  {
    title: 'TOTO',
    description: 'Leverage your TOTO for financial needs',
    icon: FaCar,
    path: '/form/toto',
    color: 'from-green-500 to-emerald-500'
  }
];

const SelectLoanType: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { applicationData, setApplicationData } = useApplication();
  useEffect(() => {
    return () => {
      console.log("pathname" + pathname);
      if (pathname !== '/form/gold') {
        console.log("Leaving gold form route");
        setApplicationData(null);
        clearKycData();
      }
    };
  }, []);
  return (
    <MainLayout>
      <div className="container mx-auto py-12 px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Select Your Loan Type</h1>
          <p className="text-gray-600 text-lg">Choose from our range of loan products tailored to your needs</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loanTypes.map((loan, index) => {
            const Icon = loan.icon;
            return (
              <Card
                key={index}
                className="group cursor-pointer hover:shadow-xl transition-all duration-300 overflow-hidden relative"
                onClick={() => router.push(loan.path)}
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${loan.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-2xl font-bold">{loan.title}</CardTitle>
                    <Icon className={`w-8 h-8 group-hover:scale-110 transition-transform duration-300`} />
                  </div>
                  <CardDescription className="text-base mt-2">
                    {loan.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Click to apply</span>
                    <span className="text-primary group-hover:translate-x-1 transition-transform duration-300">→</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </MainLayout>
  );
};

export default SelectLoanType;
