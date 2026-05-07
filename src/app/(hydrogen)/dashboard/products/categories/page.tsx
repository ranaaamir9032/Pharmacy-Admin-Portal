import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import Link from 'next/link';
import { Button } from 'rizzui';
import { PiPlusBold } from 'react-icons/pi';
import CategoriesTable from '@/app/shared/ecommerce/category/category-list/table';
import { categoriesData } from '@/data/categories-data';
import ExportButton from '@/app/shared/export-button';

export const metadata = {
  ...metaObject('Categories'),
};

const pageHeader = {
  title: 'Categories',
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
      name: 'Categories',
    },
  ],
};

export default function CategoriesPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={categoriesData}
            fileName="categories"
            header="ID,Name,Products,Status"
          />
          <Link href={routes.pharmacy.products.categories + '/create'} className="w-full @lg:w-auto">
            <Button as="span" className="w-full @lg:w-auto">
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              Add Category
            </Button>
          </Link>
        </div>
      </PageHeader>

      <CategoriesTable />
    </>
  );
}
