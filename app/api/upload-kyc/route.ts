import { NextRequest, NextResponse } from "next/server";
import { uploadToS3 } from "@/app/lib/s3-upload";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const aadharImage = formData.get('aadharImage') as File;
    const panImage = formData.get('panImage') as File | null;
    const form60Image = formData.get('form60Image') as File | null;
    const aadharNumber = formData.get('aadharNumber') as string;

    if (!aadharImage || !aadharNumber || (!panImage && !form60Image)) {
      return NextResponse.json(
        { error: "Missing required files or aadhar number" },
        { status: 400 }
      );
    }

    // Validate file types
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(aadharImage.type)) {
      return NextResponse.json(
        { error: "Invalid file type for Aadhar. Only JPEG, PNG, and WebP are allowed" },
        { status: 400 }
      );
    }
    if (panImage && !allowedTypes.includes(panImage.type)) {
      return NextResponse.json(
        { error: "Invalid file type for PAN. Only JPEG, PNG, and WebP are allowed" },
        { status: 400 }
      );
    }
    if (form60Image && !allowedTypes.includes(form60Image.type)) {
      return NextResponse.json(
        { error: "Invalid file type for Form60. Only JPEG, PNG, and WebP are allowed" },
        { status: 400 }
      );
    }

    // Validate file sizes (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (aadharImage.size > maxSize) {
      return NextResponse.json(
        { error: "Aadhar file size too large. Maximum 5MB allowed" },
        { status: 400 }
      );
    }
    if (panImage && panImage.size > maxSize) {
      return NextResponse.json(
        { error: "PAN file size too large. Maximum 5MB allowed" },
        { status: 400 }
      );
    }
    if (form60Image && form60Image.size > maxSize) {
      return NextResponse.json(
        { error: "Form60 file size too large. Maximum 5MB allowed" },
        { status: 400 }
      );
    }

    // Generate unique filenames with timestamps
    const timestamp = Date.now();
    const aadharExtension = aadharImage.name.split('.').pop() || 'jpg';
    const aadharKey = `kyc/${aadharNumber}/aadhar_${timestamp}.${aadharExtension}`;
    const aadharUrl = await uploadToS3(aadharImage, aadharKey);

    let panUrl = null;
    let form60Url = null;
    if (panImage) {
      const panExtension = panImage.name.split('.').pop() || 'jpg';
      const panKey = `kyc/${aadharNumber}/pan_${timestamp}.${panExtension}`;
      panUrl = await uploadToS3(panImage, panKey);
    }
    if (form60Image) {
      const form60Extension = form60Image.name.split('.').pop() || 'jpg';
      const form60Key = `kyc/${aadharNumber}/form60_${timestamp}.${form60Extension}`;
      form60Url = await uploadToS3(form60Image, form60Key);
    }

    // Return the S3 URLs
    const response = {
      success: true,
      message: "Files uploaded successfully",
      files: {
        aadharUrl,
        ...(panUrl ? { panUrl } : {}),
        ...(form60Url ? { form60Url } : {})
      },
      folder: aadharNumber
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error during upload" },
      { status: 500 }
    );
  }
}