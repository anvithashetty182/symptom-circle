const cloudinary = require('cloudinary').v2;
const logger = require('../utils/logger');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const isConfigured = () => {
  return (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET &&
    !process.env.CLOUDINARY_CLOUD_NAME.includes('dummy')
  );
};

const uploadImage = async (fileBuffer, folder = 'symptom-circle', options = {}) => {
  if (!isConfigured()) {
    logger.warn('Cloudinary not configured. Returning fallback image URL.');
    const base64 = fileBuffer ? fileBuffer.toString('base64') : '';
    const dataUrl = base64 ? `data:image/jpeg;base64,${base64.substring(0, 100)}...` : 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800';
    return {
      secure_url: dataUrl,
      public_id: `fallback_${Date.now()}`,
    };
  }

  try {
    return await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
          ...options,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(fileBuffer);
    });
  } catch (error) {
    logger.error(`Cloudinary upload error: ${error.message}. Returning fallback.`);
    return {
      secure_url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800',
      public_id: `fallback_${Date.now()}`,
    };
  }
};

const deleteImage = async (publicId) => {
  if (!isConfigured() || publicId.startsWith('fallback_')) {
    logger.warn('Cloudinary not configured or fallback image ID. Skipping delete.');
    return { result: 'ok' };
  }
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    logger.error(`Cloudinary delete error: ${error.message}`);
    return { result: 'error' };
  }
};

module.exports = { cloudinary, uploadImage, deleteImage };
