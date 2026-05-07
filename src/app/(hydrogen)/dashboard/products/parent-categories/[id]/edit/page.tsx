import { Button } from 'rizzui';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import Link from 'next/link';
import { metaObject } from '@/config/site.config';
import { Metadata } from 'next';
import ParentCategoryForm from '@/app/shared/ecommerce/parent-category/parent-category-form';

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return metaObject(`Edit parent category ${params.id}`);
}

const pageHeader = {
  title: 'Edit parent category',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      href: routes.pharmacy.products.parentCategories,
      name: 'Parent categories',
    },
    {
      name: 'Edit',
    },
  ],
};

export default function EditParentCategoryPage({ params }: Props) {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Link
          href={routes.pharmacy.products.parentCategories}
          className="mt-4 w-full @lg:mt-0 @lg:w-auto"
        >
          <Button as="span" className="w-full @lg:w-auto" variant="outline">
            Cancel
          </Button>
        </Link>
      </PageHeader>
      <ParentCategoryForm id={params.id} />
    </>
  );
}
