'use client';

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/app/components/ui/form';
import { Input } from '@/app/components/ui/input';
import { Control, useWatch } from 'react-hook-form';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/app/components/ui/select';
import { Checkbox } from '@/app/components/ui/checkbox';
import { fetchPincodeData } from '@/app/lib/utils';
import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

// Add RequiredLabel component
function RequiredLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1">
      {children}
      <span className="text-red-500">*</span>
    </div>
  );
}

function StyledFormLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1 min-w-[150px] whitespace-nowrap">
      {children}
    </div>
  );
}

interface AccountDetailsProps {
  control: Control<any>;
  watch: any;
  setValue: any;
}

const OCCUPATION_TYPES = [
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
] as const;

const INDUSTRY_TYPES = [
  'Manufacturing',
  'Trader',
  'Service Provider',
  'Job Works',
  'Contractor',
  'Agriculture',
] as const;

const ORGANIZATION_TYPES = [
  'Central Govt.',
  'State Govt',
  'Pvt Sector',
  'Public Sector Units',
  'Defense',
  'Corporate',
  'Other Institution',
] as const;

const EMPLOYMENT_TYPES = [
  'Permanent',
  'Contractual',
  'Petainership',
  'Part time',
] as const;

const INCOME_RANGES = [
  '1,00,000-3,00,000',
  '3,00,000-5,00,000',
  '5,00,000-10,00,000',
  '10,00,000-25,00,000',
  '25,00,000 and above',
] as const;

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

export function AccountDetails({ control, watch, setValue }: AccountDetailsProps) {
  const [activeSection, setActiveSection] = useState<string>('employment-details');

  const toggleSection = (sectionId: string) => {
    setActiveSection(activeSection === sectionId ? '' : sectionId);
  };

  const sections = [
    { id: 'employment-details', title: 'Employment Details' },
    { id: 'banking-details', title: 'Banking Details' },
    { id: 'takeover-details', title: 'Takeover & Seller Details' }
  ];

  const hasExistingLoans = useWatch({
    control,
    name: "accountDetails.hasExistingLoans",
    defaultValue: false
  });

  const occupationType = useWatch({
    control,
    name: "accountDetails.occupationType",
    defaultValue: ''
  });

  const employerPincode = useWatch({
    control,
    name: "accountDetails.employerPincode",
    defaultValue: ''
  });

  const showBusinessFields = occupationType === 'Business';
  const showSalariedFields = occupationType === 'Salaried';
  const showEmployerFields = showSalariedFields || showBusinessFields;

  // Auto-fill address when pincode changes
  useEffect(() => {
    const fillAddressFromPincode = async () => {
      if (employerPincode && employerPincode.length === 6) {
        const addressData = await fetchPincodeData(employerPincode);
        if (addressData) {
          control._formValues.accountDetails.employerCity = addressData.city;
          control._formValues.accountDetails.employerDistrict = addressData.district;
          control._formValues.accountDetails.employerState = addressData.state;
          control._formValues.accountDetails.employerCountry = addressData.country;
        }
      }
    };

    fillAddressFromPincode();
  }, [employerPincode, control]);

  const fillAddressDetails = async (pincode: string, prefix: string) => {
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
      const data = await response.json();

      if (data[0].Status === "Success") {
        const postOffice = data[0].PostOffice[0];
        setValue(`${prefix}City`, postOffice.District);
        setValue(`${prefix}District`, postOffice.District);
        setValue(`${prefix}State`, postOffice.State);
        setValue(`${prefix}Country`, "India");
      }
    } catch (error) {
      console.error("Error fetching address details:", error);
    }
  };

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
        {/* Employment Details Section */}
        <Section
          title="Employment Details"
          isActive={activeSection === 'employment-details'}
          onToggle={() => toggleSection('employment-details')}
        >
          <div id="employment-details" className="space-y-4">
            <h3 className="text-lg font-semibold">Employment and Income Details</h3>

            <FormField
              control={control}
              name="accountDetails.householdIncome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Household Income in years (₹)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter total household income in years" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="accountDetails.occupationType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel><RequiredLabel>Occupation Type</RequiredLabel></FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select occupation type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {OCCUPATION_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="accountDetails.workExperienceMonths"
              render={({ field }) => (
                <FormItem>
                  <FormLabel><RequiredLabel>Total Work Experience in Service/Profession & Business (in months)</RequiredLabel></FormLabel>
                  <FormControl>
                    <Input type="number" min="0" placeholder="Enter work experience in months" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="accountDetails.currentWorkExperienceMonths"
              render={({ field }) => (
                <FormItem>
                  <FormLabel><RequiredLabel>Current Work Experience in Service/Profession & Business (in months)</RequiredLabel></FormLabel>
                  <FormControl>
                    <Input type="number" min="0" placeholder="Enter Current work experience in months" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {showBusinessFields && (
              <FormField
                control={control}
                name="accountDetails.industryType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel><RequiredLabel>Type of Industry</RequiredLabel></FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select industry type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {INDUSTRY_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {showSalariedFields && (
              <>
                <FormField
                  control={control}
                  name="accountDetails.organizationType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel><RequiredLabel>Organization Type</RequiredLabel></FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select organization type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {ORGANIZATION_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.employmentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel><RequiredLabel>Employment Type</RequiredLabel></FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select employment type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {EMPLOYMENT_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.monthlyNetSalary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel><RequiredLabel>Monthly Net Salary (₹)</RequiredLabel></FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Enter monthly net salary" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            {showEmployerFields && showSalariedFields && (
              <div className="space-y-4">
                <FormField
                  control={control}
                  name="accountDetails.employerBusinessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel><RequiredLabel>Employer Name</RequiredLabel></FormLabel>
                      <FormControl>
                        <Input placeholder="Enter employer name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.employerBusinessAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel><RequiredLabel>Employer Address</RequiredLabel></FormLabel>
                      <FormControl>
                        <Input placeholder="Enter employer address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={control}
                    name="accountDetails.employerLandmark"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><StyledFormLabel>Landmark</StyledFormLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter landmark" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerPincode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>Pincode</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter pincode"
                            {...field}
                            onBlur={(e) => {
                              field.onBlur();
                              if (e.target.value.length === 6) {
                                fillAddressDetails(e.target.value, "accountDetails.employer");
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
                    name="accountDetails.employerCity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>City</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter city" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerDistrict"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>District</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter district" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerState"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>State</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter state" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerCountry"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>Country</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter country" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerTelephone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><StyledFormLabel>Telephone (Landline)</StyledFormLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter telephone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerMobile"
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
              </div>
            )}


            {showEmployerFields && showBusinessFields && (
              <div className="space-y-4">
                <FormField
                  control={control}
                  name="accountDetails.employerBusinessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel><RequiredLabel>Business Name</RequiredLabel></FormLabel>
                      <FormControl>
                        <Input placeholder="Enter business name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.employerBusinessAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel><RequiredLabel>Business Address</RequiredLabel></FormLabel>
                      <FormControl>
                        <Input placeholder="Enter business address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={control}
                    name="accountDetails.employerLandmark"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><StyledFormLabel>Landmark</StyledFormLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter landmark" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerPincode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>Pincode</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter pincode"
                            {...field}
                            onBlur={(e) => {
                              field.onBlur();
                              if (e.target.value.length === 6) {
                                fillAddressDetails(e.target.value, "accountDetails.employer");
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
                    name="accountDetails.employerCity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>City</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter city" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerDistrict"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>District</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter district" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerState"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>State</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter state" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerCountry"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><RequiredLabel>Country</RequiredLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter country" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerTelephone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><StyledFormLabel>Telephone (Landline)</StyledFormLabel></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter telephone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.employerMobile"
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
              </div>
            )}

            <FormField
              control={control}
              name="accountDetails.netAnnualIncome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel><RequiredLabel>Net Annual Income Range</RequiredLabel></FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select income range" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {INCOME_RANGES.map((range) => (
                        <SelectItem key={range} value={range}>
                          ₹{range}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {showBusinessFields && (
              <FormField
                control={control}
                name="accountDetails.natureOfBusiness"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel><RequiredLabel>Nature of Business / Business Description</RequiredLabel></FormLabel>
                    <FormControl>
                      <Input placeholder="Enter nature of business or business description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* <FormField
              control={control}
              name="accountDetails.employedSinceMonths"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employed / Business since (In Months)</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" placeholder="Enter duration in months" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            /> */}
          </div>
        </Section>

        {/* Banking Details Section */}
        <Section
          title="Banking Details"
          isActive={activeSection === 'banking-details'}
          onToggle={() => toggleSection('banking-details')}
        >
          <div id="banking-details" className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Business/Salaried Account Details</h3>
            </div>
            {showBusinessFields && (

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">


                <FormField
                  control={control}
                  name="accountDetails.salariedOrBusinessAccountHolderName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel><RequiredLabel>Business Account Holder Name</RequiredLabel></FormLabel>
                      <FormControl>
                        <Input placeholder="Enter account holder name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="accountDetails.salariedOrBusinessAccountNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Business Account Number</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter account number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.salariedOrBusinessBankName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Business Account Bank Name</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter bank name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.salariedOrBusinessBranchName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Business Account Branch Name</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter branch name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.salariedOrBusinessAccountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Business Account Type</RequiredLabel>
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select account type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Savings">Savings</SelectItem>
                          <SelectItem value="Current">Current</SelectItem>
                          <SelectItem value="Overdraft">Overdraft</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.salariedOrBusinessIfscCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Business Account IFSC Code</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter IFSC code" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>)}


            {showSalariedFields && (<div className="grid grid-cols-1 md:grid-cols-2 gap-4">


              <FormField
                control={control}
                name="accountDetails.salariedOrBusinessAccountHolderName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel><RequiredLabel>Salaried Account Holder Name</RequiredLabel></FormLabel>
                    <FormControl>
                      <Input placeholder="Enter account holder name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name="accountDetails.salariedOrBusinessAccountNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Salaried Account Number</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter account number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="accountDetails.salariedOrBusinessBankName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Salaried Account Bank Name</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter bank name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="accountDetails.salariedOrBusinessBranchName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Salaried Account Branch Name</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter branch name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="accountDetails.salariedOrBusinessAccountType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Salaried Account Type</RequiredLabel>
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select account type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Savings">Savings</SelectItem>
                        <SelectItem value="Current">Current</SelectItem>
                        <SelectItem value="Overdraft">Overdraft</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="accountDetails.salariedOrBusinessIfscCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Salaried Account IFSC Code</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter IFSC code" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>)}

            {/* Add Another Account Button */}
            <div className="flex justify-end mt-4">
              <button
                type="button"
                onClick={() => {
                  const currentAccounts = watch("accountDetails.additionalAccounts") || [];
                  setValue("accountDetails.additionalAccounts", [...currentAccounts, {
                    accountHolderName: "",
                    accountNo: "",
                    bankName: "",
                    branchName: "",
                    accountType: "",
                    ifscCode: ""
                  }]);
                }}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
              >
                Add Another Account
              </button>
            </div>

            {/* Additional Account Details */}
            {(watch("accountDetails.additionalAccounts") || []).map((_: any, index: number) => (
              <div key={index} className="mt-6 p-4 border rounded-lg bg-gray-50">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-md font-semibold">Additional Account {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => {
                      const currentAccounts = watch("accountDetails.additionalAccounts");
                      const newAccounts = currentAccounts.filter((_: any, i: number) => i !== index);
                      setValue("accountDetails.additionalAccounts", newAccounts);
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={control}
                    name={`accountDetails.additionalAccounts.${index}.accountHolderName`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Account Holder Name</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter account holder name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name={`accountDetails.additionalAccounts.${index}.accountNo`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Account Number</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter account number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name={`accountDetails.additionalAccounts.${index}.bankName`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Bank Name</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter bank name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name={`accountDetails.additionalAccounts.${index}.branchName`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Branch Name</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter branch name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name={`accountDetails.additionalAccounts.${index}.accountType`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>Account Type</RequiredLabel>
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select account type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Savings">Savings</SelectItem>
                            <SelectItem value="Current">Current</SelectItem>
                            <SelectItem value="Overdraft">Overdraft</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name={`accountDetails.additionalAccounts.${index}.ifscCode`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <RequiredLabel>IFSC Code</RequiredLabel>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter IFSC code" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            ))}

            {/* Repayment Mode */}
            <div id="repayment-mode">
              <FormField
                control={control}
                name="accountDetails.repaymentMode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Repayment Mode</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select repayment mode" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Standing Instruction">Standing Instruction</SelectItem>
                        <SelectItem value="NACH">NACH</SelectItem>
                        <SelectItem value="PDC">PDC</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Loan Repayment Account Details */}
            <div id="loan-repayment" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Loan Repayment Account Details for SI/NACH</h3>
              </div>

              {/* Existing Account Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={control}
                  name="accountDetails.accountNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Account Number</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter account number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.accountHolderName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Holder Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter account holder name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.bankName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Bank Name</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter bank name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.branchName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Branch Name</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter branch name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.accountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>Account Type</RequiredLabel>
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select account type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Savings">Savings</SelectItem>
                          <SelectItem value="Current">Current</SelectItem>
                          <SelectItem value="Overdraft">Overdraft</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.ifscCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredLabel>IFSC Code</RequiredLabel>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Enter IFSC code" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* SI/NACH Start Date */}
            <div id="si-nach">
              <FormField
                control={control}
                name="accountDetails.siNachStartDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SI/NACH Start Date (1st to 20th of month)</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        onChange={(e) => {
                          const date = new Date(e.target.value);
                          const day = date.getDate();
                          if (day >= 1 && day <= 20) {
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

            {/* Disbursement Schedule */}
            <div id="disbursement" className="space-y-4">
              <h3 className="text-lg font-semibold">Disbursement Schedule</h3>
              <FormField
                control={control}
                name="accountDetails.numberOfTranches"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Tranches</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Existing Loans */}
            <div id="existing-loans" className="space-y-4">
              <FormField
                control={control}
                name="accountDetails.hasExistingLoans"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Do you have any existing loans?</FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              {hasExistingLoans && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <FormField
                    control={control}
                    name="accountDetails.existingLoanAccountNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Loan Account Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter loan account number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.existingLoanBankName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bank/Financial Institution Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter bank/institution name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.existingLoanProductName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter product name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.existingLoanSanctionedAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sanctioned Amount</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="Enter sanctioned amount" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.existingLoanOutstanding"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Present Outstanding</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="Enter outstanding amount" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name="accountDetails.existingLoanEMI"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>EMI</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="Enter EMI amount" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </div>
          </div>
        </Section>

        {/* Takeover & Seller Details Section */}
        <Section
          title="Takeover & Seller/Builder Details"
          isActive={activeSection === 'takeover-details'}
          onToggle={() => toggleSection('takeover-details')}
        >
          <div id="takeover-details" className="space-y-4">
            {/* Takeover Loan Details */}
            <div id="takeover-loan" className="space-y-4">
              <FormField
                control={control}
                name="accountDetails.isTakeover"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>In case Takeover, Name of the company & existing loan details to be mention</FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              {useWatch({
                control,
                name: "accountDetails.isTakeover",
                defaultValue: false
              }) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <FormField
                      control={control}
                      name="accountDetails.takeoverCompanyName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company/ Bank name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter company/bank name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={control}
                      name="accountDetails.takeoverLoanAccountNo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Loan Ac No</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter loan account number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={control}
                      name="accountDetails.takeoverProductName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter product name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={control}
                      name="accountDetails.takeoverSanctionedAmount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sanctioned Amount</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Enter sanctioned amount" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={control}
                      name="accountDetails.takeoverPresentOutstanding"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Present outstanding</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Enter present outstanding amount" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={control}
                      name="accountDetails.takeoverEmiAmount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>EMI Amount</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Enter EMI amount" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
            </div>

            {/* Sellers/Builders Details */}
            <div id="seller-builder" className="space-y-4">
              <h3 className="text-lg font-semibold">Sellers/Builders Details for DD or Pay Order</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={control}
                  name="accountDetails.sellerBuilderName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name of Seller/Builder</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter seller/builder name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.sellerBuilderAccountNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter account number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.sellerBuilderAccountHolderName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Holder Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter account holder name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.sellerBuilderBankName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter bank name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.sellerBuilderBranchName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Branch Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter branch name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name="accountDetails.sellerBuilderIfscCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>IFSC Code</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter IFSC code" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
