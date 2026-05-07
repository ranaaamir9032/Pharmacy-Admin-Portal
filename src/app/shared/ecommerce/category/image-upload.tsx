'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { Button, Text, FieldError } from 'rizzui';
import { PiTrashBold, PiUploadSimpleBold } from 'react-icons/pi';
import toast from 'react-hot-toast';
import cn from '@utils/class-names';
import axiosInstance from '@/lib/api/axios-instance';

interface ImageUploadProps {
  name: string;
  value?: string;
  onChange: (path: string) => void;
  label?: string;
  className?: string;
  error?: string;
  folder?: string;
}

export default function ImageUpload({
  name,
  value,
  onChange,
  label = 'Upload Image',
  className,
  error,
  folder = 'categories',
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(value || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    // Validate file type
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!validImageTypes.includes(file.type)) {
      toast.error('Invalid file type. Only images (JPEG, PNG, WebP, GIF) are allowed.');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error('File size exceeds 5MB limit.');
      return;
    }

    // Create preview
    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    // Upload file
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const response = await axiosInstance.post('/api/upload/image', formData);

      if (response.data.success && response.data.path) {
        // Clean up preview URL
        if (preview && preview.startsWith('blob:')) {
          URL.revokeObjectURL(preview);
        }
        
        // Set the actual uploaded image path
        const imagePath = response.data.path;
        setPreview(imagePath);
        onChange(imagePath);
        toast.success('Image uploaded successfully!');
      } else {
        throw new Error(response.data.error || 'Upload failed');
      }
    } catch (error: any) {
      console.error('[ImageUpload] Upload error:', error);
      // Clean up preview on error
      if (preview && preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
        setPreview(null);
      }
      toast.error(error.response?.data?.error || error.message || 'Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  }, [folder, onChange, preview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    // Clean up preview URL if it's a blob URL
    if (preview && preview.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-600">
          {label}
        </label>
      )}

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={cn(
          'relative rounded-lg border-2 border-dashed transition-colors',
          isUploading
            ? 'border-gray-300 bg-gray-50'
            : 'border-gray-300 hover:border-primary cursor-pointer',
          preview && 'border-solid border-gray-200'
        )}
      >
        {preview ? (
          <div className="relative p-4">
            <div className="relative h-48 w-full overflow-hidden rounded-md bg-gray-100">
              <Image
                src={preview.startsWith('/') ? preview : `/${preview}`}
                alt="Uploaded image"
                fill
                className="object-contain"
                unoptimized={preview.startsWith('blob:')}
              />
              {isUploading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-800/50">
                  <div className="text-white">Uploading...</div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleRemove}
              disabled={isUploading}
              className="absolute right-2 top-2 rounded-full bg-red-500 p-2 text-white transition hover:bg-red-600 disabled:opacity-50"
            >
              <PiTrashBold className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-8 text-center"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              disabled={isUploading}
            />
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <PiUploadSimpleBold className="h-8 w-8 text-gray-400" />
            </div>
            <Text className="mb-2 text-sm font-medium text-gray-700">
              {isUploading ? 'Uploading...' : 'Click to upload or drag and drop'}
            </Text>
            <Text className="text-xs text-gray-500">
              PNG, JPG, WEBP or GIF (MAX. 5MB)
            </Text>
          </div>
        )}
      </div>

      {error && <FieldError error={error} />}
    </div>
  );
}
