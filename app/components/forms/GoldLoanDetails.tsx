'use client';

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/app/components/ui/form';
import { Control, useFieldArray, useWatch, FieldArrayWithId, useFormContext } from 'react-hook-form';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/app/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import React from 'react';

interface GoldLoanDetailsProps {
  control: Control<any>;
}

const JEWELRY_TYPES = [
  'Chain',
  'Bangles',
  'Rings',
  'Earrings',
  'Necklace',
  'Pendant',
  'Mangalsutra',
  'Bracelet',
  'Other'
] as const;

const GOLD_QUALITIES = [
  '18K',
  '20K',
  '22K',
  'No Hallmark'
] as const;

type JewelryType = typeof JEWELRY_TYPES[number];
type GoldQuality = typeof GOLD_QUALITIES[number];

interface JewelryItem {
  type: JewelryType;
  customName?: string;
  pieces: number;
  quality: GoldQuality;
  grossWeight: number;
  netWeight: number;
}

interface GoldLoanFormValues {
  goldLoanDetails: {
    jewelryItems: JewelryItem[];
    numberOfJewelries: string;
    totalGrossWeight: number;
    totalNetWeight: number;
    totalValue: number;
  };
}

export function GoldLoanDetails({ control }: GoldLoanDetailsProps) {
  const { setValue } = useFormContext();
  const { fields, append, remove } = useFieldArray<GoldLoanFormValues>({
    control,
    name: "goldLoanDetails.jewelryItems"
  });

  const jewelryTypes = useWatch({
    control,
    name: "goldLoanDetails.jewelryItems",
    defaultValue: []
  });

  // Watch for changes in individual weights
  const jewelryWeights = useWatch({
    control,
    name: "goldLoanDetails.jewelryItems",
    defaultValue: []
  });

  // Calculate total weights whenever individual weights change
  React.useEffect(() => {
    const totals = jewelryWeights.reduce((acc: { grossWeight: number; netWeight: number }, item: JewelryItem) => ({
      grossWeight: acc.grossWeight + (Number(item.grossWeight) || 0),
      netWeight: acc.netWeight + (Number(item.netWeight) || 0)
    }), { grossWeight: 0, netWeight: 0 });

    // Update form values
    setValue("goldLoanDetails.totalGrossWeight", totals.grossWeight);
    setValue("goldLoanDetails.totalNetWeight", totals.netWeight);
  }, [jewelryWeights, setValue]);

  return (
    <div className="space-y-6">
      {/* Number of Gold Jewelries Input */}
      <FormField
        control={control}
        name="goldLoanDetails.numberOfJewelries"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Number of Gold Jewelries</FormLabel>
            <FormControl>
              <Input
                type="number"
                min="1"
                {...field}
                onChange={(e) => {
                  const value = e.target.value;
                  field.onChange(value);
                  // Clear existing items
                  remove();
                  // Add new items based on the number
                  const count = parseInt(value) || 0;
                  for (let i = 0; i < count; i++) {
                    append({
                      type: JEWELRY_TYPES[0],
                      pieces: 1,
                      quality: GOLD_QUALITIES[0],
                      grossWeight: 0,
                      netWeight: 0
                    });
                  }
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Jewelry Items List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Jewelry Details</h3>
        </div>

        {fields.map((field: FieldArrayWithId<GoldLoanFormValues, "goldLoanDetails.jewelryItems">, index: number) => {
          const currentType = jewelryTypes?.[index]?.type;

          return (
            <div key={field.id} className="p-4 border rounded-lg space-y-4">
              <div className="flex justify-between items-start">
                <h4 className="font-medium">Jewelry {index + 1}</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={control}
                  name={`goldLoanDetails.jewelryItems.${index}.type`}
                  render={({ field }) => (
                    <FormItem className="col-span-1">
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {JEWELRY_TYPES.map((type) => (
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

                {currentType === 'Other' && (
                  <FormField
                    control={control}
                    name={`goldLoanDetails.jewelryItems.${index}.customName`}
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Jewelry Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter jewelry name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* <FormField
                  control={control}
                  name={`goldLoanDetails.jewelryItems.${index}.pieces`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Pieces</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                /> */}

                <FormField
                  control={control}
                  name={`goldLoanDetails.jewelryItems.${index}.quality`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quality</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select quality" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {GOLD_QUALITIES.map((quality) => (
                            <SelectItem key={quality} value={quality}>
                              {quality}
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
                  name={`goldLoanDetails.jewelryItems.${index}.grossWeight`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gross Weight (g)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name={`goldLoanDetails.jewelryItems.${index}.netWeight`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Net Weight (g)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Total Weights and Value */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
        <FormField
          control={control}
          name="goldLoanDetails.totalGrossWeight"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Total Gross Weight (g)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" {...field} readOnly />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="goldLoanDetails.totalNetWeight"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Total Net Weight (g)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" {...field} readOnly />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="goldLoanDetails.totalValue"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Total Gold Value (₹)</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
