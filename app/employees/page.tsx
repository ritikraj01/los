'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/app/lib/auth';
import { MainLayout } from '@/app/components/layout/main-layout';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { UserType, Availability } from '@/app/types';

// Helper function to check if user is SUPER_ADMIN
function isSuperAdmin(user: any) {
    if (!user || !user.userType) return false;
    const userRoles: UserType[] = Array.isArray(user.userType) ? user.userType : [user.userType];
    return userRoles.includes(UserType.SUPER_ADMIN);
}

// Helper function to get available roles for assignment
function getAvailableRolesForUser(user: any) {
    if (!user || !user.userType) return [];

    if (isSuperAdmin(user)) {
        // SUPER_ADMIN can only assign ADMIN roles
        return [UserType.ADMIN];
    }

    // ADMIN users can assign all roles except ADMIN
    if (user.userType.includes(UserType.ADMIN)) {
        return Object.values(UserType).filter(role => role !== UserType.ADMIN && role !== UserType.SUPER_ADMIN);
    }

    return [];
}

import { useToast } from '@/app/hooks/use-toast';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/app/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/app/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/app/components/ui/alert-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import { Badge } from '@/app/components/ui/badge';
import { Skeleton } from '@/app/components/ui/skeleton';
import {
    Plus,
    Users,
    Edit,
    Trash2,
    Filter,
    Search,
    ChevronDown,
    MapPin,
    Calendar,
    Mail,
    Phone,
    X
} from 'lucide-react';
import { format } from 'date-fns';
import {
    locationData,
    getCitiesForStates,
    getBranchesForCities,
    getPincodesForBranches,
    getAllPincodesForCities,
    getAllPincodesForStates
} from '@/app/lib/locations';

interface Employee {
    id: string;
    username: string;
    name: string;
    userType: UserType[];
    pincodes: string[];
    states: string[];
    cities: string[];
    branches: string[];
    managerId?: string | null;
    availability?: Availability;
    mobile?: string;
    email?: string;
    createdAt: string;
    updatedAt: string;
    manager?: {
        id: string;
        name: string;
        username: string;
    } | null;
}

interface FormDataType {
    username: string;
    password: string;
    name: string;
    userType: UserType[];
    states: string[];
    cities: string[];
    branches: string[];
    pincodes: string[];
    managerId: string;
    availability: Availability;
    mobile: string;
    email: string;
    [key: string]: any; // allow string index for dynamic access
}

export default function EmployeesPage(): JSX.Element {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
    const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [allManagers, setAllManagers] = useState<Employee[]>([]);

    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState<string>('all');
    const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');

    const [formData, setFormData] = useState<FormDataType>({
        username: "",
        password: "",
        name: "",
        userType: [],
        states: [],
        cities: [],
        branches: [],
        pincodes: [],
        managerId: "",
        availability: Availability.ACTIVE,
        mobile: "",
        email: "",
    });
    const [locationAssignmentType, setLocationAssignmentType] = useState('states');
    const [newLocationValue, setNewLocationValue] = useState('');
    const [customPincode, setCustomPincode] = useState('');
    const [showRoleDropdown, setShowRoleDropdown] = useState(false);
    const [availableRoles, setAvailableRoles] = useState<UserType[]>([]);

    // Helper function to check if user can manage a specific employee
    const canManageEmployee = (user: any, employee: any) => {
        if (!user || !employee) return false;

        // SUPER_ADMIN can only manage ADMIN users
        if (isSuperAdmin(user)) {
            const employeeRoles: UserType[] = Array.isArray(employee.userType) ? employee.userType : [employee.userType];
            return employeeRoles.includes(UserType.ADMIN);
        }

        // ADMIN users can manage all users except other ADMIN users
        if (user.userType.includes(UserType.ADMIN)) {
            const employeeRoles: UserType[] = Array.isArray(employee.userType) ? employee.userType : [employee.userType];
            return !employeeRoles.includes(UserType.ADMIN);
        }

        return false;
    };

    const loadEmployees = useCallback(async () => {
        setIsLoadingEmployees(true);
        try {
            const response = await fetch(`/api/employees`, {
                headers: { 'Authorization': 'Bearer admin-token' },
            });

            if (response.ok) {
                const data = await response.json();
                setAllEmployees(data);
                setEmployees(data);
                setAllManagers(data);
            } else {
                toast({
                    title: "Error",
                    description: "Failed to load employees",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Error loading employees:', error);
            toast({
                title: "Error",
                description: "Failed to load employees",
                variant: "destructive",
            });
        } finally {
            setIsLoadingEmployees(false);
        }
    }, [toast]);

    useEffect(() => {
        loadEmployees();
        // Set available roles based on user's permissions
        if (user) {
            setAvailableRoles(getAvailableRolesForUser(user));
        }
    }, [loadEmployees, user]);

    useEffect(() => {
        let filtered = allEmployees;

        if (searchQuery) {
            const lowercasedQuery = searchQuery.toLowerCase();
            filtered = filtered.filter(employee =>
                employee.name.toLowerCase().includes(lowercasedQuery) ||
                employee.username.toLowerCase().includes(lowercasedQuery) ||
                (employee.email && employee.email.toLowerCase().includes(lowercasedQuery)) ||
                (employee.mobile && employee.mobile.includes(searchQuery))
            );
        }

        if (roleFilter !== 'all') {
            filtered = filtered.filter(employee => employee.userType.includes(roleFilter as UserType));
        }

        if (availabilityFilter !== 'all') {
            filtered = filtered.filter(employee => employee.availability === availabilityFilter);
        }

        // Filter out SUPER_ADMIN and ADMIN employees if current user is ADMIN (but not SUPER_ADMIN)
        if (user && user.userType.includes(UserType.ADMIN) && !isSuperAdmin(user)) {
            filtered = filtered.filter(employee => {
                const employeeRoles: UserType[] = Array.isArray(employee.userType) ? employee.userType : [employee.userType];
                return !employeeRoles.includes(UserType.SUPER_ADMIN) && !employeeRoles.includes(UserType.ADMIN);
            });
        }

        setEmployees(filtered);
    }, [searchQuery, roleFilter, availabilityFilter, allEmployees, user]);

    const clearFilters = () => {
        setSearchQuery('');
        setRoleFilter('all');
        setAvailabilityFilter('all');
    };

    const getAvailabilityBadge = (availability: Availability | undefined) => {
        return availability === 'ACTIVE' ? (
            <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                Active
            </Badge>
        ) : (
            <Badge variant="secondary" className="bg-red-500 hover:bg-red-600 text-white">
                Inactive
            </Badge>
        );
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        return format(new Date(dateString), 'MMM dd, yyyy');
    };

    const getRoleBadgeColor = (userType: UserType) => {
        switch (userType) {
            case UserType.ADMIN: return "bg-red-100 text-red-800 border-red-200";
            case UserType.SUPER_ADMIN: return "bg-red-500 text-white border-red-600";
            case UserType.SALES_MAKER: return "bg-blue-100 text-blue-800 border-blue-200";
            case UserType.SALES_CHECKER: return "bg-green-100 text-green-800 border-green-200";
            case UserType.CREDIT_CHECKER: return "bg-purple-100 text-purple-800 border-purple-200";
            default: return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    if (!user || !(Array.isArray(user.userType) ? (user.userType.includes(UserType.ADMIN) || user.userType.includes(UserType.SUPER_ADMIN)) : (user.userType === UserType.ADMIN || user.userType === UserType.SUPER_ADMIN))) {
        return (
            <MainLayout>
                <div className="flex items-center justify-center h-96">
                    <p className="text-muted-foreground">Access denied. Admin or Super Admin privileges required.</p>
                </div>
            </MainLayout>
        );
    }

    const handleInputChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const resetForm = () => {
        setFormData({
            username: "",
            password: "",
            name: "",
            userType: [],
            states: [],
            cities: [],
            branches: [],
            pincodes: [],
            managerId: "",
            availability: Availability.ACTIVE,
            mobile: "",
            email: "",
        });
        setEditingEmployee(null);
        setNewLocationValue('');
        setLocationAssignmentType('states');
        setCustomPincode('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Validate at least one location assigned
        if (
            formData.states.length === 0 &&
            formData.cities.length === 0 &&
            formData.branches.length === 0 &&
            formData.pincodes.length === 0
        ) {
            toast({ title: "Error", description: "At least one area assignment (state, city, branch, or pincode) is required", variant: "destructive" });
            setIsLoading(false);
            return;
        }
        const payload = {
            ...formData,
            managerId: formData.managerId || null,
            availability: formData.availability as Availability,
        };
        if (!editingEmployee) payload.password = formData.password;
        try {
            const url = editingEmployee ? `/api/employees/${editingEmployee.id}` : '/api/employees';
            const method = editingEmployee ? 'PUT' : 'POST';
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin-token' },
                body: JSON.stringify(payload),
            });
            const data = await response.json();
            if (response.ok) {
                toast({ title: "Success", description: editingEmployee ? "Employee updated successfully" : "Employee created successfully" });
                resetForm();
                setShowAddForm(false);
                loadEmployees();
            } else {
                toast({ title: "Error", description: data.error || "Failed to save employee", variant: "destructive" });
            }
        } catch (error) {
            toast({ title: "Error", description: "Failed to save employee", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (employee: Employee) => {
        setEditingEmployee(employee);
        setFormData({
            username: employee.username,
            password: "",
            name: employee.name,
            userType: employee.userType || [],
            states: employee.states || [],
            cities: employee.cities || [],
            branches: employee.branches || [],
            pincodes: employee.pincodes || [],
            managerId: employee.managerId || "",
            availability: employee.availability || Availability.ACTIVE,
            mobile: employee.mobile || "",
            email: employee.email || "",
        });
        setShowAddForm(true);
        setNewLocationValue('');
        setLocationAssignmentType('states');
        setCustomPincode('');
    };

    const handleDelete = async (employeeId: string) => {
        try {
            const response = await fetch(`/api/employees/${employeeId}`, {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer admin-token' },
            });
            if (response.ok) {
                toast({ title: "Success", description: "Employee deleted successfully" });
                loadEmployees();
            } else {
                const data = await response.json();
                toast({ title: "Error", description: data.error || "Failed to delete employee", variant: "destructive" });
            }
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete employee", variant: "destructive" });
        }
    };

    const userTypeOptions = Object.values(UserType);

    // Location assignment logic
    const getAvailableOptions = () => {
        switch (locationAssignmentType) {
            case 'states':
                return locationData.states.filter((s: string) => !formData.states.includes(s));
            case 'cities':
                // Use all cities from locationData
                const allCities = Object.values(locationData.cities).flat();
                return allCities.filter((c: string) => !formData.cities.includes(c));
            case 'branches':
                // Use all branches from locationData
                const allBranches = Object.values(locationData.branches).flat();
                return allBranches.filter((b: string) => !formData.branches.includes(b));
            case 'pincodes':
                // Use all pincodes from locationData
                const allPincodes = Object.values(locationData.pincodes).flat();
                return allPincodes.filter((p: string) => !formData.pincodes.includes(p));
            default:
                return [];
        }
    };
    const addLocation = () => {
        let valueToAdd = newLocationValue.trim();
        if (locationAssignmentType === 'pincodes' && customPincode.trim()) {
            valueToAdd = customPincode.trim();
        }
        if (!valueToAdd) return;
        const updatedFormData = { ...formData };
        if (locationAssignmentType === 'states') {
            const newStates = [...formData.states, valueToAdd];
            const newCities = getCitiesForStates(newStates);
            const newBranches = getBranchesForCities(newCities);
            const newPincodes = getAllPincodesForStates(newStates);
            updatedFormData.states = newStates;
            updatedFormData.cities = newCities;
            updatedFormData.branches = newBranches;
            updatedFormData.pincodes = newPincodes;
        } else if (locationAssignmentType === 'cities') {
            const newCities = [...formData.cities, valueToAdd];
            const newBranches = getBranchesForCities(newCities);
            const newPincodes = getAllPincodesForCities(newCities);
            updatedFormData.states = [];
            updatedFormData.cities = newCities;
            updatedFormData.branches = newBranches;
            updatedFormData.pincodes = newPincodes;
        } else if (locationAssignmentType === 'branches') {
            const newBranches = [...formData.branches, valueToAdd];
            const newPincodes = getPincodesForBranches(newBranches);
            updatedFormData.states = [];
            updatedFormData.cities = [];
            updatedFormData.branches = newBranches;
            updatedFormData.pincodes = newPincodes;
        } else if (locationAssignmentType === 'pincodes') {
            updatedFormData.states = [];
            updatedFormData.cities = [];
            updatedFormData.branches = [];
            updatedFormData.pincodes = [...formData.pincodes, valueToAdd];
        }
        setFormData(updatedFormData);
        setNewLocationValue('');
        setCustomPincode('');
    };
    const removeLocation = (value: string, type: keyof Pick<FormDataType, "states" | "cities" | "branches" | "pincodes">) => {
        const updatedFormData = { ...formData };
        updatedFormData[type] = updatedFormData[type].filter((item: string) => item !== value);
        if (type === 'states') {
            const newCities = getCitiesForStates(updatedFormData.states);
            const newBranches = getBranchesForCities(newCities);
            const newPincodes = getAllPincodesForStates(updatedFormData.states);
            updatedFormData.cities = newCities;
            updatedFormData.branches = newBranches;
            updatedFormData.pincodes = newPincodes;
        } else if (type === 'cities') {
            const newBranches = getBranchesForCities(updatedFormData.cities);
            const newPincodes = getAllPincodesForCities(updatedFormData.cities);
            updatedFormData.branches = newBranches;
            updatedFormData.pincodes = newPincodes;
        } else if (type === 'branches') {
            const newPincodes = getPincodesForBranches(updatedFormData.branches);
            updatedFormData.pincodes = newPincodes;
        }
        setFormData(updatedFormData);
    };
    const getLocationIcon = (type: keyof Pick<FormDataType, 'states' | 'cities' | 'branches' | 'pincodes'>): JSX.Element => {
        switch (type) {
            case 'states': return <span className="font-bold">ST</span>;
            case 'cities': return <span className="font-bold">CT</span>;
            case 'branches': return <span className="font-bold">BR</span>;
            case 'pincodes': return <span className="font-bold">PC</span>;
        }
        return <></>;
    };

    return (
        <MainLayout>
            <div className="container mx-auto p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Employee Management</h1>
                        <p className="text-muted-foreground">View, filter, and manage your team members</p>
                        {isSuperAdmin(user) && (
                            <p className="text-sm text-amber-600 mt-1">
                                📋 Super Admin: You can only create/manage employees with ADMIN roles
                            </p>
                        )}
                        {user?.userType.includes(UserType.ADMIN) && !isSuperAdmin(user) && (
                            <p className="text-sm text-blue-600 mt-1">
                                📋 Admin: You can manage all employees except those with ADMIN roles
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button className="flex items-center gap-2" onClick={() => { setShowAddForm(true); resetForm(); }}>
                            <Plus className="h-4 w-4" />
                            Add Employee
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            <h3 className="text-lg font-semibold">Filters</h3>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <Label>Search</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Name, email, phone..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Role</Label>
                                <Select value={roleFilter} onValueChange={setRoleFilter}>
                                    <SelectTrigger><SelectValue placeholder="All Roles" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Roles</SelectItem>
                                        {userTypeOptions.map(role => (
                                            <SelectItem key={role} value={role}>{role.replace(/_/g, " ")}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Availability</Label>
                                <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                                    <SelectTrigger><SelectValue placeholder="All Status" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                        <SelectItem value="NOT_ACTIVE">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>&nbsp;</Label>
                                <Button variant="outline" onClick={clearFilters} className="w-full">
                                    <X className="h-4 w-4 mr-2" />
                                    Clear Filters
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            All Employees ({employees.length})
                        </CardTitle>
                        <CardDescription>
                            Manage all employee accounts and their roles
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {isLoadingEmployees ? (
                            <div className="p-6 space-y-3">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="flex items-center space-x-4">
                                        <Skeleton className="h-10 w-10 rounded-full" />
                                        <div className="space-y-2">
                                            <Skeleton className="h-4 w-[250px]" />
                                            <Skeleton className="h-4 w-[200px]" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Sr. No.</TableHead>
                                            <TableHead>Actions</TableHead>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Employee ID</TableHead>
                                            <TableHead>Manager</TableHead>
                                            <TableHead>Pincodes</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Contact</TableHead>
                                            <TableHead>Created</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {employees.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={9} className="text-center py-8">
                                                    <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                                                    <p className="text-muted-foreground">No employees found matching your criteria.</p>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            employees.map((employee, index) => (
                                                <TableRow key={employee.id} className="hover:bg-muted/50">
                                                    <TableCell>{index + 1}</TableCell>
                                                    <TableCell>
                                                        <div className="flex gap-2">
                                                            {canManageEmployee(user, employee) && (
                                                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleEdit(employee)}><Edit className="h-4 w-4" /></Button>
                                                            )}
                                                            {canManageEmployee(user, employee) && (
                                                                <AlertDialog>
                                                                    <AlertDialogTrigger asChild>
                                                                        <Button variant="outline" size="icon" className="h-8 w-8"><Trash2 className="h-4 w-4" /></Button>
                                                                    </AlertDialogTrigger>
                                                                    <AlertDialogContent>
                                                                        <AlertDialogHeader>
                                                                            <AlertDialogTitle>Delete Employee</AlertDialogTitle>
                                                                            <AlertDialogDescription>Are you sure you want to delete {employee.name}? This action is permanent.</AlertDialogDescription>
                                                                        </AlertDialogHeader>
                                                                        <AlertDialogFooter>
                                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                            <AlertDialogAction onClick={() => handleDelete(employee.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                                                                        </AlertDialogFooter>
                                                                    </AlertDialogContent>
                                                                </AlertDialog>
                                                            )}
                                                            {!canManageEmployee(user, employee) && (
                                                                <span className="text-xs text-muted-foreground px-2">No permissions</span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <div className="font-medium">{employee.name}</div>
                                                            {Array.isArray(employee.userType)
                                                                ? employee.userType.map((ut, idx) => (
                                                                    <Badge key={ut + idx} variant="outline" className={getRoleBadgeColor(ut)}>
                                                                        {String(ut).replace(/_/g, " ")}
                                                                    </Badge>
                                                                ))
                                                                : <Badge variant="outline" className={getRoleBadgeColor(employee.userType)}>{String(employee.userType).replace(/_/g, " ")}</Badge>
                                                            }
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-mono text-sm">{employee.username}</TableCell>
                                                    <TableCell>
                                                        {allManagers.find(e => e.id === employee.managerId)?.name || <span className="text-muted-foreground">No Manager</span>}
                                                    </TableCell>
                                                    <TableCell>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="outline" size="sm" className="h-8" disabled={!employee.pincodes || employee.pincodes.length === 0}>
                                                                    <MapPin className="h-4 w-4 mr-1" />
                                                                    {employee.pincodes?.length || 0} codes
                                                                    <ChevronDown className="h-4 w-4 ml-1" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="start" className="max-w-[300px]">
                                                                {employee.pincodes?.length > 0 ? (
                                                                    <div className="p-2">
                                                                        <div className="text-sm font-medium mb-2">Assigned Pincodes:</div>
                                                                        <div className="flex flex-wrap gap-1">
                                                                            {employee.pincodes.map(pincode => (
                                                                                <Badge key={pincode} variant="secondary">{pincode}</Badge>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <DropdownMenuItem disabled>No pincodes assigned</DropdownMenuItem>
                                                                )}
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                    <TableCell>{getAvailabilityBadge(employee.availability)}</TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            {employee.email && <div className="flex items-center gap-2 text-sm"><Mail className="h-3 w-3" /><span className="truncate max-w-[150px]">{employee.email}</span></div>}
                                                            {employee.mobile && <div className="flex items-center gap-2 text-sm"><Phone className="h-3 w-3" /><span>{employee.mobile}</span></div>}
                                                            {!employee.email && !employee.mobile && <span className="text-muted-foreground text-sm">No contact info</span>}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            <Calendar className="h-4 w-4" />
                                                            {formatDate(employee.createdAt)}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
                    <DialogContent className="sm:max-w-[425px] max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingEmployee ? "Edit Employee" : "Add New Employee"}</DialogTitle>
                            <DialogDescription>{editingEmployee ? "Update employee information" : "Create a new employee account with appropriate role and location assignment"}</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-3 p-1">
                            <div className="space-y-1"><Label htmlFor="username">Username</Label><Input id="username" value={formData.username} onChange={(e) => handleInputChange('username', e.target.value)} required /></div>
                            <div className="space-y-1"><Label htmlFor="password">Password {editingEmployee && "(leave blank to keep)"}</Label><Input id="password" type="password" value={formData.password} onChange={(e) => handleInputChange('password', e.target.value)} required={!editingEmployee} /></div>
                            <div className="space-y-1"><Label htmlFor="name">Name</Label><Input id="name" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} required /></div>
                            <div className="space-y-1">
                                <Label>Role</Label>
                                <div className="relative inline-block w-full">
                                    <button
                                        type="button"
                                        className="w-full border rounded px-3 py-2 text-left bg-background"
                                        onClick={() => setShowRoleDropdown((prev: boolean) => !prev)}
                                    >
                                        {formData.userType.length === 0
                                            ? <span className="text-muted-foreground">Select role</span>
                                            : formData.userType.map(ut => ut.replace(/_/g, " ")).join(", ")}
                                    </button>
                                    {showRoleDropdown && (
                                        <div className="absolute z-10 mt-1 w-full bg-white border rounded shadow-lg max-h-48 overflow-auto">
                                            {availableRoles.map((ut) => (
                                                <label key={ut} className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-muted">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.userType.includes(ut)}
                                                        onChange={e => {
                                                            if (e.target.checked) {
                                                                handleInputChange('userType', [...formData.userType, ut]);
                                                            } else {
                                                                handleInputChange('userType', formData.userType.filter((role: UserType) => role !== ut));
                                                            }
                                                        }}
                                                    />
                                                    <span>{ut.replace(/_/g, " ")}</span>
                                                </label>
                                            ))}
                                            {availableRoles.length === 0 && (
                                                <div className="px-3 py-2 text-muted-foreground text-sm">
                                                    No roles available to assign
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                                {isSuperAdmin(user) && (
                                    <p className="text-sm text-muted-foreground">
                                        Super Admin can only assign ADMIN roles
                                    </p>
                                )}
                                {user?.userType.includes(UserType.ADMIN) && !isSuperAdmin(user) && (
                                    <p className="text-sm text-muted-foreground">
                                        Admin users cannot assign ADMIN roles
                                    </p>
                                )}
                            </div>
                            {/* Location Assignment Section */}
                            <div className="space-y-2">
                                <Label>Location Assignment</Label>
                                <div className="flex gap-2 mb-2">
                                    <Select value={locationAssignmentType} onValueChange={v => { setLocationAssignmentType(v); setNewLocationValue(''); setCustomPincode(''); }}>
                                        <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="states">States</SelectItem>
                                            <SelectItem value="cities">Cities</SelectItem>
                                            <SelectItem value="branches">Branches</SelectItem>
                                            <SelectItem value="pincodes">Pincodes</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {locationAssignmentType === 'pincodes' ? (
                                        <>
                                            <Select value={newLocationValue} onValueChange={setNewLocationValue}>
                                                <SelectTrigger className="w-32"><SelectValue placeholder="Select pincode" /></SelectTrigger>
                                                <SelectContent>
                                                    {getAvailableOptions().map(option => (
                                                        <SelectItem key={option} value={option}>{option}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Input
                                                className="w-32"
                                                placeholder="Or enter pincode"
                                                value={customPincode}
                                                onChange={e => setCustomPincode(e.target.value)}
                                            />
                                        </>
                                    ) : (
                                        <Select value={newLocationValue} onValueChange={setNewLocationValue}>
                                            <SelectTrigger className="w-48"><SelectValue placeholder={`Select ${locationAssignmentType}`} /></SelectTrigger>
                                            <SelectContent>
                                                {getAvailableOptions().map(option => (
                                                    <SelectItem key={option} value={option}>{option}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                    <Button type="button" onClick={addLocation} size="sm"><Plus className="h-4 w-4" /></Button>
                                </div>
                                <div className="space-y-2">
                                    {(['states', 'cities', 'branches', 'pincodes'] as (keyof Pick<FormDataType, 'states' | 'cities' | 'branches' | 'pincodes'>)[]).map((type) => {
                                        const items: string[] = formData[type];
                                        if (!items.length) return null;
                                        return (
                                            <div key={type} className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    {getLocationIcon(type)}
                                                    <Label className="text-sm font-medium capitalize">{type}</Label>
                                                    <Badge variant="outline" className="text-xs">{items.length}</Badge>
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {items.map((item: string) => (
                                                        <Badge key={item} variant="secondary" className="flex items-center gap-1">{item}<Button type="button" variant="ghost" size="sm" onClick={() => removeLocation(item, type)} className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"><X className="h-3 w-3" /></Button></Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="space-y-1"><Label htmlFor="managerId">Manager</Label><Select value={formData.managerId || "none"} onValueChange={(v) => handleInputChange('managerId', v === "none" ? "" : v)}><SelectTrigger><SelectValue placeholder="Select manager" /></SelectTrigger><SelectContent><SelectItem value="none">None</SelectItem>{allManagers.filter(emp => !editingEmployee || emp.id !== editingEmployee.id).map(emp => (<SelectItem key={emp.id} value={emp.id}>{emp.name} ({emp.username})</SelectItem>))}</SelectContent></Select></div>
                            <div className="space-y-1"><Label htmlFor="availability">Availability</Label><Select value={formData.availability} onValueChange={(v) => handleInputChange('availability', v)}><SelectTrigger><SelectValue placeholder="Select availability" /></SelectTrigger><SelectContent><SelectItem value={Availability.ACTIVE}>Active</SelectItem><SelectItem value={Availability.NOT_ACTIVE}>Inactive</SelectItem></SelectContent></Select></div>
                            <div className="space-y-1"><Label htmlFor="mobile">Mobile</Label><Input id="mobile" value={formData.mobile} onChange={(e) => handleInputChange('mobile', e.target.value)} /></div>
                            <div className="space-y-1"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} /></div>
                            <div className="flex gap-2 pt-3">
                                <Button type="submit" className="flex-1" disabled={isLoading}>{isLoading ? "Saving..." : (editingEmployee ? "Update" : "Create")}</Button>
                                <Button type="button" variant="outline" onClick={() => { setShowAddForm(false); resetForm(); }}>Cancel</Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </MainLayout>
    );
}