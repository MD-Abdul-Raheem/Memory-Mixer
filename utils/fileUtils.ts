import { UploadedFile } from '../types';

export const fileToUploadedFile = (file: File): Promise<UploadedFile> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      return reject(new Error('File is not an image.'));
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const parts = result.split(',');
      if (parts.length !== 2) {
        return reject(new Error('Invalid file format.'));
      }
      const base64 = parts[1];
      const mimeType = file.type;
      const previewUrl = URL.createObjectURL(file);
      
      resolve({ base64, mimeType, previewUrl });
    };
    reader.onerror = (error) => reject(error);
  });
};
