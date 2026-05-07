'use client';

import dynamic from 'next/dynamic';
import { useColumn } from '@hooks/use-column';
import ControlledTable from '@/app/shared/controlled-table/index';
import { useCallback, useMemo, useState, useEffect } from 'react';
import { useTable } from '@hooks/use-table';
import { getColumns } from '@/app/shared/ecommerce/category/category-list/columns';
import { categoriesAPI } from '@/lib/api/categories-api';
import toast from 'react-hot-toast';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';

const TableFooter = dynamic(
  () => import('@/app/shared/ecommerce/category/category-list/table-footer'),
  { ssr: false }
);

function transformCategoryRow(cat: any) {
  let imageUrl =
    cat.thumbnailUrl ||
    cat.thumbnail_url ||
    cat.images ||
    cat.image ||
    '/placeholder-category.png';

  if (
    imageUrl &&
    (imageUrl.startsWith('http://localhost:') || imageUrl.startsWith('https://localhost:'))
  ) {
    const urlObj = new URL(imageUrl);
    imageUrl = urlObj.pathname;
  } else if (imageUrl && !imageUrl.startsWith('/') && !imageUrl.startsWith('http')) {
    imageUrl = `/${imageUrl}`;
  }

  const parentName = cat.parent_name || cat.parent?.name || null;

  return {
    id: cat.id || cat._id || String(cat.id),
    name: cat.name || 'Unnamed Category',
    slug: cat.slug || '',
    description: cat.description || '',
    image: imageUrl,
    products: cat.products_count || cat.productCount || 0,
    parent_id: cat.parent_id || cat.parentId || null,
    parent_name: parentName,
    display_type: cat.displayType || cat.display_type || cat.type || 'grid',
  };
}

export default function CategoryTable() {
  const [pageSize, setPageSize] = useState(10);
  const [apiPage, setApiPage] = useState(1);
  const [listTotal, setListTotal] = useState(0);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const loadCategories = useCallback(async () => {
    setIsLoadingCategories(true);
    try {
      const { items: childCategories, meta } = await categoriesAPI.getChildCategories({
        page: apiPage,
        limit: pageSize,
      });
      const transformed = (childCategories || []).map(transformCategoryRow);
      setCategories(transformed);
      setListTotal(meta?.total ?? transformed.length);

      if (searchParams.get('refresh')) {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('refresh');
        const newUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname;
        router.replace(newUrl);
      }
    } catch (error: any) {
      console.error('[CategoryTable] Error fetching categories:', error);
      toast.error(error.response?.data?.error || error.message || 'Failed to fetch categories');
      setCategories([]);
      setListTotal(0);
    } finally {
      setIsLoadingCategories(false);
    }
  }, [apiPage, pageSize, searchParams, pathname, router]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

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
  } = useTable(categories, pageSize, undefined, serverPagination);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(
    async (id: string) => {
      try {
        await categoriesAPI.deleteCategory(id);
        toast.success('Category deleted successfully');
        setCategories((prev) => prev.filter((cat) => cat.id !== id));
        handleDelete(id);
        await loadCategories();
      } catch (error: any) {
        console.error('[CategoryTable] Error deleting category:', error);
        toast.error(
          error.response?.data?.error || error.message || 'Failed to delete category'
        );
      }
    },
    [handleDelete, loadCategories]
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
  const onChecked = (event: React.ChangeEvent<HTMLInputElement>, id: string) => {
    if (event.target.checked) {
      setCheckedItems((prevItems) => [...prevItems, id]);
    } else {
      setCheckedItems((prevItems) => prevItems.filter((item) => item !== id));
    }
  };

  const columns = useMemo(
    () =>
      getColumns({ sortConfig, onHeaderCellClick, onDeleteItem, onChecked }),
    [onHeaderCellClick, sortConfig.key, sortConfig.direction, onDeleteItem, onChecked]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(columns);

  return (
    <ControlledTable
      variant="modern"
      isLoading={isLoading || isLoadingCategories}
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
      }}
      tableFooter={
        <TableFooter
          checkedItems={checkedItems}
          handleDelete={(ids: string[]) => {
            handleDelete(ids);
            setCheckedItems([]);
          }}
        />
      }
      className="rounded-md border border-muted text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
    />
  );
}
