import Link from 'next/link';
import { PiPlusBold } from 'react-icons/pi';
import { routes } from '@/config/routes';
import { Button } from 'rizzui';
import PageHeader from '@/app/shared/page-header';
import ProductsTable from '@/app/shared/ecommerce/product/product-list/table';
import { productsData } from '@/data/products-data';
import { metaObject } from '@/config/site.config';
import ExportButton from '@/app/shared/export-button';

export const metadata = {
  ...metaObject('Medications'),
};

const pageHeader = {
  title: 'Medications',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      href: routes.pharmacy.medications,
      name: 'Medications',
    },
    {
      name: 'List',
    },
  ],
};

export default function MedicationsPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={productsData}
            fileName="medication_data"
            header="ID,Name,Category,Medication Thumbnail,SKU,Stock,Price,Status,Rating"
          />
          <Link
            href={routes.pharmacy.createMedication}
            className="w-full @lg:w-auto"
          >
            <Button as="span" className="w-full @lg:w-auto">
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              Add Medication
            </Button>
          </Link>
        </div>
      </PageHeader>

      <ProductsTable data={productsData} />
    </>
  );
}
