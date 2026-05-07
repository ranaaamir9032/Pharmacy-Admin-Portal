'use client';

import { useState, useEffect } from 'react';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import ProductDetails from '@/app/shared/ecommerce/product/product-details';
import { Loader } from 'rizzui';
import axiosInstance from '@/lib/api/axios-instance';

type Props = {
  params: { slug: string };
};

export default function ProductDetailsPage({ params }: Props) {
  const [productName, setProductName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProductName = async () => {
      try {
        const response = await axiosInstance.get(`/api/medicines/${params.slug}`);
        let medicineData = response.data;
        if (medicineData && medicineData.data && typeof medicineData.data === 'object') {
          medicineData = medicineData.data;
        }
        setProductName(medicineData.title || medicineData.name || params.slug);
      } catch (err) {
        console.error('Error fetching product name:', err);
        setProductName(params.slug);
      } finally {
        setIsLoading(false);
      }
    };

    if (params.slug) {
      fetchProductName();
    }
  }, [params.slug]);

  const pageHeader = {
    title: 'Medicine Details',
    breadcrumb: [
      {
        href: routes.pharmacy.dashboard,
        name: 'Pharmacy',
      },
      {
        href: routes.pharmacy.products.allMedicines,
        name: 'Products',
      },
      {
        name: isLoading ? 'Loading...' : productName,
      },
    ],
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <ProductDetails />
    </>
  );
}
