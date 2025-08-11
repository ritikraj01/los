"use client";

import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/app/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import { Label } from "@/app/components/ui/label";
import { UserType, AppStatus } from "@/app/types";
import { useToast } from "@/app/hooks/use-toast";

interface CreditActionDialogProps {
    open: boolean;
    onClose: () => void;
    applicationId: string;
    onActionComplete: () => void;
    performCreditAction: (
        appId: string,
        actionType: string,
        userId: string,
        comment: string
    ) => Promise<any>;
    userId: string;
    userType: UserType;
}

const getAllActions = (userTypes: UserType | UserType[]) => {
    const types = Array.isArray(userTypes) ? userTypes : [userTypes];
    const actions = types.flatMap(userType => {
        switch (userType) {
            case UserType.CREDIT_CHECKER:
                return [
                    { value: AppStatus.CREDIT_APPROVED, label: "Credit Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.CREDIT_L1_CHECKER:
                return [
                    { value: AppStatus.CREDIT_APPROVED, label: "Credit Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.CREDIT_L2_CHECKER:
                return [
                    { value: AppStatus.CREDIT_APPROVED, label: "Credit Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.CREDIT_L3_CHECKER:
                return [
                    { value: AppStatus.CREDIT_APPROVED, label: "Credit Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.CREDIT_L4_CHECKER:
                return [
                    { value: AppStatus.CREDIT_APPROVED, label: "Credit Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.CREDIT_L5_CHECKER:
                return [
                    { value: AppStatus.CREDIT_APPROVED, label: "Credit Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.ADMIN:
                return [
                    { value: AppStatus.DRAFT, label: "Draft" },
                    { value: AppStatus.FORM_SUBMITTED, label: "Form Submitted" },
                    { value: AppStatus.CREDIT_APPROVED, label: "Credit Approved" },
                    { value: AppStatus.CREDIT_FILLED, label: "Credit Filled" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                    { value: AppStatus.SALES_APPROVED, label: "Sales Approved" },
                    { value: AppStatus.OPS_FILLED, label: "Ops Filled" },
                    { value: AppStatus.OPS_APPROVED, label: "Ops Approved" },
                    { value: AppStatus.COLLECTION_FILLED, label: "Collection Filled" },
                    { value: AppStatus.COLLECTION_APPROVED, label: "Collection Approved" },
                ];
            case UserType.SALES_CHECKER:
                return [
                    { value: AppStatus.REJECTED, label: "Reject" },
                    { value: AppStatus.SALES_APPROVED, label: "Sales Approved" },
                ];
            case UserType.SALES_L1_CHECKER:
                return [
                    { value: AppStatus.REJECTED, label: "Reject" },
                    { value: AppStatus.SALES_APPROVED, label: "Sales Approved" },
                ];
            case UserType.SALES_L2_CHECKER:
                return [
                    { value: AppStatus.REJECTED, label: "Reject" },
                    { value: AppStatus.SALES_APPROVED, label: "Sales Approved" },
                ];
            case UserType.SALES_L3_CHECKER:
                return [
                    { value: AppStatus.REJECTED, label: "Reject" },
                    { value: AppStatus.SALES_APPROVED, label: "Sales Approved" },
                ];
            case UserType.SALES_L4_CHECKER:
                return [
                    { value: AppStatus.REJECTED, label: "Reject" },
                    { value: AppStatus.SALES_APPROVED, label: "Sales Approved" },
                ];
            case UserType.SALES_L5_CHECKER:
                return [
                    { value: AppStatus.REJECTED, label: "Reject" },
                    { value: AppStatus.SALES_APPROVED, label: "Sales Approved" },
                ];
            case UserType.OPS_CHECKER:
                return [
                    { value: AppStatus.OPS_APPROVED, label: "Ops Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.OPS_L1_CHECKER:
                return [
                    { value: AppStatus.OPS_APPROVED, label: "Ops Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.OPS_L2_CHECKER:
                return [
                    { value: AppStatus.OPS_APPROVED, label: "Ops Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.OPS_L3_CHECKER:
                return [
                    { value: AppStatus.OPS_APPROVED, label: "Ops Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.COLLECTION_OFFICER:
                return [
                    { value: AppStatus.COLLECTION_APPROVED, label: "Collection Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.AREA_COLLECTION_MANAGER:
                return [
                    { value: AppStatus.COLLECTION_APPROVED, label: "Collection Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.NATIONAL_COLLECTION_HEAD:
                return [
                    { value: AppStatus.COLLECTION_APPROVED, label: "Collection Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            case UserType.OVERALL_COLLECTION_HEAD:
                return [
                    { value: AppStatus.COLLECTION_APPROVED, label: "Collection Approved" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                ];
            default:
                return [
                    { value: AppStatus.CREDIT_APPROVED, label: "Credit Approved" },
                    { value: AppStatus.CREDIT_FILLED, label: "Credit Filled" },
                    { value: AppStatus.REJECTED, label: "Reject" },
                    { value: AppStatus.SALES_APPROVED, label: "Sales Approved" },
                ];
        }
    });
    // Remove duplicates by value
    const seen = new Set();
    return actions.filter(action => {
        if (seen.has(action.value)) return false;
        seen.add(action.value);
        return true;
    });
};


const REVOKE_ACTION_VALUE = '__REVOKE__'
const RECO_ACTION_VALUE = '__RECO__'

// New function to handle revoke actions with admin privileges
const performRevokeAction = async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
): Promise<any> => {
    try {
        const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-admin-action`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ actionType, userId, comment }),
        });

        if (!response.ok) {
            throw new Error('Failed to perform revoke action');
        }

        return await response.json();
    } catch (error) {
        console.error('Error performing revoke action:', error);
        throw error;
    }
};

// New function to handle reco actions with admin privileges
const performRecoAction = async (
    appId: string,
    actionType: string,
    userId: string,
    comment: string
): Promise<any> => {
    try {
        const response = await fetch(`/api/applications/${encodeURIComponent(appId)}/credit-admin-action`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ actionType, userId, comment }),
        });

        if (!response.ok) {
            throw new Error('Failed to perform reco action');
        }

        return await response.json();
    } catch (error) {
        console.error('Error performing reco action:', error);
        throw error;
    }
};

const getActions = (userTypes: UserType | UserType[]) => {
    const types = Array.isArray(userTypes) ? userTypes : [userTypes];
    let actions = [];

    actions = getAllActions(types);

    // Add Revoke option for all user types
    return [
        ...actions,
        { value: REVOKE_ACTION_VALUE, label: 'Revoke (Revert to Previous Status)' },
        { value: RECO_ACTION_VALUE, label: "Reco (revert to next status)" },
    ];
};

export default function CreditActionDialog({
    open,
    onClose,
    applicationId,
    onActionComplete,
    performCreditAction,
    userId,
    userType,
}: Omit<CreditActionDialogProps, 'userType'> & { userType: UserType | UserType[] }) {
    const [actionType, setActionType] = useState<string>("");
    const [comment, setComment] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    let actions = getActions(userType);

    const handleSubmit = async () => {
        if (!actionType) {
            toast({
                title: "Error",
                description: "Please select an action type",
                variant: "destructive",
            });
            return;
        }
        if (!comment.trim()) {
            toast({
                title: "Error",
                description: "Please provide a comment",
                variant: "destructive",
            });
            return;
        }
        setIsLoading(true);
        try {
            let finalActionType = actionType;
            if (actionType === REVOKE_ACTION_VALUE) {
                await performRevokeAction(applicationId, finalActionType, userId, comment);
            } else if (actionType === RECO_ACTION_VALUE) {
                await performRecoAction(applicationId, finalActionType, userId, comment);
            } else {
                // Use the regular performCreditAction for non-revoke actions
                await performCreditAction(applicationId, finalActionType, userId, comment);
            }

            toast({
                title: "Success",
                description: actionType === REVOKE_ACTION_VALUE ? "Application status revoked to previous state." : "Credit action performed successfully",
            });
            onActionComplete();
            onClose();
            setActionType("");
            setComment("");
        } catch (error) {
            console.error("Error performing credit action:", error);
            toast({
                title: "Error",
                description: "Failed to perform credit action",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        setActionType("");
        setComment("");
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Perform Action</DialogTitle>
                    <DialogDescription>
                        Select an action and provide a comment for this application.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="action" className="text-right">
                            Action
                        </Label>
                        <Select value={actionType} onValueChange={(value) => setActionType(value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select action type" />
                            </SelectTrigger>
                            <SelectContent>
                                {actions.map((action) => (
                                    <SelectItem key={action.value} value={action.value}>
                                        {action.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="comment" className="text-right">
                            Comment
                        </Label>
                        <Textarea
                            id="comment"
                            className="col-span-3"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Enter your comment"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={handleClose} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={isLoading}>
                        {isLoading ? "Processing..." : "Submit"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
} 