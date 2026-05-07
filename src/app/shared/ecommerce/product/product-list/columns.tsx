'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HeaderCell } from '@/app/shared/table';
import {
  Badge,
  Text,
  Checkbox,
  Tooltip,
  ActionIcon,
  Select,
} from 'rizzui';
import { routes } from '@/config/routes';
import EyeIcon from '@components/icons/eye';
import PencilIcon from '@components/icons/pencil';
import AvatarCard from '@ui/avatar-card';
import { ProductType } from '@/data/products-data';
import { PiStarFill } from 'react-icons/pi';
import DeletePopover from '@/app/shared/delete-popover';
import toast from 'react-hot-toast';

// Product Status Cell Component
function ProductStatusCell({ status, row }: { status: string; row: any }) {
  const [currentStatus, setCurrentStatus] = useState(status || 'In Stock');
  const [isUpdating, setIsUpdating] = useState(false);
  
  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/products/${row.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productStatus: newStatus,
        }),
      });
      
      if (response.ok) {
        setCurrentStatus(newStatus);
        toast.success('Product status updated successfully');
        // Refresh the page after a short delay
        setTimeout(() => {
          window.location.reload();
        }, 500);
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update status');
      }
    } catch (error: any) {
      console.error('Error updating product status:', error);
      toast.error(error.message || 'Failed to update product status');
    } finally {
      setIsUpdating(false);
    }
  };
  
  return (
    <Select
      value={currentStatus}
      onChange={handleStatusChange}
      options={[
        { value: 'In Stock', label: 'In Stock' },
        { value: 'Out Of Stock', label: 'Out Of Stock' },
        { value: 'PreOrder', label: 'PreOrder' },
        { value: 'New Arrival', label: 'New Arrival' },
      ]}
      disabled={isUpdating}
      className="min-w-[150px]"
    />
  );
}

// get status badge
function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'pending':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
        </div>
      );
    case 'publish':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{status}</Text>
        </div>
      );
  }
}

// get product status badge
function getProductStatusBadge(status: string) {
  const statusValue = status || 'In Stock';
  
  switch (statusValue) {
    case 'In Stock':
      return (
        <Badge color="success" renderAsDot>
          <Text className="ms-2 font-medium text-green-dark">In Stock</Text>
        </Badge>
      );
    case 'Out Of Stock':
      return (
        <Badge color="danger" renderAsDot>
          <Text className="ms-2 font-medium text-red-dark">Out Of Stock</Text>
        </Badge>
      );
    case 'PreOrder':
      return (
        <Badge color="warning" renderAsDot>
          <Text className="ms-2 font-medium text-orange-dark">PreOrder</Text>
        </Badge>
      );
    case 'New Arrival':
      return (
        <Badge color="info" renderAsDot>
          <Text className="ms-2 font-medium text-blue-dark">New Arrival</Text>
        </Badge>
      );
    default:
      return (
        <Badge renderAsDot className="bg-gray-400">
          <Text className="ms-2 font-medium text-gray-600">{statusValue}</Text>
        </Badge>
      );
  }
}

// get rating calculation
function getRating(rating: number[] | undefined | null) {
  // Handle undefined/null/empty rating
  if (!rating || !Array.isArray(rating) || rating.length === 0) {
    return (
      <div className="flex items-center">
        <span className="me-1 shrink-0">0.0</span>
        {[...new Array(5)].map((arr, index) => (
          <PiStarFill className="w-4 fill-gray-300 text-gray-300" key={index} />
        ))}{' '}
        <span className="ms-1 shrink-0">(0)</span>
      </div>
    );
  }

  let totalRating = rating.reduce((partialSum, value) => partialSum + value, 0);
  let review = totalRating / rating.length;

  return (
    <div className="flex items-center">
      <span className="me-1 shrink-0">{review.toFixed(1)}</span>
      {[...new Array(5)].map((arr, index) => {
        return index < Math.round(review) ? (
          <PiStarFill className="w-4 fill-orange text-orange" key={index} />
        ) : (
          <PiStarFill className="w-4 fill-gray-300 text-gray-300" key={index} />
        );
      })}{' '}
      <span className="ms-1 shrink-0">({totalRating})</span>
    </div>
  );
}

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onDeleteItem,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
}: Columns) => [
  {
    title: (
      <div className="ps-3.5">
        <Checkbox
          title={'Select All'}
          onChange={handleSelectAll}
          checked={checkedItems.length === data.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 30,
    render: (_: any, row: any) => (
      <div className="inline-flex ps-3.5">
        <Checkbox
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          {...(onChecked && { onChange: () => onChecked(row.id) })}
        />
      </div>
    ),
  },
  {
    title: <HeaderCell title="Product" />,
    dataIndex: 'product',
    key: 'product',
    width: 300,
    render: (_: string, row: ProductType) => (
      <AvatarCard
        src={row.image}
        name={row.name}
        description={row.category}
        avatarProps={{
          name: row.name,
          size: 'lg',
          className: 'rounded-lg',
        }}
      />
    ),
  },
  {
    title: <HeaderCell title="SKU" />,
    dataIndex: 'sku',
    key: 'sku',
    width: 150,
    render: (sku: string) => <Text className="text-sm">SKU-{sku}</Text>,
  },
  {
    title: (
      <HeaderCell
        title="Status"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'productStatus'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('productStatus'),
    dataIndex: 'productStatus',
    key: 'productStatus',
    width: 200,
    render: (status: string, row: any) => <ProductStatusCell status={status} row={row} />,
  },
  {
    title: (
      <HeaderCell
        title="Price"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'price'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('price'),
    dataIndex: 'price',
    key: 'price',
    width: 150,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">${value}</Text>
    ),
  },
  {
    title: <HeaderCell title="Rating" />,
    dataIndex: 'rating',
    key: 'rating',
    width: 200,
    render: (rating: number[]) => getRating(rating),
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (value: string) => getStatusBadge(value),
  },
  {
    // Need to avoid this issue -> <td> elements in a large <table> do not have table headers.
    title: <HeaderCell title="Actions" className="opacity-0" />,
    dataIndex: 'action',
    key: 'action',
    width: 120,
    render: (_: string, row: ProductType) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        <Tooltip
          size="sm"
          content={'Edit Product'}
          placement="top"
          color="invert"
        >
          <Link href={routes.pharmacy.editMedication(row.id)}>
            <ActionIcon size="sm" variant="outline" aria-label={'Edit Product'}>
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
          </Link>
        </Tooltip>
        <Tooltip
          size="sm"
          content={'View Product'}
          placement="top"
          color="invert"
        >
          <Link href={routes.pharmacy.medicationDetails(row.id)}>
            <ActionIcon size="sm" variant="outline" aria-label={'View Product'}>
              <EyeIcon className="h-4 w-4" />
            </ActionIcon>
          </Link>
        </Tooltip>
        <DeletePopover
          title={`Delete the product`}
          description={`Are you sure you want to delete "${row.name}" product?`}
          onDelete={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
