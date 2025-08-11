"use client";

import { useFormContext } from "react-hook-form";
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/app/components/ui/form";
import { Input } from "@/app/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import { Control } from "react-hook-form";

const SECURITY_TYPES = [
    "Term Deposit",
    "NSC/KVP",
    "LIC",
    "Govt Bond",
    "Shares & Mutual Fund",
    "Others",
] as const;

interface LasDetailsProps {
    control: Control<any>;
}

export function LasDetails({ control }: LasDetailsProps) {
    const form = useFormContext();

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                    control={form.control}
                    name="lasDetails.securityType"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Type of Security</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select security type" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {SECURITY_TYPES.map((type) => (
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
                    control={form.control}
                    name="lasDetails.totalValue"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Total Value of Security</FormLabel>
                            <FormControl>
                                <Input
                                    type="number"
                                    placeholder="Enter total value"
                                    {...field}
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <FormField
                control={form.control}
                name="lasDetails.collateralDescription"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Collateral Description</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Enter detailed description of the collateral"
                                className="min-h-[100px]"
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
    );
} 