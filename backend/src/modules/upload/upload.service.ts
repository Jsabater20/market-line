import { v2 as cloudinary } from 'cloudinary';
import { env } from '../../config/env';

cloudinary.config(env.CLOUDINARY_URL);

export function generateSignature(uploadPreset: string): {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
} {
  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = { timestamp, upload_preset: uploadPreset };
  const signature = cloudinary.utils.api_sign_request(paramsToSign, cloudinary.config().api_secret!);
  return {
    signature,
    timestamp,
    apiKey: String(cloudinary.config().api_key),
    cloudName: String(cloudinary.config().cloud_name),
  };
}
