'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { PiPlusBold } from 'react-icons/pi';
import { routes } from '@/config/routes';
import { Button } from 'rizzui';
import PageHeader from '@/app/shared/page-header';
import ProductsTable from '@/app/shared/ecommerce/product/product-list/table';
import ExportButton from '@/app/shared/export-button';
import axiosInstance from '@/lib/api/axios-instance';
import { extractPaginatedList } from '@/lib/utils/paginated-list-response';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';

const pageHeader = {
  title: 'All Medicines',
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
      name: 'All Medicines',
    },
  ],
};

export default function AllMedicinesPage() {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [listTotal, setListTotal] = useState(0);

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const fetchMedicines = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await axiosInstance.get(
        `/api/medicines?page=${page}&limit=${limit}`
      );
      const { items, meta } = extractPaginatedList(response.data);
      if (items.length === 0 && response.data != null) {
        console.warn('[AllMedicinesPage] No medicines in response:', response.data);
      }
      setMedicines(items as any[]);
      setListTotal(meta?.total ?? items.length);

      if (searchParams.get('refresh')) {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('refresh');
        const newUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname;
        router.replace(newUrl);
      }
    } catch (err: any) {
      console.error('Error fetching medicines:', err);
      setError(err.response?.data?.error || err.message || 'Failed to fetch medicines');
      setMedicines([]);
      setListTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, searchParams, pathname, router]);

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  const tableData = useMemo(() => {
    if (!Array.isArray(medicines)) {
      return [];
    }

    return medicines.map((medicine) => {
      const variants = medicine.variants || medicine.productVariants || [];
      const totalStockFromMedicine =
        medicine.stock !== undefined && medicine.stock !== null
          ? Number(medicine.stock)
          : NaN;

      const totalStockFromVariants = variants.reduce((sum: number, variant: any) => {
        let variantStock = 0;
        if (variant.stock !== undefined && variant.stock !== null) {
          variantStock =
            typeof variant.stock === 'string' ? parseFloat(variant.stock) : Number(variant.stock);
        } else if (variant.totalStock !== undefined && variant.totalStock !== null) {
          variantStock =
            typeof variant.totalStock === 'string'
              ? parseFloat(variant.totalStock)
              : Number(variant.totalStock);
        }
        const validStock = isNaN(variantStock) ? 0 : variantStock;
        return sum + validStock;
      }, 0);

      const totalStock = Number.isFinite(totalStockFromMedicine)
        ? totalStockFromMedicine
        : totalStockFromVariants;

      const firstVariant = variants[0];

      return {
        id: medicine.id || medicine._id,
        name: medicine.title || medicine.name,
        category: medicine.category?.name || medicine.category_name || 'N/A',
        price: medicine.price ?? firstVariant?.price ?? 0,
        productStatus: medicine.productStatus || medicine.status || 'In Stock',
        status:
          medicine.isActive !== undefined
            ? medicine.isActive
              ? 'active'
              : 'inactive'
            : medicine.is_active
              ? 'active'
              : 'inactive',
        image: medicine.productImages?.[0] || medicine.images?.[0] || '',
        sku: medicine.sku ?? firstVariant?.sku ?? '',
        rating: medicine.rating || undefined,
        stock: totalStock,
      };
    });
  }, [medicines]);

  const serverPagination = {
    total: listTotal,
    page,
    onPageChange: setPage,
    limit,
    onLimitChange: (next: number) => {
      setLimit(next);
      setPage(1);
    },
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={tableData}
            fileName="medicines"
            header="ID,Name,Category,Price,Stock,Status"
          />
          <Link href={routes.pharmacy.products.addMedicine} className="w-full @lg:w-auto">
            <Button as="span" className="w-full @lg:w-auto">
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              Add Medicine
            </Button>
          </Link>
        </div>
      </PageHeader>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-800">
          {error}
        </div>
      )}

      <ProductsTable
        data={tableData}
        serverPagination={serverPagination}
        isLoading={isLoading}
        onMutation={fetchMedicines}
      />
    </>
  );
}
