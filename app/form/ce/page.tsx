'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';


import { Card, CardContent } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Form } from '@/app/components/ui/form';
import { useToast } from '@/app/hooks/use-toast';

import { PersonalDetails } from '@/app/components/forms/PersonalDetails';
import { AccountDetails } from "@/app/components/forms/AccountDetails";
import { CEDetails } from '@/app/components/forms/CEDetails';
import * as z from 'zod';
import { MainLayout } from "@/app/components/layout/main-layout";
import { ceFormSchema, defaultAccountDetails } from '@/app/lib/form-schemas';
import { prefillFormWithKycData, clearKycData } from '@/app/lib/kyc-utils';





type FormData = z.infer<typeof ceFormSchema>;

const steps = [
    { title: 'Personal Details' },
    { title: 'CE Details' },
    { title: 'Account Details' },
];

export default function CEForm() {
    const [currentStep, setCurrentStep] = useState(0);
    const router = useRouter();
    const { toast } = useToast();

    const form = useForm<FormData>({
        resolver: zodResolver(ceFormSchema),
        defaultValues: prefillFormWithKycData({
            personalDetails: {
                firstName: '',
                middleName: '',
                lastName: '',
                aadhar: '',
                voterId: '',
                mobile: '',
                email: '',
                DOB: undefined,
                pan: '',
                otherDoc: '',
                gender: undefined,
                religion: '',
                education: '',
                maritalStatus: undefined,
                fatherName: '',
                motherName: '',
                spouseName: '',
                numberOfFamilyMembers: 1,
                residentialStatus: undefined,
                visaNo: '',
                visaIssueDate: undefined,
                currentAddress: '',
                currentLandmark: '',
                currentPincode: '',
                currentCity: '',
                currentDistrict: '',
                currentState: '',
                currentCountry: '',
                currentResidentialType: undefined,
                currentResidingInMonths: undefined,
                sameAsPermanent: undefined,
                permanentAddress: '',
                permanentLandmark: '',
                permanentPincode: '',
                permanentCity: '',
                permanentDistrict: '',
                permanentState: '',
                permanentCountry: '',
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
                loanAmount: 0,
                loanPurpose: '',
            },
            consumerElectronicsDetails: {
                productType: 'Mobile',
                productBrand: '',
                productModel: '',
                productPrice: 0,
                productSerialNumber: '',
                productWarranty: '',
                dealerName: '',
                dealerAddress: '',
                dealerPhone: '',
                dealerEmail: '',
            },
            accountDetails: defaultAccountDetails,
        })
    });

    const nextStep = async () => {
        setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
        // try {
        //     const fields = getFieldsForStep(currentStep);
        //     console.log('Validating fields:', fields);

        //     const isValid = await form.trigger(fields);
        //     console.log('Validation result:', isValid);

        //     if (isValid) {
        //         setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
        //     } else {
        //         // Show a toast message for validation errors
        //         toast({
        //             title: "Validation Error",
        //             description: "Please fill in all required fields correctly.",
        //             variant: "destructive",
        //         });
        //     }
        // } catch (error) {
        //     console.error('Step validation error:', error);
        //     toast({
        //         title: "Error",
        //         description: "An error occurred while validating the form.",
        //         variant: "destructive",
        //     });
        // }
    };

    const prevStep = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 0));
    };

    const onSubmit = async (data: FormData) => {
        try {
            // const isValid = await form.trigger();
            // if (!isValid) {
            //   toast({
            //     title: "Validation Error",
            //     description: "Please check all fields are filled correctly.",
            //     variant: "destructive",
            //   });
            //   return;
            // }

            console.log("Form data to submit:", data);
            router.push('/dashboard');
            const response = await fetch('/api/leads', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'update-form',
                    loanType: 'gold',
                    data,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Network response was not ok');
            }

            const result = await response.json();

            // Clear KYC data after successful submission
            clearKycData();

            toast({
                title: 'Success',
                description: `Gold Loan Form submitted successfully. Lead ID: ${result.leadId || 'Created Successfully'}`,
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
                return "CEDetails" as const;
            case 1:
                return "accountDetails" as const;
            default:
                return "personalDetails" as const;
        }
    };

    const StepperHeader = () => (
        <div className="flex items-center justify-between mb-8">
            {steps.map((step, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                    <div
                        className={`rounded-full h-8 w-8 flex items-center justify-center font-semibold text-white ${index === currentStep
                            ? 'bg-blue-600'
                            : index < currentStep
                                ? 'bg-green-600'
                                : 'bg-gray-300'
                            }`}
                    >
                        {index + 1}
                    </div>
                    <span
                        className={`text-sm mt-2 text-center ${index === currentStep ? 'font-medium text-blue-600' : 'text-gray-500'
                            }`}
                    >
                        {step.title}
                    </span>
                </div>
            ))}
        </div>
    );

    return (
        <MainLayout>
            <div className="container mx-auto py-8">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-gray-900">Commercial Equipment Loan Application</h1>
                    <p className="mt-2 text-gray-600">Fill in the details below to apply for a Commercial Equipment Loan</p>
                </div>
                <Card className="max-w-4xl mx-auto">
                    <CardContent className="pt-6">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <StepperHeader />

                                {currentStep === 0 && <PersonalDetails control={form.control} />}
                                {currentStep === 2 && <CEDetails control={form.control} />}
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
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </MainLayout>
    );
}
