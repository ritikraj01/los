"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/lib/auth";
import { useDataStore } from "@/app/lib/data";
import { useApplication } from '@/app/lib/application-context';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Label } from "@/app/components/ui/label";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { Customer, LoanType, Application, AppStatus } from "@/app/types";
import { KYCForm } from "@/app/components/application/kyc-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";


type CustomerType = "ETC" | "NTC";

export default function ApplicationForm({
  open,
  onClose,
  onSuccess,
  editApplication,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editApplication?: Application | null;
}) {
  const { user } = useAuth();
  const {
    createApplication,
    getCustomerById,
    saveApplicationForm,
    submitApplicationForm,
  } = useDataStore();
  const { setApplicationData } = useApplication();
  const router = useRouter();

  const [step, setStep] = useState<number>(1);
  const [loanType, setLoanType] = useState<LoanType | "">("");
  const [customerType, setCustomerType] = useState<CustomerType | "">("");
  const [custId, setCustId] = useState<string>("");
  const [leadId, setLeadId] = useState<string>("");
  const [existingCustomer, setExistingCustomer] = useState<Customer | null>(null);
  const [showKYCForm, setShowKYCForm] = useState<boolean>(false);
  const [applicationId, setApplicationId] = useState<string>("");

  // Initialize form for editing existing application
  useEffect(() => {
    if (editApplication) {
      setApplicationId(editApplication.id);
      setLoanType(editApplication.loanType);
      setLeadId(editApplication.leadId);
      setExistingCustomer(editApplication.customer);
      setCustomerType("ETC"); // Existing application means existing customer
      setStep(3); // Go directly to form step
    }
  }, [editApplication]);

  const handleSearchCustomer = async () => {
    if (!custId.trim()) {
      toast.error("Please enter a Customer ID");
      return;
    }
    try {
      const customer = await getCustomerById(custId);
      if (customer) {
        setExistingCustomer(customer);
        //const lastIndex = customer.applications?.length ? customer.applications.length - 1 : 0;
        const applicationId = customer.applications?.[0].id;

        if (user && !editApplication) {
          const newApp = await createApplication({
            customerId: customer.id,
            pincode: customer.pincode,
            loanType: loanType as LoanType,
            userId: user.id,
            leadId: leadId,
          });

          // Set application data in context
          setApplicationData({
            id: newApp.id,
            tempAppId: newApp.tempAppId || '',
            customerId: customer.id,
            loanType: loanType as LoanType,
            leadId: leadId,
            lastApplicationId: applicationId,
          });

          // Redirect to gold loan form
          if (loanType === LoanType.GOLD_LOAN) {
            router.push('/form/gold');
          } else if (loanType === LoanType.HOME_LOAN) {
            router.push('/form/home');
          } else if (loanType === LoanType.LOAN_AGAINST_SECURITIES) {
            router.push('/form/las');
          } else if (loanType === LoanType.LOAN_AGAINST_PROPERTY) {
            router.push('/form/lap');
          } else if (loanType === LoanType.PERSONAL_LOAN) {
            router.push('/form/pl');
          } else if (loanType === LoanType.BUSINESS_LOAN) {
            router.push('/form/bl');
          } else {
            router.push('/applications');
          }
        }
      } else {
        toast.error("Customer not found. Please check the Customer ID.");
      }
    } catch (error) {
      console.error("Error fetching customer:", error);
      toast.error("An error occurred while fetching customer data.");
    }
  };

  const handleNext = () => {
    if (step === 1) {
      if (!loanType) {
        toast.error("Please select a loan type");
        return;
      }
      if (!customerType) {
        toast.error("Please select if the customer is ETC or NTC");
        return;
      }
      if (!leadId.trim()) {
        toast.error("Please enter a Lead ID");
        return;
      }
      setStep(2);
      if (customerType === "NTC") {
        setShowKYCForm(true);
      }
    }
  };

  const handleCustomerCreated = async (customer: Customer) => {
    setExistingCustomer(customer);
    setShowKYCForm(false);
    setStep(3);

    if (user && !editApplication) {
      try {
        const newApp = await createApplication({
          customerId: customer.id,
          pincode: customer.pincode,
          loanType: loanType as LoanType,
          userId: user.id,
          leadId: leadId,
        });
        setApplicationId(newApp.id);

        // Set application data in context
        setApplicationData({
          id: newApp.id,
          tempAppId: newApp.tempAppId || '',
          customerId: customer.id,
          loanType: loanType as LoanType,
          leadId: leadId,
        });

        const existingKycData = JSON.parse(sessionStorage.getItem('kycData') || '{}');
        sessionStorage.setItem('kycData', JSON.stringify({
          ...existingKycData,
          applicationId: newApp.id,
          tempAppId: newApp.tempAppId || ''
        }));
        toast.success("KYC details saved. Please fill the loan application form.");
      } catch (error) {
        console.error("Error creating application:", error);
        toast.error("An error occurred while creating the application.");
      }
    }
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    const { name, value, type } = target;

  };


  const resetForm = () => {
    setStep(1);
    setLoanType("");
    setCustomerType("");
    setCustId("");
    setLeadId("");
    setExistingCustomer(null);
    setShowKYCForm(false);
    setApplicationId("");
  };

  const handleClose = () => {
    if (!editApplication) {
      resetForm();
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {editApplication ? "Edit Application" : "New Loan Application"}
          </DialogTitle>
          <DialogDescription>
            {step === 1 && "Select loan type, customer type, and enter lead ID"}
            {step === 2 && customerType === "ETC" && "Enter existing customer information"}
            {step === 2 && customerType === "NTC" && "Enter new customer information"}
          </DialogDescription>
        </DialogHeader>

        {step === 1 && !editApplication && (
          <div className="grid gap-6 py-4">
            <div className="grid gap-2">
              <Label htmlFor="leadId">Lead ID</Label>
              <Input
                id="leadId"
                placeholder="Enter Lead ID (e.g., LEAD-123456)"
                value={leadId}
                onChange={(e) => setLeadId(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="loanType">Loan Type</Label>
              <Select
                value={loanType}
                onValueChange={(value) => setLoanType(value as LoanType)}
              >
                <SelectTrigger id="loanType">
                  <SelectValue placeholder="Select loan type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={LoanType.GOLD_LOAN}>Gold Loan</SelectItem>
                  <SelectItem value={LoanType.HOME_LOAN}>Home Loan</SelectItem>
                  <SelectItem value={LoanType.BUSINESS_LOAN}>Business Loan</SelectItem>
                  <SelectItem value={LoanType.PERSONAL_LOAN}>Personal Loan</SelectItem>
                  <SelectItem value={LoanType.LOAN_AGAINST_SECURITIES}>Loan Against Securities</SelectItem>
                  <SelectItem value={LoanType.LOAN_AGAINST_PROPERTY}>Loan Against Property</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="customerType">Customer Type</Label>
              <Tabs
                value={customerType}
                onValueChange={(value) => setCustomerType(value as CustomerType)}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="ETC">Existing Customer (ETC)</TabsTrigger>
                  <TabsTrigger value="NTC">New Customer (NTC)</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            {customerType === "ETC" && (
              <div className="grid gap-2">
                <Label htmlFor="custId">Customer ID</Label>
                <div className="flex gap-2">
                  <Input
                    id="custId"
                    placeholder="Enter customer ID"
                    value={custId}
                    onChange={(e) => setCustId(e.target.value)}
                  />
                  <Button onClick={handleSearchCustomer}>Search</Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Enter the Customer ID to retrieve existing customer information.
                </p>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button onClick={handleNext}>Next</Button>
            </DialogFooter>
          </div>
        )}
        {showKYCForm && customerType === "NTC" && (
          <KYCForm
            onCancel={() => setStep(1)}
            onCustomerCreated={handleCustomerCreated}
            loanType={loanType}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
