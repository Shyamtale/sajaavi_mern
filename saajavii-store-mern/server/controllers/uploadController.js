import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary in controller instead of routes
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadImage = async (req, res) => {
  try {
    const file = req.file || (req.files && req.files[0]);
    if (!file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      // Fallback base64 response for dev if Cloudinary keys aren't set
      const b64 = Buffer.from(file.buffer).toString('base64');
      const dataURI = `data:${file.mimetype || 'image/jpeg'};base64,${b64}`;
      return res.json({ url: dataURI });
    }

    const b64 = Buffer.from(file.buffer).toString('base64');
    const dataURI = `data:${file.mimetype || 'image/jpeg'};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'saajaviii_products',
    });

    return res.json({ url: result.secure_url });
  } catch (error) {
    console.error('Upload route error:', error);
    return res.status(500).json({ error: 'Image upload failed' });
  }
};
