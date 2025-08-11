'use client';

import { Control } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/app/components/ui/form";
import { Input } from "@/app/components/ui/input";

interface TOTODetailsProps {
    control: Control<any>;
}

export function TOTODetails({ control }: TOTODetailsProps) {
    return (
        <div className="space-y-4">
            <FormField
                control={control}
                name="TOTODetails.vehicleValuationReport"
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
                name="TOTODetails.rcCopy"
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
                name="TOTODetails.insurance"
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
                name="TOTODetails.others"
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