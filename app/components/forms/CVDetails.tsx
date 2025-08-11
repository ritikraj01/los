'use client';

import { Control } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/app/components/ui/form";
import { Input } from "@/app/components/ui/input";

interface CVDetailsProps {
    control: Control<any>;
}

export function CVDetails({ control }: CVDetailsProps) {
    return (
        <div className="space-y-4">
            <FormField
                control={control}
                name="CVDetails.vehicleValuationReport"
                render={({ field: { onChange, value, ...field } }) => (
                    <FormItem>
                        <FormLabel>Vehicle Valuation Report</FormLabel>
                        <FormControl>
                            <Input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={(e) => onChange(e.target.files?.[0])}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                control={control}
                name="CVDetails.rcCopy"
                render={({ field: { onChange, value, ...field } }) => (
                    <FormItem>
                        <FormLabel>RC Copy</FormLabel>
                        <FormControl>
                            <Input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={(e) => onChange(e.target.files?.[0])}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                control={control}
                name="CVDetails.insurance"
                render={({ field: { onChange, value, ...field } }) => (
                    <FormItem>
                        <FormLabel>Insurance Document</FormLabel>
                        <FormControl>
                            <Input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={(e) => onChange(e.target.files?.[0])}
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                control={control}
                name="CVDetails.others"
                render={({ field: { onChange, value, ...field } }) => (
                    <FormItem>
                        <FormLabel>Other Documents (Optional)</FormLabel>
                        <FormControl>
                            <Input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={(e) => onChange(e.target.files?.[0])}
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