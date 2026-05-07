'use client';

import { useCallback, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { Button } from 'rizzui';
import ControlledTable from '@/app/shared/controlled-table/index';
import { getColumns } from '@/app/shared/ecommerce/product/product-list/columns';
import axiosInstance from '@/lib/api/axios-instance';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const FilterElement = dynamic(
  () => import('@/app/shared/ecommerce/product/product-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState = {
  price: ['', ''],
  createdAt: [null, null],
  status: '',
};

export type ProductsTableServerPagination = {
  total: number;
  page: number;
  onPageChange: (page: number) => void;
  limit: number;
  onLimitChange: (limit: number) => void;
};

export default function ProductsTable({
  data = [],
  serverPagination,
  isLoading: externalLoading,
  onMutation,
}: {
  data: any[];
  serverPagination?: ProductsTableServerPagination;
  isLoading?: boolean;
  onMutation?: () => void;
}) {
  const [clientPageSize, setClientPageSize] = useState(10);
  const pageSize = serverPagination ? serverPagination.limit : clientPageSize;
  const router = useRouter();

  const setPageSizeCombined = useCallback(
    (value: number | React.SetStateAction<number> | unknown) => {
      let next: number;
      if (typeof value === 'function') {
        next = (value as (n: number) => number)(pageSize);
      } else if (value && typeof value === 'object' && 'value' in (value as object)) {
        next = Number((value as { value: number }).value);
      } else {
        next = Number(value);
      }
      if (!Number.isFinite(next) || next < 1) return;
      if (serverPagination) {
        serverPagination.onLimitChange(next);
      } else {
        setClientPageSize(next);
      }
    },
    [pageSize, serverPagination]
  );

  const serverPagOptions = serverPagination
    ? {
        total: serverPagination.total,
        page: serverPagination.page,
        onPageChange: serverPagination.onPageChange,
      }
    : undefined;

  const {
    isLoading,
    isFiltered,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    filters,
    updateFilter,
    searchTerm,
    handleSearch,
    sortConfig,
    handleSort,
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(data, pageSize, filterState, serverPagOptions);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(
    async (id: string) => {
      try {
        await axiosInstance.delete(`/api/medicines/${id}`);
        toast.success('Product deleted successfully');
        handleDelete(id);
        onMutation?.();
        router.refresh();
      } catch (error: any) {
        console.error('Error deleting product:', error);
        toast.error(error.response?.data?.error || error.message || 'Failed to delete product');
      }
    },
    [handleDelete, onMutation, router]
  );

  const columns = useMemo(
    () =>
      getColumns({
        data,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem,
        onChecked: handleRowSelect,
        handleSelectAll,
      }),
    [
      data,
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
      handleRowSelect,
      handleSelectAll,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(columns);

  return (
    <ControlledTable
      variant="modern"
      isLoading={Boolean(externalLoading) || isLoading}
      showLoadingText={true}
      data={tableData}
      // @ts-ignore
      columns={visibleColumns}
      paginatorOptions={{
        pageSize,
        setPageSize: setPageSizeCombined,
        total: totalItems,
        current: currentPage,
        onChange: (page: number) => handlePaginate(page),
      }}
      filterOptions={{
        searchTerm,
        onSearchClear: () => {
          handleSearch('');
        },
        onSearchChange: (event) => {
          handleSearch(event.target.value);
        },
        hasSearched: isFiltered,
        columns,
        checkedColumns,
        setCheckedColumns,
        enableDrawerFilter: true,
      }}
      filterElement={
        <FilterElement
          filters={filters}
          isFiltered={isFiltered}
          updateFilter={updateFilter}
          handleReset={handleReset}
        />
      }
      tableFooter={
        <TableFooter
          checkedItems={selectedRowKeys}
          handleDelete={(ids: string[]) => {
            setSelectedRowKeys([]);
            handleDelete(ids);
          }}
        >
          <Button size="sm" className="dark:bg-gray-300 dark:text-gray-800">
            Download {selectedRowKeys.length}{' '}
            {selectedRowKeys.length > 1 ? 'Products' : 'Product'}
          </Button>
        </TableFooter>
      }
      className="rounded-md border border-muted text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
    />
  );
}
