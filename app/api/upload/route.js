import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { verifyAdmin } from '../../../src/middleware/authHelper';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Not authorized as an administrator.' }, { status: 401 });
    }

    const data = await req.formData();
    const file = data.get('image');

    if (!file) {
      return NextResponse.json({ message: 'No file uploaded.' }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload buffer to Cloudinary using a promise wrapper for the upload stream
    const uploadToCloudinary = (fileBuffer) => {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: 'saajaviii_products' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(fileBuffer);
      });
    };

    const uploadResult = await uploadToCloudinary(buffer);

    return NextResponse.json({ imageUrl: uploadResult.secure_url });
  } catch (error) {
    console.error('Upload API Route Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
