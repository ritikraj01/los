'use client';

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/app/components/ui/form';
import React, { useState } from 'react';
import { Control, useWatch, useFormContext } from 'react-hook-form';
import { Input } from '@/app/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/app/components/ui/select';
import { Checkbox } from '@/app/components/ui/checkbox';
import { fetchPincodeData } from '@/app/lib/utils';

function RequiredLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1">
      {children}
      <span className="text-red-500">*</span>
    </div>
  );
}

function StyledFormLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1 min-w-[150px] whitespace-nowrap">
      {children}
    </div>
  );
}

interface LapDetailsProps {
  control: Control<any>;
}

export function LapDetails({ control }: LapDetailsProps) {
  const { setValue } = useFormContext();
  const isJointProperty = useWatch({
    control,
    name: "lapDetails.isJointProperty",
    defaultValue: "individual"
  });

  const hasCollateral = useWatch({
    control,
    name: "lapDetails.hasCollateral",
    defaultValue: false
  });

  // Function to handle pincode change and update address fields
  const handlePincodeChange = async (pincode: string, type: string) => {
    if (pincode.length === 6) {
      const data = await fetchPincodeData(pincode);
      if (data) {
        if (type === 'property') {
          setValue('lapDetails.district', data.district);
          setValue('lapDetails.state', data.state);
          setValue('lapDetails.country', data.country);
          setValue('lapDetails.city', data.city);
        } else if (type === 'collateral') {
          setValue('lapDetails.collateralDistrict', data.district);
          setValue('lapDetails.collateralState', data.state);
          setValue('lapDetails.collateralCountry', data.country);
          setValue('lapDetails.collateralCity', data.city);
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Property Details</h2>

      {/* Property Status */}
      <FormField
        control={control}
        name="lapDetails.propertyType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <StyledFormLabel>Property Type</StyledFormLabel>
            </FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select Property Type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="Residential">Residential</SelectItem>
                <SelectItem value="Commercial">Commercial</SelectItem>
                <SelectItem value="Factory/Godown">Factory/Godown</SelectItem>
                <SelectItem value="Hotel/Guest House">Hotel/Guest House</SelectItem>
                <SelectItem value="School/College">School/College</SelectItem>
                <SelectItem value="Land">Land</SelectItem>
                <SelectItem value="Others">Others</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="lapDetails.propertyStatus"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <RequiredLabel>Property Status</RequiredLabel>
            </FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select Property Status" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="Flat/Home/Bungalow/Villa">Flat/Home/Bungalow/Villa</SelectItem>
                <SelectItem value="Under Construction Apartment/Society">Under Construction Apartment/Society</SelectItem>
                <SelectItem value="Resale Flat/House">Resale Flat/House</SelectItem>
                <SelectItem value="Construction not started">Construction not started</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Individual or Joint Property */}
      <FormField
        control={control}
        name="lapDetails.isJointProperty"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <RequiredLabel>Current Property Owner Name</RequiredLabel>
            </FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select ownership type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="individual">Individual Property</SelectItem>
                <SelectItem value="joint">Joint Property</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Property Holder Name */}
      <FormField
        control={control}
        name="lapDetails.propertyHolderName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <RequiredLabel>
                {isJointProperty === "individual"
                  ? "Property Holder Name"
                  : "Joint Holder Name"}
              </RequiredLabel>
            </FormLabel>
            <FormControl>
              <Input placeholder="Enter name" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Property Value */}
      <FormField
        control={control}
        name="lapDetails.propertyValue"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <RequiredLabel>Property Value (₹)</RequiredLabel>
            </FormLabel>
            <FormControl>
              <Input type="number" placeholder="Enter property value" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Previous Owner */}
      <FormField
        control={control}
        name="lapDetails.previousOwnerName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <RequiredLabel>Property Purchaser Name</RequiredLabel>
            </FormLabel>
            <FormControl>
              <Input placeholder="Enter Property Purchaser Name - Single or Joint Holder Name" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Legal and Technical Fees */}
      <FormField
        control={control}
        name="lapDetails.legalTechnicalFees"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <RequiredLabel>Legal and Technical Fees (₹)</RequiredLabel>
            </FormLabel>
            <FormControl>
              <Input type="number" placeholder="Enter fees" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* RERA Number */}
      <FormField
        control={control}
        name="lapDetails.reraNumber"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <StyledFormLabel>RERA Registration Number/Project Name</StyledFormLabel>
            </FormLabel>
            <FormControl>
              <Input placeholder="Enter RERA number" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Sale Transaction Category */}
      <FormField
        control={control}
        name="lapDetails.saleTransactionCategory"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <RequiredLabel>Sale Transaction Category</RequiredLabel>
            </FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select transaction category" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="Normal Sale">Normal Sale</SelectItem>
                <SelectItem value="POA Sale">POA Sale</SelectItem>
                <SelectItem value="Gift Deed">Gift Deed</SelectItem>
                <SelectItem value="Sale through third party Guarantor">Sale through third party Guarantor</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Built Up Area */}
      <FormField
        control={control}
        name="lapDetails.builtUpArea"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <StyledFormLabel>Built Up/Super Built Up Area (Sq. Ft)</StyledFormLabel>
            </FormLabel>
            <FormControl>
              <Input type="number" placeholder="Enter built up area" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Carpet Area */}
      <FormField
        control={control}
        name="lapDetails.carpetArea"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <StyledFormLabel>Carpet Area (Sq. Ft)</StyledFormLabel>
            </FormLabel>
            <FormControl>
              <Input type="number" placeholder="Enter carpet area" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Property Age */}
      <FormField
        control={control}
        name="lapDetails.propertyAge"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <StyledFormLabel>Property Age (Years)</StyledFormLabel>
            </FormLabel>
            <FormControl>
              <Input type="number" placeholder="Enter property age" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Location */}
      <FormField
        control={control}
        name="lapDetails.location"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <RequiredLabel>Location of Property</RequiredLabel>
            </FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select location type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="Corporation">Corporation</SelectItem>
                <SelectItem value="Municipality">Municipality</SelectItem>
                <SelectItem value="Gram Panchayat">Gram Panchayat</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Building Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={control}
          name="lapDetails.buildingName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Building Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter building name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="lapDetails.wingBlockNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Wing/Block Number/Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter wing/block" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="lapDetails.floorFlatNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Floor and Flat Number</FormLabel>
              <FormControl>
                <Input placeholder="Enter floor and flat number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* Address Details */}
      <div className="space-y-4">
        <FormField
          control={control}
          name="lapDetails.address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <RequiredLabel>Address</RequiredLabel>
              </FormLabel>
              <FormControl>
                <Input placeholder="Enter address" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={control}
            name="lapDetails.landmark"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Landmark</FormLabel>
                <FormControl>
                  <Input placeholder="Enter landmark" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="lapDetails.pincode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <RequiredLabel>Pincode</RequiredLabel>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter pincode"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      handlePincodeChange(e.target.value, 'property');
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="lapDetails.city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <RequiredLabel>City</RequiredLabel>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter city" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="lapDetails.district"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <RequiredLabel>District</RequiredLabel>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter district" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="lapDetails.state"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <RequiredLabel>State</RequiredLabel>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter state" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="lapDetails.country"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <RequiredLabel>Country</RequiredLabel>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter country" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* Source of Margin Money */}
      <FormField
        control={control}
        name="lapDetails.sourceOfMarginMoney"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              <RequiredLabel>Source of Margin Money</RequiredLabel>
            </FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="Own Savings">Own Savings</SelectItem>
                <SelectItem value="From Friend and relatives">From Friend and relatives</SelectItem>
                <SelectItem value="Realty Gold Loan">Realty Gold Loan</SelectItem>
                <SelectItem value="Other Loan">Other Loan</SelectItem>
                <SelectItem value="Others">Others</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Collateral */}
      <FormField
        control={control}
        name="lapDetails.hasCollateral"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel>Is there any collateral other than primary?</FormLabel>
            </div>
          </FormItem>
        )}
      />

      {hasCollateral && (
        <div className="space-y-4">
          <FormField
            control={control}
            name="lapDetails.collateralType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <RequiredLabel>Collateral Type</RequiredLabel>
                </FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Collateral Type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Term Deposit">Term Deposit</SelectItem>
                    <SelectItem value="NSC/KVP">NSC/KVP</SelectItem>
                    <SelectItem value="Life Insurance Policy">Life Insurance Policy</SelectItem>
                    <SelectItem value="Govt. Promissory Note">Govt. Promissory Note</SelectItem>
                    <SelectItem value="Immovable Property">Immovable Property</SelectItem>
                    <SelectItem value="Third Party Guarantee">Third Party Guarantee</SelectItem>
                    <SelectItem value="Shares & Mutual Fund">Shares & Mutual Fund</SelectItem>
                    <SelectItem value="Others">Others</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="lapDetails.collateralOwner"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <RequiredLabel>Collateral Owner</RequiredLabel>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter Collateral Owner Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="lapDetails.collateralDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <StyledFormLabel>Collateral Description</StyledFormLabel>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Enter Collateral Description" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Collateral Address */}
          <div className="space-y-4">
            <FormField
              control={control}
              name="lapDetails.collateralAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <RequiredLabel>Collateral Address</RequiredLabel>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Enter address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={control}
                name="lapDetails.collateralPincode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Pincode</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter pincode"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          handlePincodeChange(e.target.value, 'collateral');
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="lapDetails.collateralLandmark"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Landmark</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter landmark" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="lapDetails.collateralCity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>City</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter city" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="lapDetails.collateralDistrict"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>District</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter district" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="lapDetails.collateralState"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>State</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter state" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="lapDetails.collateralCountry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Country</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter country" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name="lapDetails.collateralLienValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Collateral Lien Value</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Enter collateral lien value" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name="lapDetails.collateralValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredLabel>Collateral Value</RequiredLabel>
                    </FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Enter collateral value" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 