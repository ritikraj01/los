'use client';

import { Control } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/app/components/ui/form";
import { Input } from "@/app/components/ui/input";

interface CEDetailsProps {
    control: Control<any>;
}

export function CEDetails({ control }: CEDetailsProps) {
    return (
        <div className="space-y-4">
            <FormField
                control={control}
                name="CEDetails.vehicleValuationReport"
                render={({ field: { onChange, value, ...field } }) => (
                    <FormItem>
                        <FormLabel> Valuation Report</FormLabel>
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
                name="CEDetails.rcCopy"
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
                name="CEDetails.insurance"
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
                name="CEDetails.others"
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