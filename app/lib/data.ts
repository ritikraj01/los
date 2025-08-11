"use client";

import { create } from "zustand";
import {
  Customer,
  Application,
  ActivityLog,
  LoanType,
  LoanFormData,
  KycFormData,
  Availability,
} from "@/app/types";
import { useAuth } from "./auth";

interface DataState {
  // Customer methods
  addCustomer: (customerData: KycFormData) => Promise<Customer>;
  getCustomerById: (custId: string) => Promise<Customer | null>;
  getCustomerByPhone: (phone: string) => Promise<Customer | null>;
  getCustomersByPincode: (pincode: string) => Promise<Customer[]>;
  updateCustomerKyc: (custId: string, verified: boolean, userId: string) => Promise<boolean>;

  // User methods
  updateAvailability: (userId: string, availability: Availability) => Promise<boolean>;
  updateUser: (userId: string, userData: {
    username?: string;
    name?: string;
    email?: string;
    mobile?: string;
    password?: string;
  }) => Promise<boolean>;

  // Application methods
  createApplication: (data: {
    customerId: string,
    pincode: string,
    loanType: LoanType,
    userId: string,
    leadId: string;
  }) => Promise<Application>;
  getApplicationsByPincode: (pincode: string) => Promise<Application[]>;
  getApplicationsForCreditChecker: () => Promise<Application[]>;
  getApplicationsForCreditL2Checker: () => Promise<Application[]>;
  getApplicationsForCreditL3Checker: () => Promise<Application[]>;
  getApplicationsForCreditL4Checker: () => Promise<Application[]>;
  getApplicationsForCreditL5Checker: () => Promise<Application[]>;
  getApplicationsForCreditFinalChecker: () => Promise<Application[]>;
  getApplicationById: (id: string) => Promise<Application | null>;
  getActivitiesByApplicationId: (appId: string) => Promise<ActivityLog[]>;
  saveApplicationForm: (
    appId: string,
    formData: LoanFormData,
    userId: string
  ) => Promise<Application | null>;
  submitApplicationForm: (
    appId: string,
    formData: LoanFormData,
    userId: string
  ) => Promise<Application | null>;
  approveApplication: (
    appId: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;
  rejectApplication: (
    appId: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;

  // Credit actions
  performCreditAction: (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;
  performCreditL1Action: (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;
  performCreditL2Action: (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;
  performCreditL3Action: (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;
  performCreditL4Action: (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;
  performCreditL5Action: (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;
  performCreditFinalAction: (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;
  performAdminCreditAction: (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ) => Promise<Application | null>;
}

export const useDataStore = create<DataState>()(() => ({
  // Customer methods
  addCustomer: async (customerData: KycFormData): Promise<Customer> => {
    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...customerData,
          name: `${customerData.firstName} ${customerData.middleName || ''} ${customerData.lastName}`.trim()
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || 'Failed to create customer');
      }

      const customer = await response.json();
      return customer;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  },

  getCustomerById: async (custId: string): Promise<Customer | null> => {
    try {
      const response = await fetch(`/api/customers?custId=${encodeURIComponent(custId)}`);

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch customer');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching customer by ID:', error);
      return null;
    }
  },

  getCustomerByPhone: async (phone: string): Promise<Customer | null> => {
    try {
      const response = await fetch(`/api/customers?phone=${encodeURIComponent(phone)}`);

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch customer');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching customer by phone:', error);
      return null;
    }
  },

  getCustomersByPincode: async (pincode: string): Promise<Customer[]> => {
    try {
      const response = await fetch(`/api/customers?pincode=${encodeURIComponent(pincode)}`);

      if (!response.ok) {
        throw new Error('Failed to fetch customers');
      }

      const customers = await response.json();
      return Array.isArray(customers) ? customers : [];
    } catch (error) {
      console.error('Error fetching customers by pincode:', error);
      throw error;
    }
  },

  updateCustomerKyc: async (custId: string, verified: boolean, userId: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/customers/${encodeURIComponent(custId)}/kyc`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verified, userId }),
      });

      return response.ok;
    } catch (error) {
      console.error('Error updating customer KYC:', error);
      return false;
    }
  },

  // User methods
  updateAvailability: async (userId: string, availability: Availability): Promise<boolean> => {
    try {
      const response = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availability }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || 'Failed to update availability');
      }

      return true;
    } catch (error) {
      console.error('Error updating availability:', error);
      return false;
    }
  },

  updateUser: async (userId: string, userData: {
    username?: string;
    name?: string;
    email?: string;
    mobile?: string;
    password?: string;
  }): Promise<boolean> => {
    try {
      const response = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      return response.ok;
    } catch (error) {
      console.error('Error updating user:', error);
      return false;
    }
  },

  // Application methods
  createApplication: async (data): Promise<Application> => {
    try {
      const user = useAuth.getState().user;
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, userId: user?.id }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || 'Failed to create application');
      }

      const application = await response.json();
      return application;
    } catch (error) {
      console.error('Error creating application:', error);
      throw error;
    }
  },

  getApplicationsByPincode: async (pincode: string): Promise<Application[]> => {
    try {
      const response = await fetch(`/api/applications?pincode=${encodeURIComponent(pincode)}`);

      if (!response.ok) {
        throw new Error('Failed to fetch applications');
      }

      const applications = await response.json();
      return Array.isArray(applications) ? applications : [];
    } catch (error) {
      console.error('Error fetching applications by pincode:', error);
      throw error;
    }
  },

  getApplicationsForCreditChecker: async (): Promise<Application[]> => {
    try {
      const response = await fetch('/api/applications/credit-checker');

      if (!response.ok) {
        throw new Error('Failed to fetch applications for credit checker');
      }

      const applications = await response.json();
      return Array.isArray(applications) ? applications : [];
    } catch (error) {
      console.error('Error fetching applications for credit checker:', error);
      throw error;
    }
  },

  getApplicationsForCreditL2Checker: async (): Promise<Application[]> => {
    try {
      const response = await fetch('/api/applications/credit-l2-checker');

      if (!response.ok) {
        throw new Error('Failed to fetch applications for credit L2 checker');
      }

      const applications = await response.json();
      return Array.isArray(applications) ? applications : [];
    } catch (error) {
      console.error('Error fetching applications for credit L2 checker:', error);
      throw error;
    }
  },

  getApplicationsForCreditL3Checker: async (): Promise<Application[]> => {
    try {
      const response = await fetch('/api/applications/credit-l3-checker');

      if (!response.ok) {
        throw new Error('Failed to fetch applications for credit L3 checker');
      }

      const applications = await response.json();
      return Array.isArray(applications) ? applications : [];
    } catch (error) {
      console.error('Error fetching applications for credit L3 checker:', error);
      throw error;
    }
  },

  getApplicationsForCreditL4Checker: async (): Promise<Application[]> => {
    try {
      const response = await fetch('/api/applications/credit-l4-checker');

      if (!response.ok) {
        throw new Error('Failed to fetch applications for credit L4 checker');
      }

      const applications = await response.json();
      return Array.isArray(applications) ? applications : [];
    } catch (error) {
      console.error('Error fetching applications for credit L4 checker:', error);
      throw error;
    }
  },

  getApplicationsForCreditL5Checker: async (): Promise<Application[]> => {
    try {
      const response = await fetch('/api/applications/credit-l5-checker');

      if (!response.ok) {
        throw new Error('Failed to fetch applications for credit L5 checker');
      }

      const applications = await response.json();
      return Array.isArray(applications) ? applications : [];
    } catch (error) {
      console.error('Error fetching applications for credit L5 checker:', error);
      throw error;
    }
  },

  getApplicationsForCreditFinalChecker: async (): Promise<Application[]> => {
    try {
      const response = await fetch('/api/applications/credit-final-checker');

      if (!response.ok) {
        throw new Error('Failed to fetch applications for credit final checker');
      }

      const applications = await response.json();
      return Array.isArray(applications) ? applications : [];
    } catch (error) {
      console.error('Error fetching applications for credit final checker:', error);
      throw error;
    }
  },

  getApplicationById: async (id: string): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(id)}`);

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch application');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching application by ID:', error);
      return null;
    }
  },

  getActivitiesByApplicationId: async (appId: string): Promise<ActivityLog[]> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/activities`);

      if (!response.ok) {
        throw new Error("Failed to fetch activities");
      }

      const activities = await response.json();
      return Array.isArray(activities) ? activities : [];
    } catch (error) {
      console.error('Error fetching activities:', error);
      return [];
    }
  },

  saveApplicationForm: async (appId: string, formData: LoanFormData, userId: string): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save", formData, userId }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error saving application form:', error);
      return null;
    }
  },

  submitApplicationForm: async (appId: string, formData: LoanFormData, userId: string): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit", formData, userId }),
      });
      console.log(response);

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error submitting application form:', error);
      return null;
    }
  },

  approveApplication: async (appId: string, userId: string, comment: string): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve", userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error approving application:', error);
      return null;
    }
  },

  rejectApplication: async (appId: string, userId: string, comment: string): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject", userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error rejecting application:', error);
      return null;
    }
  },

  // Credit actions
  performCreditAction: async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-action`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType, userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error performing credit action:', error);
      return null;
    }
  },

  performCreditL1Action: async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-l1-action`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType, userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error performing credit L1 action:', error);
      return null;
    }
  },

  performCreditL2Action: async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-l2-action`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType, userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error performing credit L2 action:', error);
      return null;
    }
  },

  performCreditL3Action: async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-l3-action`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType, userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error performing credit L3 action:', error);
      return null;
    }
  },

  performCreditL4Action: async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-l4-action`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType, userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error performing credit L4 action:', error);
      return null;
    }
  },

  performCreditL5Action: async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-l5-action`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType, userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error performing credit L5 action:', error);
      return null;
    }
  },

  performCreditFinalAction: async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-final-action`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType, userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error performing credit final action:', error);
      return null;
    }
  },

  performAdminCreditAction: async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
  ): Promise<Application | null> => {
    try {
      const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-admin-action`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType, userId, comment }),
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error performing admin credit action:', error);
      return null;
    }
  },
}));