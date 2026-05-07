'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PiPlusBold } from 'react-icons/pi';
import CreateEditProduct from '@/app/shared/ecommerce/product/create-edit';
import PageHeader from '@/app/shared/page-header';
import { Button, Loader } from 'rizzui';
import { routes } from '@/config/routes';
import axiosInstance from '@/lib/api/axios-instance';
import { medicineToFormData } from '@/lib/utils/medicine-helpers';
import { CreateProductInput } from '@/validators/create-product.schema';

const pageHeader = {
  title: 'Edit Medicine',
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
      name: 'Edit',
    },
  ],
};

export default function EditProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const [medicine, setMedicine] = useState<CreateProductInput | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await axiosInstance.get(`/api/medicines/${params.slug}`);
        
        // Handle different response structures
        // Could be direct object, or wrapped in { success, data: {...} }
        let medicineData = response.data;
        if (medicineData && medicineData.data && typeof medicineData.data === 'object') {
          // Response wrapped in { success, data: {...} }
          medicineData = medicineData.data;
        }
        
        const formData = medicineToFormData(medicineData);
        setMedicine(formData);
      } catch (err: any) {
        console.error('Error fetching medicine:', err);
        setError(err.response?.data?.error || err.message || 'Failed to fetch medicine');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.slug) {
      fetchMedicine();
    }
  }, [params.slug]);

  if (isLoading) {
    return (
      <>
        <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
        <div className="flex items-center justify-center py-20">
          <Loader variant="spinner" size="xl" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
        <div className="rounded-lg bg-red-50 p-4 text-red-800">
          {error}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Link
          href={routes.pharmacy.products.addMedicine}
          className="mt-4 w-full @lg:mt-0 @lg:w-auto"
        >
          <Button as="span" className="w-full @lg:w-auto">
            <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
            Add Medicine
          </Button>
        </Link>
      </PageHeader>

      <CreateEditProduct slug={params.slug} product={medicine} />
    </>
  );
}
