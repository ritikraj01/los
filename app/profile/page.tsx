"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/lib/auth";
import { useDataStore } from "@/app/lib/data";
import { MainLayout } from "@/app/components/layout/main-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Badge } from "@/app/components/ui/badge";
import { Separator } from "@/app/components/ui/separator";
import { useToast } from "@/app/hooks/use-toast";
import { UserType, Availability } from "@/app/types";
import {
    User,
    Edit,
    Save,
    X,
    MapPin,
    Building,
    Globe,
    Shield,
    Eye,
    EyeOff,
    Loader2
} from "lucide-react";

interface ProfileFormData {
    username: string;
    name: string;
    email?: string;
    mobile?: string;
    password: string;
    confirmPassword: string;
}

export default function ProfilePage(): JSX.Element {
    const { user, refreshUser } = useAuth();
    const { updateUser } = useDataStore();
    const { toast } = useToast();

    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [formData, setFormData] = useState<ProfileFormData>({
        username: "",
        name: "",
        email: "",
        mobile: "",
        password: "",
        confirmPassword: ""
    });

    // Initialize form data when user data is available
    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username || "",
                name: user.name || "",
                email: user.email || "",
                mobile: user.mobile || "",
                password: "",
                confirmPassword: ""
            });
        }
    }, [user]);

    const handleInputChange = (field: keyof ProfileFormData, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSave = async () => {
        if (!user) return;

        // Validate passwords match
        if (formData.password && formData.password !== formData.confirmPassword) {
            toast({
                title: "Error",
                description: "Passwords do not match",
                variant: "destructive",
            });
            return;
        }

        // Validate password length if provided
        if (formData.password && formData.password.length < 6) {
            toast({
                title: "Error",
                description: "Password must be at least 6 characters long",
                variant: "destructive",
            });
            return;
        }

        setIsLoading(true);
        try {
            const updateData: any = {
                username: formData.username,
                name: formData.name,
                email: formData.email,
                mobile: formData.mobile,
            };

            // Only include password if it's been changed
            if (formData.password) {
                updateData.password = formData.password;
            }

            const success = await updateUser(user.id, updateData);

            if (success) {
                // Refresh user data
                await refreshUser(user.id);

                // Clear password fields
                setFormData(prev => ({
                    ...prev,
                    password: "",
                    confirmPassword: ""
                }));

                setIsEditing(false);

                toast({
                    title: "Success",
                    description: "Profile updated successfully",
                });
            } else {
                throw new Error("Failed to update profile");
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to update profile",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        if (user) {
            setFormData({
                username: user.username || "",
                name: user.name || "",
                email: user.email || "",
                mobile: user.mobile || "",
                password: "",
                confirmPassword: ""
            });
        }
        setIsEditing(false);
    };

    const getUserTypeDisplayName = (userType: UserType) => {
        const typeMap: Record<UserType, string> = {
            [UserType.ADMIN]: "Administrator",
            [UserType.SALES_MAKER]: "Sales Maker",
            [UserType.SALES_CHECKER]: "Sales Checker",
            [UserType.SALES_L1_CHECKER]: "Sales L1 Checker",
            [UserType.SALES_L2_CHECKER]: "Sales L2 Checker",
            [UserType.SALES_L3_CHECKER]: "Sales L3 Checker",
            [UserType.SALES_L4_CHECKER]: "Sales L4 Checker",
            [UserType.SALES_L5_CHECKER]: "Sales L5 Checker",
            [UserType.CREDIT_MAKER]: "Credit Maker",
            [UserType.CREDIT_CHECKER]: "Credit Checker",
            [UserType.CREDIT_L1_CHECKER]: "Credit L1 Checker",
            [UserType.CREDIT_L2_CHECKER]: "Credit L2 Checker",
            [UserType.CREDIT_L3_CHECKER]: "Credit L3 Checker",
            [UserType.CREDIT_L4_CHECKER]: "Credit L4 Checker",
            [UserType.CREDIT_L5_CHECKER]: "Credit L5 Checker",
            [UserType.OPS_MAKER]: "Operations Maker",
            [UserType.OPS_CHECKER]: "Operations Checker",
            [UserType.OPS_L1_CHECKER]: "Operations L1 Checker",
            [UserType.OPS_L2_CHECKER]: "Operations L2 Checker",
            [UserType.OPS_L3_CHECKER]: "Operations L3 Checker",
            [UserType.COLLECTION_OFFICER]: "Collection Officer",
            [UserType.AREA_COLLECTION_MANAGER]: "Area Collection Manager",
            [UserType.NATIONAL_COLLECTION_HEAD]: "National Collection Head",
            [UserType.OVERALL_COLLECTION_HEAD]: "Overall Collection Head",
            [UserType.SUPER_ADMIN]: "Super Administrator",
        };
        return typeMap[userType] || userType;
    };

    if (!user) {
        return (
            <MainLayout>
                <div className="flex items-center justify-center h-96">
                    <p className="text-muted-foreground">Loading profile...</p>
                </div>
            </MainLayout>
        );
    }

    return (
        <MainLayout>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Profile</h1>
                        <p className="text-muted-foreground">
                            Manage your account information and settings
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {!isEditing ? (
                            <Button onClick={() => setIsEditing(true)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit Profile
                            </Button>
                        ) : (
                            <>
                                <Button variant="outline" onClick={handleCancel} disabled={isLoading}>
                                    <X className="h-4 w-4 mr-2" />
                                    Cancel
                                </Button>
                                <Button onClick={handleSave} disabled={isLoading}>
                                    {isLoading ? (
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : (
                                        <Save className="h-4 w-4 mr-2" />
                                    )}
                                    Save Changes
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Personal Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Personal Information
                            </CardTitle>
                            <CardDescription>
                                Your basic account details
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <Input
                                    id="username"
                                    value={formData.username}
                                    onChange={(e) => handleInputChange("username", e.target.value)}
                                    disabled={!isEditing}
                                    placeholder="Enter username"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="name">Full Name</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => handleInputChange("name", e.target.value)}
                                    disabled={!isEditing}
                                    placeholder="Enter full name"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email || ""}
                                    onChange={(e) => handleInputChange("email", e.target.value)}
                                    disabled={!isEditing}
                                    placeholder="Enter email address"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="mobile">Mobile Number</Label>
                                <Input
                                    id="mobile"
                                    value={formData.mobile || ""}
                                    onChange={(e) => handleInputChange("mobile", e.target.value)}
                                    disabled={!isEditing}
                                    placeholder="Enter mobile number"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Account Security */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                Account Security
                            </CardTitle>
                            <CardDescription>
                                Change your password
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="password">New Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        value={formData.password}
                                        onChange={(e) => handleInputChange("password", e.target.value)}
                                        disabled={!isEditing}
                                        placeholder="Enter new password"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                        onClick={() => setShowPassword(!showPassword)}
                                        disabled={!isEditing}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                <div className="relative">
                                    <Input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={formData.confirmPassword}
                                        onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                                        disabled={!isEditing}
                                        placeholder="Confirm new password"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        disabled={!isEditing}
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Read-only Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Globe className="h-5 w-5" />
                            Assigned Areas (Read Only)
                        </CardTitle>
                        <CardDescription>
                            Your assigned regions and areas cannot be modified
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Role and Status */}
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Role</Label>
                                <div className="p-3 bg-muted rounded-md">
                                    {Array.isArray(user.userType)
                                        ? user.userType.map((ut, idx) => (
                                            <Badge key={ut + idx} variant="secondary" className="text-sm mr-1">
                                                {getUserTypeDisplayName(ut)}
                                            </Badge>
                                        ))
                                        : getUserTypeDisplayName(user.userType)}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Status</Label>
                                <div className="p-3 bg-muted rounded-md">
                                    <Badge
                                        variant={user.availability === Availability.ACTIVE ? "default" : "destructive"}
                                        className="text-sm"
                                    >
                                        {user.availability === Availability.ACTIVE ? "Active" : "Inactive"}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Assigned Pincodes */}
                        {user.pincodes && user.pincodes.length > 0 && (
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4" />
                                    Assigned Pincodes
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    {user.pincodes.map((pincode, index) => (
                                        <Badge key={index} variant="outline">
                                            {pincode}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Assigned Cities */}
                        {user.cities && user.cities.length > 0 && (
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <Building className="h-4 w-4" />
                                    Assigned Cities
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    {user.cities.map((city, index) => (
                                        <Badge key={index} variant="outline">
                                            {city}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Assigned States */}
                        {user.states && user.states.length > 0 && (
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <Globe className="h-4 w-4" />
                                    Assigned States
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    {user.states.map((state, index) => (
                                        <Badge key={index} variant="outline">
                                            {state}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Assigned Branches */}
                        {user.branches && user.branches.length > 0 && (
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <Building className="h-4 w-4" />
                                    Assigned Branches
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    {user.branches.map((branch, index) => (
                                        <Badge key={index} variant="outline">
                                            {branch}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </MainLayout>
    );
} 