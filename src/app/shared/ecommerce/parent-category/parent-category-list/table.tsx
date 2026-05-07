'use client';

import dynamic from 'next/dynamic';
import { useColumn } from '@hooks/use-column';
import ControlledTable from '@/app/shared/controlled-table/index';
import { useCallback, useMemo, useState, useEffect } from 'react';
import { useTable } from '@hooks/use-table';
import { getParentCategoryColumns } from '@/app/shared/ecommerce/parent-category/parent-category-list/columns';
import {
  parentCategoriesAPI,
  type ParentCategoryRow,
} from '@/lib/api/parent-categories-api';
import toast from 'react-hot-toast';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';

const TableFooter = dynamic(
  () =>
    import('@/app/shared/ecommerce/parent-category/parent-category-list/table-footer'),
  { ssr: false }
);

function transformRow(row: ParentCategoryRow) {
  const children = row.children;
  const childCount = Array.isArray(children) ? children.length : 0;
  return {
    id: row.id,
    name: row.name || '—',
    slug: row.slug || '',
    childCount,
  };
}

export default function ParentCategoryTable() {
  const [pageSize, setPageSize] = useState(10);
  const [apiPage, setApiPage] = useState(1);
  const [listTotal, setListTotal] = useState(0);
  const [rows, setRows] = useState<ReturnType<typeof transformRow>[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { items, meta } = await parentCategoriesAPI.list({
        page: apiPage,
        limit: pageSize,
        includeChildren: true,
      });
      const transformed = (items || []).map(transformRow);
      setRows(transformed);
      setListTotal(meta?.total ?? transformed.length);

      if (searchParams.get('refresh')) {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('refresh');
        const next = params.toString() ? `${pathname}?${params.toString()}` : pathname;
        router.replace(next);
      }
    } catch (error: any) {
      console.error('[ParentCategoryTable]', error);
      toast.error(
        error.response?.data?.error || error.message || 'Failed to load parent categories'
      );
      setRows([]);
      setListTotal(0);
    } finally {
      setLoading(false);
    }
  }, [apiPage, pageSize, searchParams, pathname, router]);

  useEffect(() => {
    load();
  }, [load]);

  const serverPagination =
    listTotal >= 0
      ? {
          total: listTotal,
          page: apiPage,
          onPageChange: setApiPage,
        }
      : undefined;

  const {
    isLoading,
    isFiltered,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    searchTerm,
    handleSearch,
    sortConfig,
    handleSort,
    handleDelete,
  } = useTable(rows, pageSize, undefined, serverPagination);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => handleSort(value),
  });

  const onDeleteItem = useCallback(
    async (id: string) => {
      try {
        await parentCategoriesAPI.delete(id);
        toast.success('Parent category deleted');
        handleDelete(id);
        await load();
      } catch (error: any) {
        toast.error(
          error.response?.data?.error || error.message || 'Failed to delete'
        );
      }
    },
    [handleDelete, load]
  );

  const handlePageSizeChange = useCallback(
    (value: number | React.SetStateAction<number>) => {
      const next = typeof value === 'function' ? value(pageSize) : value;
      setPageSize(next);
      setApiPage(1);
    },
    [pageSize]
  );

  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const onChecked = (
    event: React.ChangeEvent<HTMLInputElement>,
    id: string
  ) => {
    if (event.target.checked) {
      setCheckedItems((prev) => [...prev, id]);
    } else {
      setCheckedItems((prev) => prev.filter((item) => item !== id));
    }
  };

  const columns = useMemo(
    () =>
      getParentCategoryColumns({
        sortConfig,
        onHeaderCellClick,
        onDeleteItem,
        onChecked,
      }),
    [sortConfig.key, sortConfig.direction, onDeleteItem]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(columns);

  return (
    <ControlledTable
      variant="modern"
      isLoading={isLoading || loading}
      showLoadingText={true}
      data={tableData}
      // @ts-ignore
      columns={visibleColumns}
      paginatorOptions={{
        pageSize,
        setPageSize: handlePageSizeChange,
        total: totalItems,
        current: currentPage,
        onChange: (page: number) => handlePaginate(page),
      }}
      filterOptions={{
        searchTerm,
        onSearchClear: () => handleSearch(''),
        onSearchChange: (event) => handleSearch(event.target.value),
        hasSearched: isFiltered,
        columns,
        checkedColumns,
        setCheckedColumns,
      }}
      tableFooter={
        <TableFooter
          checkedItems={checkedItems}
          handleDelete={(ids) => {
            ids.forEach((i) => void onDeleteItem(i));
            setCheckedItems([]);
          }}
        />
      }
      className="rounded-md border border-muted text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
    />
  );
}
