"use client";

import { useState, useRef } from "react";
import { useAuth } from "@/app/lib/auth";
import { useDataStore } from "@/app/lib/data";
import { Label } from "@/app/components/ui/label";
import { Input } from "@/app/components/ui/input";
import { Button } from "@/app/components/ui/button";
import { toast } from "sonner";
import { Upload, X, FileImage } from "lucide-react";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/app/components/ui/checkbox";

interface KYCFormProps {
  onCancel: () => void;
  onCustomerCreated: (customer: any) => void;
  loanType: string;
}

export function KYCForm({ onCancel, onCustomerCreated, loanType }: KYCFormProps) {
  const { user } = useAuth();
  const { addCustomer, createApplication } = useDataStore();
  const router = useRouter();
  const aadharFileRef = useRef<HTMLInputElement>(null);
  const panFileRef = useRef<HTMLInputElement>(null);
  const form60FileRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    phone: "",
    pincode: "",
    aadharNumber: "",
    panNumber: ""
  });

  const [useForm60, setUseForm60] = useState(false);

  const [files, setFiles] = useState({
    aadharImage: null as File | null,
    panImage: null as File | null,
    form60Image: null as File | null,
  });

  const [previews, setPreviews] = useState({
    aadharImage: "",
    panImage: "",
    form60Image: "",
  });

  const [isUploading, setIsUploading] = useState(false);

  const [errors, setErrors] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    phone: "",
    pincode: "",
    aadharNumber: "",
    panNumber: "",
    aadharImage: "",
    panImage: "",
    form60Image: "",
  });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    let formattedValue = value;

    // // Format Aadhar number in 3-3-4 format
    if (name === 'aadharNumber') {
      // Remove any non-digit characters
      const digits = value.replace(/\D/g, '');
      // Format as 3-3-4
      formattedValue = digits.replace(/(\d{4})(\d{4})(\d{4})/, '$1-$2-$3');
    }

    // // Format phone number in 3-3-4 format
    // if (name === 'phone') {
    //   // Remove any non-digit characters
    //   const digits = value.replace(/\D/g, '');
    //   // Format as 3-3-4
    //   formattedValue = digits.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    // }

    setFormData(prev => ({
      ...prev,
      [name]: formattedValue
    }));

    // Clear error when user types
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'aadharImage' | 'panImage' | 'form60Image') => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, [type]: "Please select an image file" }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, [type]: "File size should not exceed 5MB" }));
        return;
      }
      setFiles(prev => ({ ...prev, [type]: file }));
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviews(prev => ({ ...prev, [type]: e.target?.result as string }));
      };
      reader.readAsDataURL(file);
      setErrors(prev => ({ ...prev, [type]: "" }));
    }
  };

  const removeFile = (type: 'aadharImage' | 'panImage' | 'form60Image') => {
    setFiles(prev => ({ ...prev, [type]: null }));
    setPreviews(prev => ({ ...prev, [type]: "" }));
    if (type === 'aadharImage' && aadharFileRef.current) aadharFileRef.current.value = '';
    if (type === 'panImage' && panFileRef.current) panFileRef.current.value = '';
    if (type === 'form60Image' && form60FileRef.current) form60FileRef.current.value = '';
  };

  const uploadFiles = async (aadharNumber: string) => {
    if (!files.aadharImage || (!useForm60 && !files.panImage) || (useForm60 && !files.form60Image)) {
      throw new Error("Aadhar and PAN/Form60 images are required");
    }
    const formDataObj = new FormData();
    formDataObj.append('aadharImage', files.aadharImage);
    if (useForm60) {
      formDataObj.append('form60Image', files.form60Image!);
    } else {
      formDataObj.append('panImage', files.panImage!);
    }
    formDataObj.append('aadharNumber', aadharNumber);

    try {
      const response = await fetch('/api/upload-kyc', {
        method: 'POST',
        body: formDataObj,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || 'File upload failed');
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error during file upload');
    }
  };

  const validateForm = () => {
    const newErrors = {
      firstName: "",
      middleName: "",
      lastName: "",
      phone: "",
      pincode: "",
      aadharNumber: "",
      panNumber: "",
      aadharImage: "",
      panImage: "",
      form60Image: "",
    };
    let isValid = true;
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
      isValid = false;
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
      isValid = false;
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
      isValid = false;
    } else if (!/^\d{3}-\d{3}-\d{4}$/.test(formData.phone)) {
      newErrors.phone = "Phone must be in format XXX-XXX-XXXX";
      isValid = false;
    }
    if (!formData.pincode.trim()) {
      newErrors.pincode = "Pincode is required";
      isValid = false;
    } else if (!/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = "Pincode must be 6 digits";
      isValid = false;
    }
    if (!formData.aadharNumber.trim()) {
      newErrors.aadharNumber = "Aadhar number is required";
      isValid = false;
    } else if (!/^\d{4}-\d{4}-\d{4}$/.test(formData.aadharNumber)) {
      newErrors.aadharNumber = "Aadhar must be in format XXXX-XXXX-XXXX";
      isValid = false;
    }
    if (!useForm60) {
      if (!formData.panNumber.trim()) {
        newErrors.panNumber = "PAN number is required";
        isValid = false;
      } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.panNumber)) {
        newErrors.panNumber = "Invalid PAN format (e.g., ABCDE1234F)";
        isValid = false;
      }
      if (!files.panImage) {
        newErrors.panImage = "PAN card image is required";
        isValid = false;
      }
    } else {
      if (!files.form60Image) {
        newErrors.form60Image = "Form 60 image is required";
        isValid = false;
      }
    }
    if (!files.aadharImage) {
      newErrors.aadharImage = "Aadhar card image is required";
      isValid = false;
    }
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsUploading(true);

    try {
      // First upload the files
      const uploadResult = await uploadFiles(formData.aadharNumber);

      // Then create the customer with S3 URLs
      const customer = await addCustomer({
        ...formData,
        aadharUrl: uploadResult.files.aadharUrl,
        panUrl: uploadResult.files.panUrl || undefined,
        form60Url: uploadResult.files.form60Url || undefined,
      });

      if (customer) {
        toast.success(`Customer created successfully. ID: ${customer.custId}`);

        // Store KYC data in session storage
        sessionStorage.setItem('kycData', JSON.stringify({
          ...formData,
          customerId: customer.custId
        }));

        // Map loan type to form path
        const formPathMap: Record<string, string> = {
          'GOLD_LOAN': '/form/gold',
          'HOME_LOAN': '/form/home',
          'PERSONAL_LOAN': '/form/pl',
          'BUSINESS_LOAN': '/form/bl',
          'LOAN_AGAINST_SECURITIES': '/form/las',
          'LOAN_AGAINST_PROPERTY': '/form/lap',
        };

        // Redirect to appropriate form
        const formPath = formPathMap[loanType];
        if (formPath) {
          router.push(formPath);
        } else {
          toast.error('Invalid loan type');
        }

        onCustomerCreated(customer);
      }
    } catch (error) {
      console.error('KYC Form Error:', error);

      let errorMessage = 'An unexpected error occurred';

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      } else if (error && typeof error === 'object' && 'message' in error) {
        errorMessage = (error as any).message;
      }

      // Show specific error message in toast
      toast.error(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 py-4">
      <div className="flex items-center gap-2 mt-6">
        <Checkbox
          id="useForm60"
          checked={useForm60}
          onCheckedChange={checked => {
            setUseForm60(!!checked);
            setFormData(prev => ({
              ...prev,
              panNumber: checked ? 'Form60 used' : ''
            }));
          }}
        />
        <Label htmlFor="useForm60">I want to use Form 60 instead of PAN</Label>
      </div>
      {!useForm60 ? (
        <div className="grid gap-4">
          {/* Line 1: PAN and Aadhar */}
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            {/* PAN Number */}
            <div className="grid gap-2">
              <Label htmlFor="panNumber">PAN Number <span className="text-destructive">*</span></Label>
              <Input
                id="panNumber"
                name="panNumber"
                placeholder="10 character PAN number"
                value={formData.panNumber}
                onChange={handleChange}
                className={errors.panNumber ? "border-destructive" : ""}
              />
              {errors.panNumber && <p className="text-xs text-destructive">{errors.panNumber}</p>}
            </div>
            {/* Aadhar Number */}
            <div className="grid gap-2">
              <Label htmlFor="aadharNumber">Aadhar Number <span className="text-destructive">*</span></Label>
              <div className="relative">
                <Input
                  id="aadharNumber"
                  name="aadharNumber"
                  placeholder="XXXX-XXXX-XXXX"
                  value={formData.aadharNumber}
                  onChange={handleChange}
                  className={`${errors.aadharNumber ? "border-destructive" : ""} font-mono tracking-wider`}
                  maxLength={14}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  {formData.aadharNumber.length}/14
                </div>
              </div>
              {errors.aadharNumber && <p className="text-xs text-destructive">{errors.aadharNumber}</p>}
            </div>
          </div>

          {/* Line 2: Pincode and Phone */}
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            {/* Pincode */}
            <div className="grid gap-2">
              <Label htmlFor="pincode">Pincode <span className="text-destructive">*</span></Label>
              <Input
                id="pincode"
                name="pincode"
                placeholder="6 digit pincode"
                value={formData.pincode}
                onChange={handleChange}
                className={errors.pincode ? "border-destructive" : ""}
                maxLength={6}
              />
              {errors.pincode && <p className="text-xs text-destructive">{errors.pincode}</p>}
            </div>
            {/* Phone Number */}
            <div className="grid gap-2">
              <Label htmlFor="phone">Mobile Number <span className="text-destructive">*</span></Label>
              <div className="relative">
                <Input
                  id="phone"
                  name="phone"
                  placeholder="enter mobile number"
                  onChange={handleChange}
                  value={formData.phone}
                  className={`${errors.phone ? "border-destructive" : ""} font-mono tracking-wider`}
                  maxLength={10}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  {formData.phone.length}/10
                </div>
              </div>
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>
          </div>

          {/* Line 3: Names */}
          <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
            {/* First Name */}
            <div className="grid gap-2">
              <Label htmlFor="firstName">First Name <span className="text-destructive">*</span></Label>
              <Input
                id="firstName"
                name="firstName"
                placeholder="Enter first name"
                value={formData.firstName}
                onChange={handleChange}
                className={errors.firstName ? "border-destructive" : ""}
              />
              {errors.firstName && <p className="text-xs text-destructive">{errors.firstName}</p>}
            </div>
            {/* Middle Name */}
            <div className="grid gap-2">
              <Label htmlFor="middleName">Middle Name</Label>
              <Input
                id="middleName"
                name="middleName"
                placeholder="Enter middle name"
                value={formData.middleName}
                onChange={handleChange}
                className={errors.middleName ? "border-destructive" : ""}
              />
              {errors.middleName && <p className="text-xs text-destructive">{errors.middleName}</p>}
            </div>
            {/* Last Name */}
            <div className="grid gap-2">
              <Label htmlFor="lastName">Last Name <span className="text-destructive">*</span></Label>
              <Input
                id="lastName"
                name="lastName"
                placeholder="Enter last name"
                value={formData.lastName}
                onChange={handleChange}
                className={errors.lastName ? "border-destructive" : ""}
              />
              {errors.lastName && <p className="text-xs text-destructive">{errors.lastName}</p>}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {/* Line 1: Aadhar, Pincode, and Mobile */}
          <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
            {/* Aadhar Number */}
            <div className="grid gap-2">
              <Label htmlFor="aadharNumber">Aadhar Number <span className="text-destructive">*</span></Label>
              <div className="relative">
                <Input
                  id="aadharNumber"
                  name="aadharNumber"
                  placeholder="XXXX-XXXX-XXXX"
                  value={formData.aadharNumber}
                  onChange={handleChange}
                  className={`${errors.aadharNumber ? "border-destructive" : ""} font-mono tracking-wider`}
                  maxLength={14}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  {formData.aadharNumber.length}/14
                </div>
              </div>
              {errors.aadharNumber && <p className="text-xs text-destructive">{errors.aadharNumber}</p>}
            </div>
            {/* Pincode */}
            <div className="grid gap-2">
              <Label htmlFor="pincode">Pincode <span className="text-destructive">*</span></Label>
              <Input
                id="pincode"
                name="pincode"
                placeholder="6 digit pincode"
                value={formData.pincode}
                onChange={handleChange}
                className={errors.pincode ? "border-destructive" : ""}
                maxLength={6}
              />
              {errors.pincode && <p className="text-xs text-destructive">{errors.pincode}</p>}
            </div>
            {/* Phone Number */}
            <div className="grid gap-2">
              <Label htmlFor="phone">Mobile Number <span className="text-destructive">*</span></Label>
              <div className="relative">
                <Input
                  id="phone"
                  name="phone"
                  placeholder="enter mobile number"
                  onChange={handleChange}
                  value={formData.phone}
                  className={`${errors.phone ? "border-destructive" : ""} font-mono tracking-wider`}
                  maxLength={10}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  {formData.phone.length}/10
                </div>
              </div>
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>
          </div>

          {/* Line 2: Names */}
          <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
            {/* First Name */}
            <div className="grid gap-2">
              <Label htmlFor="firstName">First Name <span className="text-destructive">*</span></Label>
              <Input
                id="firstName"
                name="firstName"
                placeholder="Enter first name"
                value={formData.firstName}
                onChange={handleChange}
                className={errors.firstName ? "border-destructive" : ""}
              />
              {errors.firstName && <p className="text-xs text-destructive">{errors.firstName}</p>}
            </div>
            {/* Middle Name */}
            <div className="grid gap-2">
              <Label htmlFor="middleName">Middle Name</Label>
              <Input
                id="middleName"
                name="middleName"
                placeholder="Enter middle name"
                value={formData.middleName}
                onChange={handleChange}
                className={errors.middleName ? "border-destructive" : ""}
              />
              {errors.middleName && <p className="text-xs text-destructive">{errors.middleName}</p>}
            </div>
            {/* Last Name */}
            <div className="grid gap-2">
              <Label htmlFor="lastName">Last Name <span className="text-destructive">*</span></Label>
              <Input
                id="lastName"
                name="lastName"
                placeholder="Enter last name"
                value={formData.lastName}
                onChange={handleChange}
                className={errors.lastName ? "border-destructive" : ""}
              />
              {errors.lastName && <p className="text-xs text-destructive">{errors.lastName}</p>}
            </div>
          </div>
        </div>
      )}

      {/* File Upload Section */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {/* Aadhar Image Upload */}
        <div className="grid gap-2">
          <Label>Aadhar Card Image <span className="text-destructive">*</span></Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
            {previews.aadharImage ? (
              <div className="relative">
                <img
                  src={previews.aadharImage}
                  alt="Aadhar preview"
                  className="w-full h-32 object-cover rounded"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => removeFile('aadharImage')}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="text-center">
                <FileImage className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => aadharFileRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Aadhar
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
              </div>
            )}
          </div>
          <input
            ref={aadharFileRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e, 'aadharImage')}
            className="hidden"
          />
          {errors.aadharImage && <p className="text-xs text-destructive">{errors.aadharImage}</p>}
        </div>

        {/* PAN or Form60 Image Upload */}
        {!useForm60 ? (
          <div className="grid gap-2">
            <Label>PAN Card Image <span className="text-destructive">*</span></Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              {previews.panImage ? (
                <div className="relative">
                  <img
                    src={previews.panImage}
                    alt="PAN preview"
                    className="w-full h-32 object-cover rounded"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => removeFile('panImage')}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <FileImage className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => panFileRef.current?.click()}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload PAN
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                </div>
              )}
            </div>
            <input
              ref={panFileRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e, 'panImage')}
              className="hidden"
            />
            {errors.panImage && <p className="text-xs text-destructive">{errors.panImage}</p>}
          </div>
        ) : (
          <div className="grid gap-2">
            <Label>Form 60 Image <span className="text-destructive">*</span></Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              {previews.form60Image ? (
                <div className="relative">
                  <img
                    src={previews.form60Image}
                    alt="Form 60 preview"
                    className="w-full h-32 object-cover rounded"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => removeFile('form60Image')}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <FileImage className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => form60FileRef.current?.click()}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Form 60
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                </div>
              )}
            </div>
            <input
              ref={form60FileRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e, 'form60Image')}
              className="hidden"
            />
            {errors.form60Image && <p className="text-xs text-destructive">{errors.form60Image}</p>}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isUploading}>
          {isUploading ? "Uploading..." : "Submit KYC"}
        </Button>
      </div>
    </form>
  );
}