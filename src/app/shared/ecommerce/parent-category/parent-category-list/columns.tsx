'use client';

import Link from 'next/link';
import { routes } from '@/config/routes';
import { HeaderCell } from '@/app/shared/table';
import { Checkbox, Title, Text, Tooltip, ActionIcon } from 'rizzui';
import PencilIcon from '@components/icons/pencil';
import DeletePopover from '@/app/shared/delete-popover';

type Columns = {
  sortConfig?: { key: string; direction: string };
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
};

export const getParentCategoryColumns = ({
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
    render: (_: unknown, row: { id: string }) => (
      <div className="inline-flex ps-2">
        <Checkbox
          value={row.id}
          className="cursor-pointer"
          {...(onChecked && {
            onChange: (e) => onChecked(e, e.target.value),
          })}
        />
      </div>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Name"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'name'
        }
      />
    ),
    dataIndex: 'name',
    key: 'name',
    width: 220,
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
        title="Slug"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'slug'
        }
      />
    ),
    dataIndex: 'slug',
    key: 'slug',
    width: 200,
    onHeaderCell: () => onHeaderCellClick('slug'),
    render: (slug: string) => <Text className="!text-sm">{slug}</Text>,
  },
  {
    title: <HeaderCell title="Child categories" align="center" />,
    dataIndex: 'childCount',
    key: 'childCount',
    width: 140,
    render: (n: number) => (
      <div className="text-center text-sm tabular-nums">{n}</div>
    ),
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 100,
    render: (_: unknown, row: { id: string; name: string }) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        <Tooltip
          size="sm"
          content="Edit parent category"
          placement="top"
          color="invert"
        >
          <Link href={routes.pharmacy.products.editParentCategory(row.id)}>
            <ActionIcon size="sm" variant="outline">
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
          </Link>
        </Tooltip>
        <DeletePopover
          title="Delete parent category"
          description={`Delete “${row.name}”? Child categories may need to be reassigned first.`}
          onDelete={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
