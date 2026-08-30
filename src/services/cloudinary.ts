/**
 * Cloudinary Direct Upload Service
 * Cloud Name: dzcp1emmg
 * Upload Preset: citicamp
 */

export const CLOUDINARY_CONFIG = {
  cloudName: 'dzcp1emmg',
  uploadPreset: 'citicamp',
  uploadUrl: 'https://api.cloudinary.com/v1_1/dzcp1emmg/image/upload',
};

export interface CloudinaryUploadResponse {
  asset_id?: string;
  public_id: string;
  version?: number;
  width?: number;
  height?: number;
  format?: string;
  resource_type?: string;
  created_at?: string;
  bytes?: number;
  type?: string;
  url: string;
  secure_url: string;
  error?: {
    message: string;
  };
}

/**
 * Uploads an image file or blob directly to Cloudinary using unsigned upload preset
 */
export async function uploadImageToCloudinary(
  file: File | Blob,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
  formData.append('folder', 'citizen_portal_complaints');

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', CLOUDINARY_CONFIG.uploadUrl, true);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      try {
        const response: CloudinaryUploadResponse = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && response.secure_url) {
          resolve(response);
        } else {
          const errorMsg =
            response.error?.message ||
            `Cloudinary upload failed with status ${xhr.status}`;
          reject(new Error(errorMsg));
        }
      } catch (err) {
        reject(new Error(`Failed to parse Cloudinary response: ${xhr.responseText}`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error occurred while uploading image to Cloudinary'));
    };

    xhr.send(formData);
  });
}
