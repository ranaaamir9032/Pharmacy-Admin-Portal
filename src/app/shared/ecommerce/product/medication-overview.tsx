'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ActionIcon, Button, Text, Title, Badge } from 'rizzui';
import { PiPill, PiDotsThreeVertical, PiCheckBold } from 'react-icons/pi';
import cn from '@utils/class-names';

interface MedicationOverviewProps {
  medicine: any;
  images?: string[];
}

export default function MedicationOverview({ medicine, images = [] }: MedicationOverviewProps) {
  // Extract medicine data with fallbacks for different API response formats
  const category = medicine.category?.name || medicine.category_name || 'Uncategorized';
  const medicationName = medicine.title || medicine.name || 'Unknown Medication';
  const brandName = medicine.brandName || medicine.brand_name || medicine.brand || '';
  const description = medicine.description || '';
  const strength =
    medicine.strength ||
    medicine.productVariants?.[0]?.strength ||
    medicine.variants?.[0]?.strength ||
    '';
  const packSize =
    medicine.pack_size ||
    medicine.packSize ||
    medicine.productVariants?.[0]?.packSize ||
    medicine.variants?.[0]?.packSize ||
    '';
  const requiresPrescription = medicine.requiresPrescription || medicine.requires_prescription || false;
  
  // Handle usedToRelieve - support both camelCase and snake_case, ensure it's an array
  const usedToRelieve = Array.isArray(medicine.usedToRelieve) 
    ? medicine.usedToRelieve 
    : Array.isArray(medicine.used_to_relieve) 
      ? medicine.used_to_relieve 
      : [];
  
  // Handle expectedEffect - support both camelCase and snake_case
  const expectedEffect = medicine.expectedEffect || medicine.expected_effect || '';
  
  // Handle tags - ensure it's an array
  const tags = Array.isArray(medicine.tags) ? medicine.tags : [];
  
  // Debug logging (can be removed in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('[MedicationOverview] Medicine data:', {
      usedToRelieve,
      expectedEffect,
      tags,
      medicine,
    });
  }

  // Categories for bottom tags - prioritize tags from API, fallback to category or defaults
  const defaultCategories = ['Infection Management', 'Pain Management', 'Post-Operative Care'];
  const displayTags = tags.length > 0 
    ? tags 
    : (category && category !== 'Uncategorized' && !defaultCategories.includes(category) 
      ? [category, ...defaultCategories.filter(c => c !== category)].slice(0, 3)
      : defaultCategories);
  
  // Set initial selected category to match medicine category
  const initialCategory = category && category !== 'Uncategorized' && displayTags.includes(category) 
    ? category 
    : displayTags[0] || '';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Display images or use placeholder
  const displayImages = images.length > 0 ? images : ['/placeholder-medication.png'];

  return (
    <div className="rounded-xl bg-gradient-to-br from-teal-50 to-teal-100/50 p-6 @lg:p-8 shadow-sm">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100">
            <PiPill className="h-5 w-5 text-teal-600" />
          </div>
          <Title as="h3" className="text-lg font-semibold text-gray-900">
            Medication Overview
          </Title>
        </div>
        {/* <ActionIcon variant="text" size="sm" className="text-gray-600 hover:bg-gray-100">
          <PiDotsThreeVertical className="h-5 w-5" />
        </ActionIcon> */}
      </div>

      <div className="grid grid-cols-1 gap-6 @lg:grid-cols-2 @lg:gap-8">
        {/* Left Panel - Medication Information */}
        <div className="space-y-4">
          {/* Category */}
          <Badge color="success" variant="flat" className="mb-2">
            {category}
          </Badge>

          {/* Medication Name */}
          <div className="space-y-2">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <Title as="h1" className="mb-1 text-2xl @lg:text-3xl font-bold text-teal-900">
                {medicationName}
              </Title>
              {brandName && (
                <Text className="text-sm font-medium text-teal-600">{brandName}</Text>
              )}

            </div>
            
            {/* Dosage Information */}
            {strength && (
              <div className="text-right">
                <Text className="text-4xl font-light text-gray-400">{strength}</Text>
                {packSize && (
                  <Text className="mt-1 text-xs text-gray-500">Every 6 hours (Max. 1,200mg)</Text>
                )}
              </div>
            )}
            </div>
                          {description && (
                <Text className="mt-2 text-sm text-gray-600">
                  <div dangerouslySetInnerHTML={{ __html: description }} />
                </Text>
              )}
          </div>

          {/* Notes Section */}
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <Title as="h6" className="mb-3 text-sm font-semibold text-gray-900">
              Notes:
            </Title>
            <ul className="space-y-2 text-sm text-gray-700">
              {requiresPrescription && (
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Requires prescription</span>
                </li>
              )}
              {packSize && (
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Pack size: {packSize}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Used to Relieve Section */}
          {usedToRelieve.length > 0 ? (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <Title as="h6" className="mb-3 text-sm font-semibold text-gray-900">
                Used to relieve:
              </Title>
              <ul className="space-y-2 text-sm text-gray-700">
                {usedToRelieve.map((item: string, index: number) => (
                  <li key={index} className="flex items-center gap-2">
                    <PiCheckBold className="h-4 w-4 shrink-0 text-teal-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Expected Effect Section */}
          {expectedEffect ? (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <Title as="h6" className="mb-3 text-sm font-semibold text-gray-900">
                Expected effect:
              </Title>
              <div 
                className="text-sm text-gray-700 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: expectedEffect }}
              />
            </div>
          ) : null}
        </div>

        {/* Right Panel - Medication Visualization */}
        <div className="flex flex-col items-center justify-center space-y-4">
          {/* Main Preview Image */}
          <div className="relative w-full max-w-md">
            <div className="relative aspect-square rounded-lg bg-white shadow-md">
              {displayImages[selectedImageIndex] ? (
                <Image
                  src={displayImages[selectedImageIndex].startsWith('/') 
                    ? displayImages[selectedImageIndex] 
                    : `/${displayImages[selectedImageIndex]}`}
                  alt={medicationName}
                  fill
                  className="object-cover rounded-lg"
                  priority
                />
              ) : (
                <div className="flex h-full items-center justify-center rounded-lg bg-gray-100">
                  <Text className="text-gray-400">No image available</Text>
                </div>
              )}
            </div>
          </div>

          {/* Image Thumbnails - Show all images below preview */}
          {displayImages.length > 0 && (
            <div className="flex w-full max-w-md flex-wrap justify-center gap-3">
              {displayImages.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  type="button"
                  className={cn(
                    'relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer',
                    selectedImageIndex === index
                      ? 'border-teal-500 ring-2 ring-teal-200'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  <Image
                    src={image.startsWith('/') ? image : `/${image}`}
                    alt={`${medicationName} view ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
          
          {/* Show placeholder if no images */}
          {displayImages.length === 0 && (
            <div className="flex w-full max-w-md items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4">
              <Text className="text-sm text-gray-400">No images available</Text>
            </div>
          )}
        </div>
      </div>

      {/* Tags - Always show if tags exist, otherwise show category or defaults */}
      {displayTags.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {displayTags.map((tag: string, index: number) => (
            <Badge
              key={`${tag}-${index}`}
              color="success"
              variant="flat"
              className={cn(
                'rounded-full px-3 py-1',
                selectedCategory === tag && 'bg-teal-100 text-teal-900'
              )}
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
