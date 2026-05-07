'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { routes } from '@/config/routes';
import { Button, Title, Loader } from 'rizzui';
import ProductModernCard from '@components/cards/product-modern-card';
import axiosInstance from '@/lib/api/axios-instance';
import { extractPaginatedList } from '@/lib/utils/paginated-list-response';

interface RelatedProductsProps {
  currentMedicineId?: string;
  categoryId?: string;
}

export default function ProductDetailsRelatedProducts({ 
  currentMedicineId,
  categoryId 
}: RelatedProductsProps) {
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRelatedProducts = async () => {
      try {
        setIsLoading(true);
        
        // Build query params - filter by category if available
        const queryParams = new URLSearchParams();
        if (categoryId) {
          queryParams.append('category_id', categoryId);
        }
        
        const response = await axiosInstance.get(`/api/medicines?${queryParams.toString()}`);
        const { items: medicinesData } = extractPaginatedList(response.data);

        // Filter out current medicine and transform to product format
        const filtered = (medicinesData as any[])
          .filter((med: any) => {
            const medId = med.id || med._id;
            return medId && medId !== currentMedicineId;
          })
          .slice(0, 8)
          .map((med: any) => {
            const medId = med.id || med._id || '';
            return {
              id: medId,
              slug: medId, // Use ID as slug for pharmacy routes
              title: med.title || med.name || 'Unknown',
              description: med.description || '',
              price:
                med.price ??
                med.productVariants?.[0]?.price ??
                med.variants?.[0]?.price ??
                0,
              sale_price: undefined,
              thumbnail: med.productImages?.[0] || med.images?.[0] || '',
              colors: [],
              sizes: [],
            };
          });
        
        setRelatedProducts(filtered);
      } catch (err: any) {
        console.error('Error fetching related products:', err);
        setRelatedProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (categoryId || currentMedicineId) {
      fetchRelatedProducts();
    }
  }, [currentMedicineId, categoryId]);

  if (isLoading) {
    return (
      <section className="pt-10 @5xl:pt-12 @7xl:pt-14">
        <div className="flex items-center justify-center py-12">
          <Loader variant="spinner" size="lg" />
        </div>
      </section>
    );
  }

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <section className="pt-10 @5xl:pt-12 @7xl:pt-14">
      <header className="mb-4 flex items-center justify-between">
        <Title as="h3" className="font-semibold">
          Similar Products
        </Title>
        <Link href={routes.pharmacy.products.allMedicines}>
          <Button as="span" variant="text" className="py-0 underline">
            See All
          </Button>
        </Link>
      </header>
      <div className="grid grid-cols-1 gap-x-5 gap-y-6 @md:grid-cols-2 @xl:grid-cols-3 @xl:gap-y-9 @5xl:grid-cols-4 @5xl:gap-x-7 @7xl:grid-cols-5">
        {relatedProducts.map((product) => (
          <ProductModernCard 
            key={product.id} 
            product={product} 
            routes={routes}
            productDetailRoute={(slug: string) => routes.pharmacy.medicationDetails(product.id || slug)}
          />
        ))}
      </div>
    </section>
  );
}
