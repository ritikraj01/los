// components/forms/GoldLoanForm/PersonalDetails.tsx
'use client';
import { Button } from '@/app/components/ui/button';
import { Control, useFieldArray, useForm, useFormContext } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,

} from '@/app/components/ui/form';
import { Input } from '@/app/components/ui/input';
import { Textarea } from '@/app/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { Calendar } from '@/app/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/app/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';
import { format } from 'date-fns';
import { cn, fetchPincodeData } from '@/app/lib/utils';
import { useWatch } from 'react-hook-form';
import { MinusCircle, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Checkbox } from "@/app/components/ui/checkbox";
import { Label } from "@/app/components/ui/label";

interface PersonalDetailsProps {
  control: Control<any>;
}

// Add RequiredLabel component
function RequiredLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1 min-w-[150px] whitespace-nowrap">
      {children}
      <span className="text-red-500">*</span>
    </div>
  );
}

// Add a styled FormLabel component
function StyledFormLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1 min-w-[150px] whitespace-nowrap">
      {children}
    </div>
  );
}

interface SectionProps {
  title: string;
  isActive: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function Section({ title, isActive, onToggle, children }: SectionProps) {
  return (
    <div className="border rounded-lg mb-4">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-t-lg"
      >
        <h3 className="text-lg font-semibold">{title}</h3>
        {isActive ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
      </button>
      {isActive && <div className="p-4">{children}</div>}
    </div>
  );
}

export function PersonalDetails({ control }: PersonalDetailsProps) {
  const [activeSection, setActiveSection] = useState<string>('');
  const { setValue, watch } = useFormContext();

  const toggleSection = (sectionId: string) => {
    setActiveSection(activeSection === sectionId ? '' : sectionId);
  };

  const sections = [
    { id: 'basic-details', title: 'Personal Details' },
    { id: 'address-details', title: 'Address Details' },
    { id: 'co-applicant-details', title: 'Co-Applicant/Guarantor Details' },
    { id: 'reference-undertaking', title: 'Reference & Undertaking' }
  ];

  const sameAsPermanent = useWatch({
    control,
    name: 'personalDetails.sameAsPermanent',
  });
  const [sameAsPermanentState, setSameAsPermanentState] = useState<boolean>(false);

  // Styles for section containers
  const sectionContainerClass = "space-y-8 mb-8";
  const sectionHeaderClass = "border-b mb-6";
  const sectionTitleClass = "text-2xl font-semibold mb-4";
  const subsectionClass = "space-y-6 p-6 bg-gray-50 rounded-lg";
  const subsectionTitleClass = "text-xl font-medium mb-4";
  const maritalStatus = useWatch({
    control,
    name: "personalDetails.maritalStatus",
  });
  const residentialStatus = useWatch({
    control,
    name: "personalDetails.residentialStatus",
  });
  const hasCoApplicantOrGuarantor = useWatch({
    control,
    name: "personalDetails.hasCoApplicantOrGuarantor",
  });
  const numberOfCoApplicants = useWatch({
    control,
    name: "personalDetails.numberOfCoApplicants",
  });
  const numberOfGuarantors = useWatch({
    control,
    name: "personalDetails.numberOfGuarantors",
  });
  const coApplicantsSameAsPermanent = watch('personalDetails.coApplicants') || [];
  const coApplicantsCommType = useWatch({
    control,
    name: "personalDetails.coApplicants",
  });
  const coApplicantsMaritalStatus = useWatch({
    control,
    name: "personalDetails.coApplicants",
  });
  const coApplicantsResidentialStatus = useWatch({
    control,
    name: "personalDetails.coApplicants",
  });
  const guarantorsSameAsPermanent = watch('personalDetails.guarantors') || [];
  const guarantorsCommType = useWatch({
    control,
    name: "personalDetails.guarantors",
  });
  const guarantorsMaritalStatus = useWatch({
    control,
    name: "personalDetails.guarantors",
  });
  const guarantorsResidentialStatus = useWatch({
    control,
    name: "personalDetails.guarantors",
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'personalDetails',
  });
  const currentAddress = useWatch({ control, name: 'personalDetails.currentAddress' });
  const permanentAddress = useWatch({ control, name: 'personalDetails.permanentAddress' });
  const commAddrChoice = useWatch({ control, name: 'personalDetails.communicationAddressType' });

  // Function to handle pincode change and update address fields
  const handlePincodeChange = async (pincode: string, type: string, index?: number) => {
    if (pincode.length === 6) {
      const data = await fetchPincodeData(pincode);
      if (data) {
        if (type === 'current') {
          setValue('personalDetails.currentDistrict', data.district);
          setValue('personalDetails.currentState', data.state);
          setValue('personalDetails.currentCountry', data.country);
          setValue('personalDetails.currentCity', data.city);
        } else if (type === 'permanent') {
          setValue('personalDetails.permanentDistrict', data.district);
          setValue('personalDetails.permanentState', data.state);
          setValue('personalDetails.permanentCountry', data.country);
          setValue('personalDetails.permanentCity', data.city);
        } else if (type === 'coApplicant') {
          setValue(`personalDetails.coApplicants.${index}.currentDistrict`, data.district);
          setValue(`personalDetails.coApplicants.${index}.currentState`, data.state);
          setValue(`personalDetails.coApplicants.${index}.currentCountry`, data.country);
          setValue(`personalDetails.coApplicants.${index}.currentCity`, data.city);
        } else if (type === 'coApplicantPermanent') {
          setValue(`personalDetails.coApplicants.${index}.permanentDistrict`, data.district);
          setValue(`personalDetails.coApplicants.${index}.permanentState`, data.state);
          setValue(`personalDetails.coApplicants.${index}.permanentCountry`, data.country);
          setValue(`personalDetails.coApplicants.${index}.permanentCity`, data.city);
        } else if (type === 'guarantor') {
          setValue(`personalDetails.guarantors.${index}.currentDistrict`, data.district);
          setValue(`personalDetails.guarantors.${index}.currentState`, data.state);
          setValue(`personalDetails.guarantors.${index}.currentCountry`, data.country);
          setValue(`personalDetails.guarantors.${index}.currentCity`, data.city);
        } else if (type === 'guarantorPermanent') {
          setValue(`personalDetails.guarantors.${index}.permanentDistrict`, data.district);
          setValue(`personalDetails.guarantors.${index}.permanentState`, data.state);
          setValue(`personalDetails.guarantors.${index}.permanentCountry`, data.country);
          setValue(`personalDetails.guarantors.${index}.permanentCity`, data.city);
        }
      }
    }
  };

  // Add effect for main applicant's permanent address
  useEffect(() => {
    if (sameAsPermanent === 'Yes') {
      setValue('personalDetails.permanentAddress', control._formValues.personalDetails.currentAddress);
      setValue('personalDetails.permanentLandmark', control._formValues.personalDetails.currentLandmark);
      setValue('personalDetails.permanentPincode', control._formValues.personalDetails.currentPincode);
      setValue('personalDetails.permanentCity', control._formValues.personalDetails.currentCity);
      setValue('personalDetails.permanentDistrict', control._formValues.personalDetails.currentDistrict);
      setValue('personalDetails.permanentState', control._formValues.personalDetails.currentState);
      setValue('personalDetails.permanentCountry', control._formValues.personalDetails.currentCountry);
      setValue('personalDetails.permanentResidentialType', control._formValues.personalDetails.currentResidentialType);
      setValue('personalDetails.permanentResidingInMonths', control._formValues.personalDetails.currentResidingInMonths);
      setValue('personalDetails.communicationAddressType', 'permanent');
    }
  }, [sameAsPermanent, control._formValues.personalDetails.currentAddress,
    control._formValues.personalDetails.currentLandmark,
    control._formValues.personalDetails.currentPincode,
    control._formValues.personalDetails.currentCity,
    control._formValues.personalDetails.currentDistrict,
    control._formValues.personalDetails.currentState,
    control._formValues.personalDetails.currentCountry,
    control._formValues.personalDetails.currentResidentialType,
    control._formValues.personalDetails.currentResidingInMonths,
    control._formValues.personalDetails.sameAsPermanent]);

  // Add effect for co-applicants
  useEffect(() => {
    coApplicantsSameAsPermanent.forEach((coApplicant: any, index: number) => {
      if (coApplicant?.sameAsPermanent === 'Yes') {
        const currentCoApplicant = control._formValues.personalDetails?.coApplicants?.[index];
        if (currentCoApplicant) {
          setValue(`personalDetails.coApplicants.${index}.permanentAddress`, currentCoApplicant.currentAddress || '');
          setValue(`personalDetails.coApplicants.${index}.permanentLandmark`, currentCoApplicant.currentLandmark || '');
          setValue(`personalDetails.coApplicants.${index}.permanentPincode`, currentCoApplicant.currentPincode || '');
          setValue(`personalDetails.coApplicants.${index}.permanentCity`, currentCoApplicant.currentCity || '');
          setValue(`personalDetails.coApplicants.${index}.permanentDistrict`, currentCoApplicant.currentDistrict || '');
          setValue(`personalDetails.coApplicants.${index}.permanentState`, currentCoApplicant.currentState || '');
          setValue(`personalDetails.coApplicants.${index}.permanentCountry`, currentCoApplicant.currentCountry || '');
          setValue(`personalDetails.coApplicants.${index}.permanentResidentialType`, currentCoApplicant.currentResidentialType || '');
        }
      }
    });
  }, [coApplicantsSameAsPermanent, control._formValues.personalDetails?.coApplicants, setValue]);

  // Add effect for guarantors
  useEffect(() => {
    guarantorsSameAsPermanent.forEach((guarantor: any, index: number) => {
      if (guarantor?.sameAsPermanent === 'Yes') {
        const currentGuarantor = control._formValues.personalDetails?.guarantors?.[index];
        if (currentGuarantor) {
          setValue(`personalDetails.guarantors.${index}.permanentAddress`, currentGuarantor.currentAddress || '');
          setValue(`personalDetails.guarantors.${index}.permanentLandmark`, currentGuarantor.currentLandmark || '');
          setValue(`personalDetails.guarantors.${index}.permanentPincode`, currentGuarantor.currentPincode || '');
          setValue(`personalDetails.guarantors.${index}.permanentCity`, currentGuarantor.currentCity || '');
          setValue(`personalDetails.guarantors.${index}.permanentDistrict`, currentGuarantor.currentDistrict || '');
          setValue(`personalDetails.guarantors.${index}.permanentState`, currentGuarantor.currentState || '');
          setValue(`personalDetails.guarantors.${index}.permanentCountry`, currentGuarantor.currentCountry || '');
          setValue(`personalDetails.guarantors.${index}.permanentResidentialType`, currentGuarantor.currentResidentialType || '');
        }
      }
    });
  }, [guarantorsSameAsPermanent, control._formValues.personalDetails?.guarantors, setValue]);


  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative">
      {/* Quick Navigation - Fixed positioned */}
      <div className="fixed left-8 bottom-24 w-64 bg-white shadow-lg rounded-lg p-4 space-y-2 z-50">
        <h3 className="font-semibold text-sm mb-2">Quick Navigation</h3>
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => toggleSection(section.id)}
            className={`block w-full text-left px-3 py-2 text-sm rounded transition-colors ${activeSection === section.id
              ? 'bg-primary text-primary-foreground'
              : 'hover:bg-gray-100'
              }`}
          >
            {section.title}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="w-full space-y-6">
        <Section
          title="Personal Details"
          isActive={activeSection === 'basic-details'}
          onToggle={() => toggleSection('basic-details')}
        >
          <div id="basic-details" className="space-y-4">
            <h3 className="text-lg font-semibold">Basic Details</h3>
            {/* Basic Personal Information Section */}


            <div className={subsectionClass}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={control}
                  name="personalDetails.loanAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Loan Amount</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Enter Loan Amount" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="personalDetails.loanPurpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Loan Purpose</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter Loan Purpose" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>




              {/* Basic Personal Information Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={control}
                  name="personalDetails.firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>First Name</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter First Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="personalDetails.middleName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <StyledFormLabel>Middle Name</StyledFormLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter Middle Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="personalDetails.lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Last Name</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter Last Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={control}
                  name="personalDetails.mobile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Mobile</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter Mobile Number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="personalDetails.email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <StyledFormLabel>Email</StyledFormLabel>
                      </FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="Enter Email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="personalDetails.DOB"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Date of Birth </RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          {...field}
                          onChange={(e) => {
                            const date = new Date(e.target.value);
                            const day = date.getDate();
                            if (day >= 1 && day <= 31) {
                              field.onChange(e.target.value);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={control}
                  name="personalDetails.pan"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>PAN/Form 60</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter PAN Number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="personalDetails.aadhar"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Aadhar</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter Aadhar" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="personalDetails.otherDoc"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <StyledFormLabel>Voter ID / DL / Passport</StyledFormLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="eg. Voter Id : ABC123" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={control}
                  name="personalDetails.gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Gender</RequiredLabel>
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                          <SelectItem value="Third Gender">Third Gender</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="personalDetails.religion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Religion</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter Religion" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="personalDetails.education"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Education</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter Education Details" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={control}
                  name="personalDetails.maritalStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Marital Status</RequiredLabel>
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Marital Status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Single">Single</SelectItem>
                          <SelectItem value="Married">Married</SelectItem>
                          <SelectItem value="Divorced">Divorced</SelectItem>
                          <SelectItem value="Widow">Widow</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="personalDetails.fatherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Father's Name</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter Father's Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="personalDetails.motherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Mother's Maiden Name</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter Mother's Maiden Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {maritalStatus === "Married" && (
                  <FormField
                    control={control}
                    name="personalDetails.spouseName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Name of Spouse</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter Spouse Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={control}
                  name="personalDetails.numberOfFamilyMembers"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Number of Family Members Dependent</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Enter number of family members dependent"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={control}
                  name="personalDetails.residentialStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Residential Status</RequiredLabel>
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Residential Status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Indian">Indian</SelectItem>
                          <SelectItem value="Non-Resident Indian (NRI)">Non-Resident Indian (NRI)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {residentialStatus === "Non-Resident Indian (NRI)" && (
                  <>
                    <FormField
                      control={control}
                      name="personalDetails.visaNo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            <StyledFormLabel>VISA Number (if NRI)</StyledFormLabel>
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="Enter VISA Number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={control}
                      name={`personalDetails.visaIssueDate`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            <StyledFormLabel>VISA Issue Date </StyledFormLabel>
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              {...field}
                              onChange={(e) => {
                                const date = new Date(e.target.value);
                                const day = date.getDate();
                                if (day >= 1 && day <= 31) {
                                  field.onChange(e.target.value);
                                }
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </Section>

        <Section
          title="Address Details"
          isActive={activeSection === 'address-details'}
          onToggle={() => toggleSection('address-details')}
        >
          <div id="address-details" className="space-y-4">
            {/* Current Address */}
            <div className="space-y-4">
              <h4 className="text-md font-semibold">Current Address</h4>
              <div className="space-y-6 p-6 bg-gray-50 rounded-lg">
                <h3 className="text-xl font-medium mb-4">Current Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <FormField
                    control={control}
                    name="personalDetails.currentAddress"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>
                          <RequiredLabel>Address</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Textarea placeholder="Enter full address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <FormField
                    control={control}
                    name="personalDetails.currentLandmark"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <StyledFormLabel>Landmark</StyledFormLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter Landmark" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  <FormField
                    control={control}
                    name="personalDetails.currentPincode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>PIN Code</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter PIN Code"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              handlePincodeChange(e.target.value, 'current');
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="personalDetails.currentCity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>City</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter City" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="personalDetails.currentDistrict"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>District</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter District" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="personalDetails.currentState"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>State</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter State" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="personalDetails.currentCountry"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Country</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter Country" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  <FormField
                    control={control}
                    name="personalDetails.currentResidentialType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Residential Type</RequiredLabel>
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select Residential Type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Rented">Rented</SelectItem>
                            <SelectItem value="Company Lease">Company Lease</SelectItem>
                            <SelectItem value="Owned">Owned</SelectItem>
                            <SelectItem value="Parental House">Parental House</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />


                  <FormField
                    control={control}
                    name="personalDetails.currentResidingInMonths"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Residing in years</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter Number of Months" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 my-4">
              <Label>Is Permanent Address same as Current Address?</Label>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <RadioGroup
                    value={sameAsPermanent}
                    onValueChange={(value) => {
                      setValue('personalDetails.sameAsPermanent', value);
                      if (value === 'Yes') {
                        const currentAddress = watch('personalDetails.currentAddress');
                        const currentLandmark = watch('personalDetails.currentLandmark');
                        const currentPincode = watch('personalDetails.currentPincode');
                        const currentCity = watch('personalDetails.currentCity');
                        const currentDistrict = watch('personalDetails.currentDistrict');
                        const currentState = watch('personalDetails.currentState');
                        const currentCountry = watch('personalDetails.currentCountry');
                        const currentResidentialType = watch('personalDetails.currentResidentialType');
                        const currentResidingInMonths = watch('personalDetails.currentResidingInMonths');

                        setValue('personalDetails.permanentAddress', currentAddress);
                        setValue('personalDetails.permanentLandmark', currentLandmark);
                        setValue('personalDetails.permanentPincode', currentPincode);
                        setValue('personalDetails.permanentCity', currentCity);
                        setValue('personalDetails.permanentDistrict', currentDistrict);
                        setValue('personalDetails.permanentState', currentState);
                        setValue('personalDetails.permanentCountry', currentCountry);
                        setValue('personalDetails.permanentResidentialType', currentResidentialType);
                        setValue('personalDetails.permanentResidingInMonths', currentResidingInMonths);
                      }
                    }}
                    className="flex space-x-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Yes" id="yes" />
                      <Label htmlFor="yes">Yes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="No" id="no" />
                      <Label htmlFor="no">No</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            </div>

            {sameAsPermanent !== 'Yes' && (
              <>
                <div id="permanent-address" className="space-y-4">

                  <div className="space-y-6 p-6 bg-gray-50 rounded-lg">
                    <h3 className="text-xl font-medium mb-4">Permanent Address</h3>
                    <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                      <FormField
                        control={control}
                        name="personalDetails.permanentAddress"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel>
                              <RequiredLabel>Address</RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Textarea placeholder="Enter permanent address" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                      <FormField
                        control={control}
                        name="personalDetails.permanentLandmark"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <StyledFormLabel>Landmark</StyledFormLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Landmark" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                      <FormField
                        control={control}
                        name="personalDetails.permanentPincode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>PIN Code</RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter PIN Code"
                                {...field}
                                onChange={(e) => {
                                  field.onChange(e);
                                  handlePincodeChange(e.target.value, 'permanent');
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {[
                        'permanentCity',
                        'permanentDistrict',
                        'permanentState',
                        'permanentCountry',
                      ].map((name) => (
                        <FormField
                          key={name}
                          control={control}
                          name={`personalDetails.${name}`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <RequiredLabel>{name.replace('permanent', '').replace(/([A-Z])/g, ' $1')}</RequiredLabel>
                              </FormLabel>
                              <FormControl>
                                <Input placeholder={`Enter ${name.replace('permanent', '').replace(/([A-Z])/g, ' $1')}`} {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                      <FormField
                        control={control}
                        name="personalDetails.permanentResidentialType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Residential Type</RequiredLabel>
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Residential Type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Rented">Rented</SelectItem>
                                <SelectItem value="Company Lease">Company Lease</SelectItem>
                                <SelectItem value="Owned">Owned</SelectItem>
                                <SelectItem value="Parental House">Parental House</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />


                      <FormField
                        control={control}
                        name="personalDetails.permanentResidingInMonths"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Residing in years</RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Number of Months" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                    </div>
                  </div>
                </div>

                <div id="communication-address" className="space-y-4">
                  <div className="space-y-6">
                    <h3 className="text-xl font-medium mb-4">Communication Address</h3>
                    <FormField
                      control={control}
                      name="personalDetails.communicationAddressType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            <RequiredLabel>Communication Address</RequiredLabel>
                          </FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select Communication Address Source" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="current">Same as Current Address</SelectItem>
                              <SelectItem value="permanent">Same as Permanent Address</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </Section>

        <Section
          title="Co-Applicant/Guarantor Details"
          isActive={activeSection === 'co-applicant-details'}
          onToggle={() => toggleSection('co-applicant-details')}
        >
          <div id="co-applicant-details" className="space-y-4">
            {/* Co-Applicant Details */}
            <div className="space-y-4">
              <h4 className="text-md font-semibold">Co-Applicant Details</h4>
              <div className="border-b">
                <h2 className="text-2xl font-semibold mb-4">Co-applicant/Guarantor Details</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={control}
                  name="personalDetails.hasCoApplicantOrGuarantor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Co-Applicant / Guarantor</RequiredLabel>
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Option" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          <SelectItem value="coApplicant">Co-Applicant</SelectItem>
                          <SelectItem value="guarantor">Guarantor</SelectItem>
                          <SelectItem value="both">Both</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {(hasCoApplicantOrGuarantor === 'coApplicant' || hasCoApplicantOrGuarantor === 'both') && (
                  <FormField
                    control={control}
                    name="personalDetails.numberOfCoApplicants"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Number of Co-Applicants</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            placeholder="Enter number of co-applicants"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {(hasCoApplicantOrGuarantor === 'guarantor' || hasCoApplicantOrGuarantor === 'both') && (
                  <FormField
                    control={control}
                    name="personalDetails.numberOfGuarantors"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Number of Guarantors</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Enter number of guarantors"
                            min={0}
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}


              </div>

              {(hasCoApplicantOrGuarantor === 'coApplicant' || hasCoApplicantOrGuarantor === 'both') &&
                [...Array(Number(numberOfCoApplicants) || 0)].map((_, index) => (
                  <div key={`coApplicant${index + 1}`} className="mt-6 border-t pt-6">
                    <h4 className="text-lg font-medium mb-4">Co-applicant {index + 1} Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.firstName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>First Name</RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter First Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.middleName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <StyledFormLabel>Middle Name</StyledFormLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Middle Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.lastName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Last Name</RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Last Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.mobile`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Mobile</RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Mobile Number" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.email`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <StyledFormLabel>Email</StyledFormLabel>
                            </FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="Enter Email" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.DOB`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Date of Birth </RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                onChange={(e) => {
                                  const date = new Date(e.target.value);
                                  const day = date.getDate();
                                  if (day >= 1 && day <= 31) {
                                    field.onChange(e.target.value);
                                  }
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.pan`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>PAN/Form 60</RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter PAN Number" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.aadhar`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Aadhar</RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Aadhar" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.otherDoc`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <StyledFormLabel>Voter ID / DL / Passport</StyledFormLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="eg. Voter Id : ABC123" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.gender`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Gender</RequiredLabel>
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Gender" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Male">Male</SelectItem>
                                <SelectItem value="Female">Female</SelectItem>
                                <SelectItem value="Third Gender">Third Gender</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.religion`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Religion</RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Religion" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.education`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Education</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Education Details" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.maritalStatus`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Marital Status</RequiredLabel></FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Marital Status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Single">Single</SelectItem>
                                <SelectItem value="Married">Married</SelectItem>
                                <SelectItem value="Divorced">Divorced</SelectItem>
                                <SelectItem value="Widow">Widow</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.fatherName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Father's Name</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Father's Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.motherName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Mother's Maiden Name</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Mother's Maiden Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {coApplicantsMaritalStatus?.[index]?.maritalStatus === 'Married' && (
                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.spouseName`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Name of Spouse</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter Spouse Name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.residentialStatus`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Residential Status</RequiredLabel></FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Residential Status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Indian">Indian</SelectItem>
                                <SelectItem value="Non-Resident Indian (NRI)">Non-Resident Indian (NRI)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {coApplicantsResidentialStatus?.[index]?.residentialStatus === 'Non-Resident Indian (NRI)' && (
                        <>
                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.visaNo`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  <StyledFormLabel>VISA Number</StyledFormLabel>
                                </FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter VISA Number" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.visaIssueDate`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  <RequiredLabel>VISA Issue Date </RequiredLabel>
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="date"
                                    {...field}
                                    onChange={(e) => {
                                      const date = new Date(e.target.value);
                                      const day = date.getDate();
                                      if (day >= 1 && day <= 31) {
                                        field.onChange(e.target.value);
                                      }
                                    }}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </>
                      )}

                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.numberOfFamilyMembers`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Number of Family Members</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="Enter number of family members"
                                min={1}
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Current Address Section */}
                    <div className="mt-6">
                      <h5 className="text-md font-medium mb-4">Current Address</h5>
                      <div className="grid grid-cols-1 gap-4">
                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.currentAddress`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Address</RequiredLabel></FormLabel>
                              <FormControl>
                                <Textarea placeholder="Enter full address" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.currentLandmark`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><StyledFormLabel>Landmark</StyledFormLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter Landmark" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.currentPincode`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>PIN Code</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter PIN Code"
                                  {...field}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    handlePincodeChange(e.target.value, 'coApplicant', index);
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.currentCity`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>City</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter City" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.currentDistrict`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>District</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter District" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.currentState`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>State</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter State" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.currentCountry`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Country</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter Country" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.currentResidentialType`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Residential Type</RequiredLabel></FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select Residential Type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Rented">Rented</SelectItem>
                                  <SelectItem value="Company Lease">Company Lease</SelectItem>
                                  <SelectItem value="Owned">Owned</SelectItem>
                                  <SelectItem value="Parental House">Parental House</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.currentResidingInMonths`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Residing in years</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter Number of Months" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Same as Permanent Address Radio */}
                    <div className="mt-6">
                      <FormField
                        control={control}
                        name={`personalDetails.coApplicants.${index}.sameAsPermanent`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Is Current Address same as Permanent?</RequiredLabel></FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                value={field.value}
                                className="flex space-x-4"
                              >
                                <FormItem>
                                  <RadioGroupItem value="Yes" id={`yes-${index}`} />
                                  <FormLabel htmlFor={`yes-${index}`} className="ml-2">Yes</FormLabel>
                                </FormItem>
                                <FormItem>
                                  <RadioGroupItem value="No" id={`no-${index}`} />
                                  <FormLabel htmlFor={`no-${index}`} className="ml-2">No</FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Permanent Address Section (Conditional) */}
                    {coApplicantsSameAsPermanent?.[index]?.sameAsPermanent === 'No' && (
                      <div className="mt-6">
                        <h5 className="text-md font-medium mb-4">Permanent Address</h5>
                        <div className="grid grid-cols-1 gap-4">
                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.permanentAddress`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>Address</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Textarea placeholder="Enter permanent address" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.permanentLandmark`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  <StyledFormLabel>Landmark</StyledFormLabel>
                                </FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter Landmark" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.permanentPincode`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>PIN Code</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter PIN Code" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.permanentCity`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>City</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter City" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.permanentDistrict`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>District</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter District" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.permanentState`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>State</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter State" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.permanentCountry`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>Country</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter Country" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.permanentResidentialType`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>Residential Type</RequiredLabel></FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select Residential Type" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="Rented">Rented</SelectItem>
                                    <SelectItem value="Company Lease">Company Lease</SelectItem>
                                    <SelectItem value="Owned">Owned</SelectItem>
                                    <SelectItem value="Parental House">Parental House</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.coApplicants.${index}.permanentResidingInMonths`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>Residing in years</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter Number of Months" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    )}

                    {/* Co-Applicant Communication Address */}
                    {coApplicantsSameAsPermanent?.[index]?.sameAsPermanent === 'No' && (
                      <div className="space-y-6">
                        <h3 className="text-xl font-medium mb-4">Communication Address</h3>
                        <FormField
                          control={control}
                          name={`personalDetails.coApplicants.${index}.communicationAddressType`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Communication Address</RequiredLabel></FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select Communication Address Source" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="current">Same as Current Address</SelectItem>
                                  <SelectItem value="permanent">Same as Permanent Address</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                          defaultValue={"current"}
                        />
                      </div>
                    )}
                  </div>
                ))
              }

              {/* Guarantor Section */}
              {(hasCoApplicantOrGuarantor === 'guarantor' || hasCoApplicantOrGuarantor === 'both') &&
                [...Array(Number(numberOfGuarantors) || 0)].map((_, index) => (
                  <div key={`guarantor${index + 1}`} className="mt-6 border-t pt-6">
                    <h4 className="text-lg font-medium mb-4">Guarantor {index + 1} Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.firstName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>First Name</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter First Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.middleName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <StyledFormLabel>Middle Name</StyledFormLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Middle Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.lastName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Last Name</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Last Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.mobile`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Mobile</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Mobile Number" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.email`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <StyledFormLabel>Email</StyledFormLabel>
                            </FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="Enter Email" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.DOB`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Date of Birth </RequiredLabel>
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                onChange={(e) => {
                                  const date = new Date(e.target.value);
                                  const day = date.getDate();
                                  if (day >= 1 && day <= 31) {
                                    field.onChange(e.target.value);
                                  }
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.pan`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>PAN/Form 60</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter PAN Number" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.aadhar`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Aadhar</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Aadhar" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.otherDoc`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <StyledFormLabel>Voter ID / DL / Passport</StyledFormLabel>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="eg. Voter Id : ABC123" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.gender`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Gender</RequiredLabel></FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Gender" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Male">Male</SelectItem>
                                <SelectItem value="Female">Female</SelectItem>
                                <SelectItem value="Third Gender">Third Gender</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.religion`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Religion</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Religion" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.education`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Education</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Education Details" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.maritalStatus`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Marital Status</RequiredLabel></FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Marital Status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Single">Single</SelectItem>
                                <SelectItem value="Married">Married</SelectItem>
                                <SelectItem value="Divorced">Divorced</SelectItem>
                                <SelectItem value="Widow">Widow</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.fatherName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Father's Name</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Father's Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.motherName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Mother's Maiden Name</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input placeholder="Enter Mother's Maiden Name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {guarantorsMaritalStatus?.[index]?.maritalStatus === 'Married' && (
                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.spouseName`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Name of Spouse</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter Spouse Name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.residentialStatus`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              <RequiredLabel>Residential Status</RequiredLabel>
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Residential Status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Indian">Resident Indian (RI)</SelectItem>
                                <SelectItem value="Non-Resident Indian (NRI)">Non-Resident Indian (NRI)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {guarantorsResidentialStatus?.[index]?.residentialStatus === 'Non-Resident Indian (NRI)' && (
                        <>
                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.visaNo`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  <StyledFormLabel>VISA Number</StyledFormLabel>
                                </FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter VISA Number" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.visaIssueDate`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  <RequiredLabel>VISA Issue Date </RequiredLabel>
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="date"
                                    {...field}
                                    onChange={(e) => {
                                      const date = new Date(e.target.value);
                                      const day = date.getDate();
                                      if (day >= 1 && day <= 31) {
                                        field.onChange(e.target.value);
                                      }
                                    }}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </>
                      )}

                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.numberOfFamilyMembers`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Number of Family Members</RequiredLabel></FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="Enter number of family members"
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Current Address Section */}
                    <div className="mt-6">
                      <h5 className="text-md font-medium mb-4">Current Address</h5>
                      <div className="grid grid-cols-1 gap-4">
                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.currentAddress`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Address</RequiredLabel></FormLabel>
                              <FormControl>
                                <Textarea placeholder="Enter full address" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.currentLandmark`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <StyledFormLabel>Landmark</StyledFormLabel>
                              </FormLabel>
                              <FormControl>
                                <Input placeholder="Enter Landmark" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.currentPincode`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>PIN Code</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter PIN Code"
                                  {...field}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    handlePincodeChange(e.target.value, 'guarantor', index);
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.currentCity`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>City</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter City" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.currentDistrict`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>District</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter District" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.currentState`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>State</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter State" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.currentCountry`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Country</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter Country" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.currentResidentialType`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Residential Type</RequiredLabel></FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select Residential Type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Rented">Rented</SelectItem>
                                  <SelectItem value="Company Lease">Company Lease</SelectItem>
                                  <SelectItem value="Owned">Owned</SelectItem>
                                  <SelectItem value="Parental House">Parental House</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.currentResidingInMonths`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Residing in years</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter Number of Months" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Same as Permanent Address Radio */}
                    <div className="mt-6">
                      <FormField
                        control={control}
                        name={`personalDetails.guarantors.${index}.sameAsPermanent`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Is Current Address same as Permanent?</RequiredLabel></FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                value={field.value}
                                className="flex space-x-4"
                              >
                                <FormItem>
                                  <RadioGroupItem value="Yes" id={`guarantor-yes-${index}`} />
                                  <FormLabel htmlFor={`guarantor-yes-${index}`} className="ml-2">Yes</FormLabel>
                                </FormItem>
                                <FormItem>
                                  <RadioGroupItem value="No" id={`guarantor-no-${index}`} />
                                  <FormLabel htmlFor={`guarantor-no-${index}`} className="ml-2">No</FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Permanent Address Section (Conditional) */}
                    {guarantorsSameAsPermanent?.[index]?.sameAsPermanent === 'No' && (
                      <div className="mt-6">
                        <h5 className="text-md font-medium mb-4">Permanent Address</h5>
                        <div className="grid grid-cols-1 gap-4">
                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.permanentAddress`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>Address</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Textarea placeholder="Enter permanent address" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.permanentLandmark`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  <StyledFormLabel>Landmark</StyledFormLabel>
                                </FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter Landmark" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.permanentPincode`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>PIN Code</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter PIN Code" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.permanentCity`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>City</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter City" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.permanentDistrict`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>District</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter District" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.permanentState`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>State</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter State" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.permanentCountry`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>Country</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter Country" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.permanentResidentialType`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>Residential Type</RequiredLabel></FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select Residential Type" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="Rented">Rented</SelectItem>
                                    <SelectItem value="Company Lease">Company Lease</SelectItem>
                                    <SelectItem value="Owned">Owned</SelectItem>
                                    <SelectItem value="Parental House">Parental House</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={control}
                            name={`personalDetails.guarantors.${index}.permanentResidingInMonths`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel><RequiredLabel>Residing in years</RequiredLabel></FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter Number of Months" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    )}

                    {/* Communication Address Section */}
                    {guarantorsSameAsPermanent?.[index]?.sameAsPermanent === 'No' && (
                      <div className="space-y-6">
                        <h3 className="text-xl font-medium mb-4">Communication Address</h3>
                        <FormField
                          control={control}
                          name={`personalDetails.guarantors.${index}.communicationAddressType`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Communication Address</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select Communication Address Source" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="current">Same as Current Address</SelectItem>
                                  <SelectItem value="permanent">Same as Permanent Address</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                          defaultValue={"current"}
                        />
                      </div>
                    )}
                  </div>
                ))
              }
            </div>
          </div>
        </Section>

        <Section
          title="Reference & Undertaking"
          isActive={activeSection === 'reference-undertaking'}
          onToggle={() => toggleSection('reference-undertaking')}
        >
          <div id="reference-undertaking" className="space-y-4">
            {/* References */}
            <div className="space-y-4">
              <h4 className="text-md font-semibold">References</h4>
              <div className="space-y-6">
                {fields.map((field, index) => (
                  <div key={field.id} className="border border-gray-300 p-6 rounded-xl relative">
                    <div className="absolute top-4 right-4">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => remove(index)}
                      >
                        <MinusCircle className="w-5 h-5" />
                      </Button>
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={control}
                          name={`personalDetails.references.${index}.name`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Name</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.references.${index}.mobile`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Mobile</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter mobile number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={control}
                        name={`personalDetails.references.${index}.address`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel><RequiredLabel>Address</RequiredLabel></FormLabel>
                            <FormControl>
                              <Textarea placeholder="Enter address" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={control}
                          name={`personalDetails.references.${index}.email`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email ID</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter email" type="email" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name={`personalDetails.references.${index}.relationship`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel><RequiredLabel>Relationship with Applicant</RequiredLabel></FormLabel>
                              <FormControl>
                                <Input placeholder="Enter relationship with applicant" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-dashed"
                  onClick={() => append({ name: '', mobile: '', address: '', email: '', relationship: '' })}
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Reference
                </Button>
              </div>
            </div>

            {/* Signature Verification */}
            <div className="space-y-4">
              <h4 className="text-md font-semibold">Signature Verification</h4>
              <FormField
                control={control}
                name="personalDetails.physicalSignatureVerification"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <RequiredLabel>
                        <FormLabel>
                          I verify that all the information provided above is correct
                        </FormLabel>
                      </RequiredLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
