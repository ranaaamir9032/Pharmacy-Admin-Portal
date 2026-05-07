'use client';

import Link from 'next/link';
import Image from 'next/image';
import { routes } from '@/config/routes';
import { HeaderCell } from '@/app/shared/table';
import { Checkbox, Title, Text, Tooltip, ActionIcon } from 'rizzui';
import PencilIcon from '@components/icons/pencil';
import DeletePopover from '@/app/shared/delete-popover';

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
};
export const truncateText = (text: string, maxLength: number) => {
  if (text?.length > maxLength) {
    return text?.slice(0, maxLength) + "...";
  }
  return <div dangerouslySetInnerHTML={{ __html: text }} />;
};
const CustomContent = ({ detail }: { detail: string }) => {
  return (
    <div className="max-w-40 text-start">
      <div dangerouslySetInnerHTML={{ __html: truncateText(detail, 76) }} />
    </div>
  );
};
export const getColumns = ({
  sortConfig,
  onDeleteItem,
  onHeaderCellClick,
  onChecked,
}: Columns) => [
  {
    title: <></>,
    dataIndex: 'checked',
    key: 'checked',
    width: 30,
    render: (_: any, row: any) => (
      <div className="inline-flex ps-2">
        <Checkbox
          value={row.id}
          className="cursor-pointer"
          {...(onChecked && { onChange: (e) => onChecked(e, e.target.value) })}
        />
      </div>
    ),
  },
  {
    title: <HeaderCell title="Image" />,
    dataIndex: 'image',
    key: 'image',
    width: 100,
    render: (image: any, row: any) => (
      <figure className="relative aspect-square w-12 overflow-hidden rounded-lg bg-gray-100">
        <Image
          alt={row.name}
          src={image || '/placeholder-category.png'}
          fill
          sizes="(max-width: 768px) 100vw"
          className="object-cover"
          unoptimized={image?.startsWith('http://') || image?.startsWith('https://')}
        />
      </figure>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Category Name"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'name'
        }
      />
    ),
    dataIndex: 'name',
    key: 'name',
    width: 200,
    onHeaderCell: () => onHeaderCellClick('name'),
    render: (name: string) => (
      <Title as="h6" className="!text-sm font-medium">
        {name}
      </Title>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Parent Category"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'parent_name'
        }
      />
    ),
    dataIndex: 'parent_name',
    key: 'parent_name',
    width: 180,
    onHeaderCell: () => onHeaderCellClick('parent_name'),
    render: (parentName: string) => (
      <Text className="!text-sm font-medium text-gray-600">
        {parentName || '—'}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Description" />,
    dataIndex: 'description',
    key: 'description',
    width: 250,
    render: (description: string) => (
      <Tooltip
            content={<CustomContent detail={description} />}
            color="primary"
            className="bg-gray-600 text-white"
            arrowClassName="fill-gray-600"
          >
            {/* <span>{truncateText(description, 28)} </span> */}
            <div dangerouslySetInnerHTML={{ __html: truncateText(description, 28) }} />
          </Tooltip>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Slug"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'slug'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('slug'),
    dataIndex: 'slug',
    key: 'slug',
    width: 200,
    render: (slug: string) => <Text>{slug}</Text>,
  },
  {
    title: (
      <HeaderCell
        title="Products"
        align="center"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'products'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('products'),
    dataIndex: 'products',
    key: 'products',
    width: 120,
    render: (products: any) => <div className="text-center">{products}</div>,
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 100,
    render: (_: string, row: any) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        <Tooltip
          size="sm"
          content={'Edit Category'}
          placement="top"
          color="invert"
        >
          <Link href={routes.pharmacy.editCategory(row.id)}>
            <ActionIcon size="sm" variant="outline">
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
          </Link>
        </Tooltip>
        <DeletePopover
          title={`Delete the category`}
          description={`Are you sure you want to delete this #${row.id} category?`}
          onDelete={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
