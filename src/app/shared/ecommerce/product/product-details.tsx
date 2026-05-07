'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Loader } from 'rizzui';
import ProductDetailsRelatedProducts from '@/app/shared/ecommerce/product/product-details-related-products';
import MedicationOverview from '@/app/shared/ecommerce/product/medication-overview';
import axiosInstance from '@/lib/api/axios-instance';

export default function ProductDetails() {
  const params = useParams();
  const [medicine, setMedicine] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [productImages, setProductImages] = useState<string[]>([]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await axiosInstance.get(`/api/medicines/${params.slug}`);
        
        // Handle different response structures
        let medicineData = response.data;
        if (medicineData && medicineData.data && typeof medicineData.data === 'object') {
          medicineData = medicineData.data;
        }
        
        setMedicine(medicineData);
        
        // Debug logging (can be removed in production)
        if (process.env.NODE_ENV === 'development') {
          console.log('[ProductDetails] Fetched medicine data:', {
            usedToRelieve: medicineData.usedToRelieve || medicineData.used_to_relieve,
            expectedEffect: medicineData.expectedEffect || medicineData.expected_effect,
            tags: medicineData.tags,
            fullData: medicineData,
          });
        }
        
        // Set images for gallery
        const images = medicineData.productImages || medicineData.images || [];
        setProductImages(images.length > 0 ? images : []);
      } catch (err: any) {
        console.error('Error fetching product:', err);
        setError(err.response?.data?.error || err.message || 'Failed to fetch product');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.slug) {
      fetchProduct();
    }
  }, [params.slug]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader variant="spinner" size="xl" />
      </div>
    );
  }

  if (error || !medicine) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-800">
        {error || 'Product not found'}
      </div>
    );
  }

  const medicineId = medicine.id || medicine._id;
  const categoryId = medicine.category?.id || medicine.category_id;

  return (
    <div className="@container space-y-8">
      {/* Medication Overview Section */}
      <MedicationOverview medicine={medicine} images={productImages} />
      
      {/* Related Products Section */}
      <ProductDetailsRelatedProducts 
        currentMedicineId={medicineId}
        categoryId={categoryId}
      />
    </div>
  );
}
