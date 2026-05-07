import Link from 'next/link';
import { routes } from '@/config/routes';
import { Button } from 'rizzui';
import PageHeader from '@/app/shared/page-header';
import CategoryTable from '@/app/shared/ecommerce/category/category-list/table';
import { PiPlusBold } from 'react-icons/pi';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Categories'),
};

export default function CategoriesPage() {
  const pageHeader = {
    title: 'Categories',
    breadcrumb: [
      {
        href: routes.pharmacy.dashboard,
        name: 'Pharmacy',
      },
      {
        href: routes.pharmacy.categories,
        name: 'Categories',
      },
      {
        name: 'List',
      },
    ],
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <Link
            href={routes.pharmacy.createCategory}
            className="w-full @lg:w-auto"
          >
            <Button as="span" className="w-full @lg:w-auto">
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              Add Category
            </Button>
          </Link>
        </div>
      </PageHeader>
      <CategoryTable />
    </>
  );
}
