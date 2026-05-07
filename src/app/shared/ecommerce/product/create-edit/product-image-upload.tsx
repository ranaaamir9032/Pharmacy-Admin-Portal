'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { Button, Text, FieldError, ActionIcon } from 'rizzui';
import { PiTrashBold, PiUploadSimpleBold, PiPlusBold } from 'react-icons/pi';
import toast from 'react-hot-toast';
import cn from '@utils/class-names';
import axiosInstance from '@/lib/api/axios-instance';

interface ProductImageUploadProps {
  name: string;
  value?: string[];
  onChange: (paths: string[]) => void;
  label?: string;
  className?: string;
  error?: string;
  folder?: string;
}

export default function ProductImageUpload({
  name,
  value = [],
  onChange,
  label = 'Upload Product Images',
  className,
  error,
  folder = 'products',
}: ProductImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingIndexes, setUploadingIndexes] = useState<Set<number>>(new Set());
  const [previews, setPreviews] = useState<string[]>(() => {
    // Initialize with value, ensuring it's an array
    if (Array.isArray(value)) {
      return value;
    }
    return value ? [value] : [];
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync with external value changes
  useEffect(() => {
    if (Array.isArray(value)) {
      setPreviews(value);
    } else if (value) {
      setPreviews([value]);
    } else {
      setPreviews([]);
    }
  }, [value]);

  // Upload a single file
  const uploadSingleFile = useCallback(async (file: File, previewIndex: number) => {
    // Validate file type
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!validImageTypes.includes(file.type)) {
      toast.error(`${file.name}: Invalid file type. Only images (JPEG, PNG, WebP, GIF) are allowed.`);
      return null;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error(`${file.name}: File size exceeds 5MB limit.`);
      return null;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const response = await axiosInstance.post('/api/upload/image', formData);

      if (response.data.success && response.data.path) {
        return response.data.path;
      } else {
        throw new Error(response.data.error || 'Upload failed');
      }
    } catch (error: any) {
      console.error('[ProductImageUpload] Upload error:', error);
      toast.error(`${file.name}: ${error.response?.data?.error || error.message || 'Failed to upload image'}`);
      return null;
    }
  }, [folder]);

  // Handle multiple file uploads
  const handleMultipleFiles = useCallback(async (files: File[]) => {
    console.log('[ProductImageUpload] handleMultipleFiles called with:', files.length, 'files');
    if (files.length === 0) return;

    // Use functional update to get current previews
    setPreviews((currentPreviews) => {
      console.log('[ProductImageUpload] Current previews count:', currentPreviews.length);
      
      // Check if adding these files would exceed the limit
      const remainingSlots = 10 - currentPreviews.length;
      let filesToUpload = [...files];
      
      if (filesToUpload.length > remainingSlots) {
        toast.error(`You can only add ${remainingSlots} more image(s). Maximum 10 images allowed.`);
        filesToUpload = filesToUpload.slice(0, remainingSlots);
      }

      if (filesToUpload.length === 0) return currentPreviews;

      // Create preview URLs for all files
      const newPreviews: string[] = [];
      const blobUrls: string[] = [];
      const fileToIndexMap = new Map<File, number>();
      
      filesToUpload.forEach((file, fileIndex) => {
        const previewUrl = URL.createObjectURL(file);
        const newIndex = currentPreviews.length + fileIndex;
        newPreviews.push(previewUrl);
        blobUrls.push(previewUrl);
        fileToIndexMap.set(file, newIndex);
      });
      
      console.log('[ProductImageUpload] Created previews for', filesToUpload.length, 'files');

      // Update previews with blob URLs immediately
      const updatedPreviews = [...currentPreviews, ...newPreviews];
      setIsUploading(true);

      // Mark all new indices as uploading
      const uploadingSet = new Set<number>();
      fileToIndexMap.forEach((index) => uploadingSet.add(index));
      setUploadingIndexes(uploadingSet);

      // Upload all files in parallel
      const uploadPromises = filesToUpload.map(async (file, fileIndex) => {
        const previewIndex = fileToIndexMap.get(file)!;
        const imagePath = await uploadSingleFile(file, previewIndex);
        
        // Clean up blob URL
        const blobUrl = blobUrls[fileIndex];
        if (blobUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(blobUrl);
        }

        return { previewIndex, imagePath, fileIndex };
      });

      Promise.all(uploadPromises).then((results) => {
        // Update previews with actual image paths
        setPreviews((prevPreviews) => {
          const finalPreviews = [...prevPreviews];
          results.forEach(({ previewIndex, imagePath }) => {
            if (imagePath) {
              finalPreviews[previewIndex] = imagePath;
            } else {
              // Remove failed uploads
              finalPreviews[previewIndex] = '';
            }
          });

          // Filter out empty strings (failed uploads)
          const successfulPreviews = finalPreviews.filter(p => p);
          onChange(successfulPreviews);

          const successCount = results.filter(r => r.imagePath).length;
          if (successCount > 0) {
            toast.success(`${successCount} image(s) uploaded successfully!`);
          }

          return successfulPreviews;
        });
      }).catch((error) => {
        console.error('[ProductImageUpload] Batch upload error:', error);
      }).finally(() => {
        setIsUploading(false);
        setUploadingIndexes(new Set());
      });

      return updatedPreviews;
    });
  }, [folder, onChange, uploadSingleFile]);

  const handleFileSelect = useCallback(async (file: File, index?: number) => {
    // For single file selection (replacing existing or adding one)
    if (index !== undefined && index >= 0) {
      // Replace existing image
      const previewUrl = URL.createObjectURL(file);
      const currentPreviews = [...previews];
      if (currentPreviews[index]?.startsWith('blob:')) {
        URL.revokeObjectURL(currentPreviews[index]);
      }
      currentPreviews[index] = previewUrl;
      setPreviews(currentPreviews);
      setUploadingIndexes(new Set([index]));
      setIsUploading(true);

      try {
        const imagePath = await uploadSingleFile(file, index);
        if (imagePath) {
          currentPreviews[index] = imagePath;
          setPreviews(currentPreviews);
          onChange(currentPreviews);
          toast.success('Image uploaded successfully!');
        } else {
          // Restore previous value on failure
          currentPreviews[index] = previews[index]?.startsWith('/') ? previews[index] : '';
          setPreviews(currentPreviews.filter(p => p));
        }
      } finally {
        setIsUploading(false);
        setUploadingIndexes(new Set());
        if (previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(previewUrl);
        }
      }
    } else {
      // Single file add - use multiple files handler
      await handleMultipleFiles([file]);
    }
  }, [folder, onChange, previews, uploadSingleFile, handleMultipleFiles]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, index?: number) => {
    const files = e.target.files;
    console.log('[ProductImageUpload] Files selected:', files?.length, files);
    
    if (files && files.length > 0) {
      if (index !== undefined && index >= 0) {
        // Replace single file at index
        handleFileSelect(files[0], index);
      } else {
        // Upload multiple files
        const fileArray = Array.from(files);
        console.log('[ProductImageUpload] Processing multiple files:', fileArray.length);
        handleMultipleFiles(fileArray);
      }
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = (index: number) => {
    // Clean up preview URL if it's a blob URL
    if (previews[index]?.startsWith('blob:')) {
      URL.revokeObjectURL(previews[index]);
    }
    const updatedPreviews = previews.filter((_, i) => i !== index);
    setPreviews(updatedPreviews);
    onChange(updatedPreviews);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>, index?: number) => {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      if (index !== undefined && index >= 0) {
        // Replace single file at index
        handleFileSelect(files[0], index);
      } else {
        // Upload multiple files
        const fileArray = Array.from(files);
        handleMultipleFiles(fileArray);
      }
    }
  }, [handleFileSelect, handleMultipleFiles]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className={cn('space-y-4 col-span-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-600">
          {label}
        </label>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {/* Existing Images */}
        {previews.map((preview, index) => (
          <div
            key={index}
            className="relative group"
          >
            <div
              onDrop={(e) => handleDrop(e, index)}
              onDragOver={handleDragOver}
              className={cn(
                'relative rounded-lg border-2 border-dashed transition-colors overflow-hidden',
                uploadingIndexes.has(index)
                  ? 'border-gray-300 bg-gray-50'
                  : 'border-gray-300 hover:border-primary cursor-pointer',
                preview && 'border-solid border-gray-200'
              )}
            >
              {preview ? (
                <div className="relative aspect-square">
                  <Image
                    src={preview.startsWith('/') ? preview : `/${preview}`}
                    alt={`Product image ${index + 1}`}
                    fill
                    className="object-cover"
                    unoptimized={preview.startsWith('blob:')}
                  />
                  {uploadingIndexes.has(index) && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-800/50">
                      <div className="text-white">Uploading...</div>
                    </div>
                  )}
                  <ActionIcon
                    type="button"
                    onClick={() => handleRemove(index)}
                    disabled={isUploading}
                    variant="flat"
                    color="danger"
                    className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <PiTrashBold className="h-4 w-4" />
                  </ActionIcon>
                </div>
              ) : (
                <div
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) handleFileSelect(file, index);
                    };
                    input.click();
                  }}
                  className="flex aspect-square flex-col items-center justify-center p-4 text-center"
                >
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                    <PiUploadSimpleBold className="h-6 w-6 text-gray-400" />
                  </div>
                  <Text className="text-xs text-gray-500">
                    {isUploading ? 'Uploading...' : 'Click to upload'}
                  </Text>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Add New Image Button */}
        {previews.length < 10 && (
          <div
            onDrop={(e) => handleDrop(e)}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors',
              isUploading
                ? 'border-gray-300 bg-gray-50'
                : 'border-gray-300 hover:border-primary'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e)}
              className="hidden"
              disabled={isUploading}
              multiple={true}
              data-testid="product-image-upload-input"
            />
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <PiPlusBold className="h-6 w-6 text-gray-400" />
            </div>
            <Text className="text-xs font-medium text-gray-700">
              {isUploading ? 'Uploading...' : 'Add Images'}
            </Text>
            {/* <Text className="mt-1 text-xs text-gray-500 text-center px-2">
              Hold Ctrl/Cmd to select multiple files
            </Text> */}
          </div>
        )}
      </div>

      {error && <FieldError error={error} />}
    </div>
  );
}
