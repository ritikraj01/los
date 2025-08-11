'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Progress } from "@/app/components/ui/progress";
import { toast } from "sonner";
import { FormProvider } from 'react-hook-form';

import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Form } from '@/app/components/ui/form';
import { useToast } from '@/app/hooks/use-toast';

import { PersonalDetails } from '@/app/components/forms/PersonalDetails';
import { GoldLoanDetails } from '@/app/components/forms/GoldLoanDetails';
import { AccountDetails } from "@/app/components/forms/AccountDetails";
import * as z from 'zod';
import { MainLayout } from "@/app/components/layout/main-layout";
import { defaultAccountDetails, goldFormSchema } from '@/app/lib/form-schemas';
import { prefillFormWithKycData, clearKycData } from '@/app/lib/kyc-utils';
import { useApplication } from '@/app/lib/application-context';


type FormData = z.infer<typeof goldFormSchema>;

const steps = [
  { title: 'KYC Module' },
  { title: 'Financial Module' },
  { title: 'Collateral Module' },
];

export default function GoldLoanForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [savedSteps, setSavedSteps] = useState<number[]>([]);
  const router = useRouter();
  const { toast } = useToast();
  const { applicationData, setApplicationData } = useApplication();
  const pathname = usePathname();
  const prevPath = useRef(pathname);

  const fetchPreviousApplicationData = async (lastApplicationId: string) => {
    try {
      const response = await fetch(`/api/applications/${lastApplicationId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch previous application data');
      }
      const data = await response.json();


      // Update form with previous application data
      if (data.kycModule) {
        // Process co-applicants
        const processedCoApplicants = data.kycModule.coApplicants?.map((coApplicant: { DOB?: Date; visaIssueDate?: Date }) => ({
          ...coApplicant,
          DOB: coApplicant.DOB ? new Date(coApplicant.DOB).toISOString().split('T')[0] : undefined,
          visaIssueDate: coApplicant.visaIssueDate ? new Date(coApplicant.visaIssueDate).toISOString().split('T')[0] : undefined
        })) || [];

        // Process guarantors
        const processedGuarantors = data.kycModule.guarantors?.map((guarantor: { DOB?: Date; visaIssueDate?: Date }) => ({
          ...guarantor,
          DOB: guarantor.DOB ? new Date(guarantor.DOB).toISOString().split('T')[0] : undefined,
          visaIssueDate: guarantor.visaIssueDate ? new Date(guarantor.visaIssueDate).toISOString().split('T')[0] : undefined
        })) || [];

        form.setValue('personalDetails', {
          ...form.getValues().personalDetails,
          ...data.kycModule,
          DOB: data.kycModule.DOB ? new Date(data.kycModule.DOB).toISOString().split('T')[0] : undefined,
          visaIssueDate: data.kycModule.visaIssueDate ? new Date(data.kycModule.visaIssueDate).toISOString().split('T')[0] : undefined,
          coApplicants: processedCoApplicants,
          guarantors: processedGuarantors,
        });
      }

      if (data.financialModule) {
        form.setValue('accountDetails', {
          ...form.getValues().accountDetails,
          ...data.financialModule,
          // Convert date strings back to Date objects
          siNachStartDate: data.financialModule.siNachStartDate ? new Date(data.financialModule.siNachStartDate).toISOString().split('T')[0] : undefined,
        });
      }
    } catch (error) {
      console.error('Error fetching previous application data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load previous application data',
        variant: 'destructive',
      });
    }
  };



  useEffect(() => {
    if (applicationData?.lastApplicationId) {
      fetchPreviousApplicationData(applicationData.lastApplicationId);
    }
  }, [applicationData?.lastApplicationId]);


  const form = useForm<FormData>({
    resolver: zodResolver(goldFormSchema),
    defaultValues: prefillFormWithKycData({
      personalDetails: {
        loanAmount: 0,
        loanPurpose: "",
        firstName: "",
        middleName: "",
        lastName: "",
        aadhar: "",
        voterId: "",
        mobile: "",
        email: "",
        DOB: undefined,
        pan: "",
        otherDoc: "",
        gender: 'Male',
        religion: "",
        education: "",
        maritalStatus: 'Single',
        fatherName: "",
        motherName: "",
        spouseName: "",
        numberOfFamilyMembers: 1,
        residentialStatus: 'Indian',
        visaNo: "",
        visaIssueDate: undefined,
        currentAddress: "",
        currentLandmark: "",
        currentPincode: "",
        currentCity: "",
        currentDistrict: "",
        currentState: "",
        currentCountry: "",
        currentResidentialType: undefined,
        currentResidingInMonths: undefined,
        sameAsPermanent: undefined,
        permanentAddress: "",
        permanentLandmark: "",
        permanentPincode: "",
        permanentCity: "",
        permanentDistrict: "",
        permanentState: "",
        permanentCountry: "",
        permanentResidentialType: undefined,
        permanentResidingInMonths: undefined,
        communicationAddressType: undefined,
        hasCoApplicantOrGuarantor: undefined,
        numberOfCoApplicants: undefined,
        numberOfGuarantors: 0,
        coApplicants: [],
        guarantors: [],
        references: [],
        physicalSignatureVerification: false,
      },
      goldLoanDetails: {
        numberOfJewelries: 0,
        jewelryItems: [],
        totalGrossWeight: 0,
        totalNetWeight: 0,
        totalValue: 0
      },
      accountDetails: defaultAccountDetails
    })
  });





  const nextStep = () => {
    //console.log("applicationData", applicationData);
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const onSubmit = async (data: FormData) => {
    try {
      console.log("Form data to submit:", data);

      if (!applicationData || savedSteps.length !== 3) {
        toast({
          title: 'Error',
          description: 'Application data not found. Please start the application process again.',
          variant: 'destructive',
        });
        return;
      }

      // Then submit the application
      const submitResponse = await fetch(`/api/applications/${applicationData.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit',
          userId: applicationData.customerId,
        }),
      });

      if (!submitResponse.ok) {
        const errorData = await submitResponse.json();
        throw new Error(errorData.message || 'Failed to submit application');
      }

      // Clear KYC data after successful submission
      clearKycData();

      // Reset form values
      form.reset();

      // Clear application context data
      setApplicationData(null);

      toast({
        title: 'Success',
        description: 'Application submitted successfully',
      });

      router.push('/dashboard');
    } catch (error) {
      console.error('Submission error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'There was an error submitting the form. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const getFieldsForStep = (step: number) => {
    switch (step) {
      case 0:
        return "personalDetails" as const;
      case 2:
        return "goldLoanDetails" as const;
      case 1:
        return "accountDetails" as const;
      default:
        return "personalDetails" as const;
    }
  };

  const StepperHeader = () => (
    <div className="flex items-center justify-between mb-8">
      {steps.map((step, index) => (
        <div
          key={index}
          className="flex-1 flex flex-col items-center cursor-pointer"
          onClick={() => setCurrentStep(index)}
        >
          <div
            className={`rounded-full h-8 w-8 flex items-center justify-center font-semibold text-white ${index === currentStep
              ? 'bg-blue-600'
              : savedSteps.includes(index)
                ? 'bg-green-600'
                : 'bg-gray-300'
              }`}
          >
            {index + 1}
          </div>
          <span
            className={`text-sm mt-2 text-center ${index === currentStep ? 'font-medium text-blue-600' :
              savedSteps.includes(index) ? 'font-medium text-green-600' :
                'text-gray-500'
              }`}
          >
            {step.title}
          </span>
        </div>
      ))}
    </div>
  );

  const savePersonalDetails = async () => {
    console.log("savePersonalDetails");
    try {
      console.log("applicationData" + applicationData?.tempAppId);
      if (!applicationData) {
        console.log("Application data not found");
        toast({

          title: 'Error',
          description: 'Application data not found. Please start the application process again.',
          variant: 'destructive',
        });
        return;
      }

      const personalDetails = form.getValues().personalDetails;
      console.log("personalDetails" + personalDetails);

      // Format the data before sending
      const formattedData = {
        ...personalDetails,
        applicationId: applicationData.id,
        loanAmount: personalDetails.loanAmount ? Number(personalDetails.loanAmount) : 0,
        numberOfCoApplicants: personalDetails.numberOfCoApplicants ? Number(personalDetails.numberOfCoApplicants) : 0,
        numberOfGuarantors: personalDetails.numberOfGuarantors ? Number(personalDetails.numberOfGuarantors) : 0,
        DOB: personalDetails.DOB ? new Date(personalDetails.DOB).toISOString() : "",
        visaIssueDate: personalDetails.visaIssueDate ? new Date(personalDetails.visaIssueDate).toISOString() : null,
        numberOfFamilyMembers: personalDetails.numberOfFamilyMembers ? Number(personalDetails.numberOfFamilyMembers) : 0,
        currentResidingInMonths: personalDetails.currentResidingInMonths ? Number(personalDetails.currentResidingInMonths) : 0,
        permanentResidingInMonths: personalDetails.permanentResidingInMonths ? Number(personalDetails.permanentResidingInMonths) : 0,
      };
      // Remove tempAppId if present
      if ('tempAppId' in formattedData) {
        delete formattedData.tempAppId;
      }
      console.log("formattedData " + formattedData);

      const response = await fetch('/api/kyc-module', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formattedData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save personal details');
      }

      setSavedSteps(prev => [...prev, 0]);
      toast({
        title: 'Success',
        description: 'KYC Module details saved successfully',
      });
    } catch (error) {
      console.error('Error saving personal details:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save personal details. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const saveAccountDetails = async () => {
    try {
      if (!applicationData) {
        toast({
          title: 'Error',
          description: 'Application data not found. Please start the application process again.',
          variant: 'destructive',
        });
        return;
      }

      const accountDetails = form.getValues().accountDetails;

      //const householdIncome = accountDetails.householdIncome ? parseFloat(accountDetails.householdIncome.toString()) : 0.0;
      const formattedData = {
        ...accountDetails,
        applicationId: applicationData.id,
        householdIncome: parseFloat(accountDetails?.householdIncome?.toString() || "0"),
        monthlyNetSalary: parseFloat(accountDetails?.monthlyNetSalary?.toString() || "0"),
        existingLoanSanctionedAmount: parseFloat(accountDetails?.existingLoanSanctionedAmount?.toString() || "0"),
        existingLoanOutstanding: parseFloat(accountDetails?.existingLoanOutstanding?.toString() || "0"),
        existingLoanEMI: parseFloat(accountDetails?.existingLoanEMI?.toString() || "0"),
        workExperienceMonths: parseInt(accountDetails?.workExperienceMonths?.toString() || "0"),
        currentWorkExperienceMonths: parseInt(accountDetails?.currentWorkExperienceMonths?.toString() || "0"),
        numberOfTranches: (parseInt(accountDetails?.numberOfTranches?.toString() || "0") || null),
        siNachStartDate: accountDetails?.siNachStartDate ? new Date(accountDetails?.siNachStartDate).toISOString() : undefined,
      };

      const response = await fetch('/api/financial-module', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formattedData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save account details');
      }

      setSavedSteps(prev => [...prev, 1]);
      toast({
        title: 'Success',
        description: 'Financial Module details saved successfully',
      });
    } catch (error) {
      console.error('Error saving account details:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save account details. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const saveGoldLoanDetails = async () => {
    try {
      if (!applicationData) {
        toast({
          title: 'Error',
          description: 'Application data not found. Please start the application process again.',
          variant: 'destructive',
        });
        return;
      }

      const goldLoanDetails = form.getValues().goldLoanDetails;

      const formattedData = {
        ...goldLoanDetails,
        numberOfJewelries: goldLoanDetails.numberOfJewelries || 0,
        totalGrossWeight: goldLoanDetails.totalGrossWeight || 0,
        totalNetWeight: goldLoanDetails.totalNetWeight || 0,
        totalValue: goldLoanDetails.totalValue || 0,
        applicationId: applicationData.id,
      };

      const response = await fetch('/api/gold-collateral-module', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formattedData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save gold loan details');
      }

      setSavedSteps(prev => [...prev, 2]);
      toast({
        title: 'Success',
        description: 'Gold loan details saved successfully',
      });
    } catch (error) {
      console.error('Error saving gold loan details:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save gold loan details. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <MainLayout>
      <div className="container mx-auto py-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900">Loan Application Form</h1>
          <p className="mt-2 text-gray-600">Fill in the details below to apply for Loan</p>
          {applicationData?.tempAppId && (
            <p className="mt-1 text-sm text-gray-500">Temporary Application ID: {applicationData.tempAppId}</p>
          )}
        </div>
        <Card className="max-w-4xl mx-auto">
          <CardContent className="pt-6">
            <FormProvider {...form}>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <StepperHeader />

                  {currentStep === 0 && (
                    <PersonalDetails control={form.control} />
                  )}
                  {currentStep === 2 && <GoldLoanDetails control={form.control} />}
                  {currentStep === 1 && <AccountDetails control={form.control} watch={form.watch} setValue={form.setValue} />}

                  <div className="flex justify-between pt-4">
                    <Button
                      type="button"
                      onClick={prevStep}
                      disabled={currentStep === 0}
                      variant="secondary"
                    >
                      Previous
                    </Button>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        onClick={
                          currentStep === 0
                            ? savePersonalDetails
                            : currentStep === 1
                              ? saveAccountDetails
                              : saveGoldLoanDetails
                        }
                        variant="outline"
                      >
                        Save Details
                      </Button>
                      {currentStep < steps.length - 1 ? (
                        <Button type="button" onClick={nextStep}>
                          Next
                        </Button>
                      ) : (
                        <Button type="submit" onClick={() => onSubmit(form.getValues())}>
                          Submit Application
                        </Button>
                      )}
                    </div>
                  </div>
                </form>
              </Form>
            </FormProvider>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
