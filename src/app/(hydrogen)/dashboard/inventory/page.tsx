'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import ExportButton from '@/app/shared/export-button';
import ControlledTable from '@/app/shared/controlled-table';
import { HeaderCell } from '@/app/shared/table';
import { Text, Title, Badge, Progressbar, Loader } from 'rizzui';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { useState, useEffect, useMemo } from 'react';
import { inventoryAPI, type InventoryBatch } from '@/lib/api/inventory-api';

const pageHeader = {
  title: 'Stock Overview',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Inventory',
    },
    {
      name: 'Stock Overview',
    },
  ],
};

interface StockOverviewTableProps {
  inventoryBatches: InventoryBatch[];
  isLoading: boolean;
  error: string | null;
}

function StockOverviewTable({ inventoryBatches, isLoading, error }: StockOverviewTableProps) {
  const [pageSize, setPageSize] = useState(10);

  // Transform inventory batches to table format
  const tableData = useMemo(() => {
    return inventoryBatches.map((batch: InventoryBatch) => {
      // Calculate days to expiry
      const expiryDate = new Date(batch.expiryDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      expiryDate.setHours(0, 0, 0, 0);
      const daysToExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      // Format expiry date
      const formattedExpiryDate = expiryDate.toISOString().split('T')[0];

      // Determine status based on stock and expiry (priority order matters)
      let status = 'active';
      
      // Priority 1: Check if expired first
      if (batch.isExpired || daysToExpiry < 0) {
        status = 'expired';
      }
      // Priority 2: Check batch status (damaged/recalled) - these override stock levels
      else if (batch.status === 'damaged') {
        status = 'damaged';
      } else if (batch.status === 'recalled') {
        status = 'recalled';
      }
      // Priority 3: Check if out of stock
      else if (batch.remainingQuantity === 0) {
        status = 'out_of_stock';
      }
      // Priority 4: Check if expiring soon (within 30 days)
      else if (daysToExpiry <= 30 && daysToExpiry > 0) {
        status = 'expiring_soon';
      }
      // Priority 5: Check if low stock (<= 20 units)
      else if (batch.remainingQuantity <= 20 && batch.remainingQuantity > 0) {
        status = 'low_stock';
      }
      // Default: active
      else {
        status = 'active';
      }

      // Build medicine name from variant data
      const variant = batch.variant;
      const medicineName = variant?.medicine?.title || 'Unknown Medicine';
      const strength = variant?.strength || '';
      const packSize = variant?.packSize || '';
      const fullMedicineName = `${medicineName}${strength ? ` ${strength}` : ''}${packSize ? ` ${packSize}` : ''}`;

      return {
        id: batch.id,
        medicineName: fullMedicineName,
        batchNumber: batch.batchNumber,
        quantity: batch.originalQuantity,
        availableStock: batch.remainingQuantity,
        expiryDate: formattedExpiryDate,
        daysToExpiry: daysToExpiry,
        status: status,
        purchasePrice: batch.purchasePrice,
        receivedAt: batch.receivedAt,
      };
    });
  }, [inventoryBatches]);
  
  function getColumns() {
    return [
      {
        title: <HeaderCell title="Medicine Name" />,
        dataIndex: 'medicineName',
        key: 'medicineName',
        width: 200,
        render: (name: string) => (
          <Title as="h6" className="!text-sm font-medium">
            {name}
          </Title>
        ),
      },
      {
        title: <HeaderCell title="Batch Number" />,
        dataIndex: 'batchNumber',
        key: 'batchNumber',
        width: 150,
        render: (batch: string) => <Text className="font-mono text-xs">{batch}</Text>,
      },
      {
        title: <HeaderCell title="Total Stock" />,
        dataIndex: 'quantity',
        key: 'quantity',
        width: 120,
        render: (qty: number) => <Text>{qty}</Text>,
      },
      {
        title: <HeaderCell title="Available Stock" />,
        dataIndex: 'availableStock',
        key: 'availableStock',
        width: 140,
        render: (stock: number, record: any) => {
          const percentage = (stock / record.quantity) * 100;
          return (
            <div>
              <Text className="mb-1 block">{stock}</Text>
              <Progressbar value={percentage} color={stock < 20 ? 'warning' : 'success'} className="h-1.5 w-20" />
            </div>
          );
        },
      },
      {
        title: <HeaderCell title="Expiry Date" />,
        dataIndex: 'expiryDate',
        key: 'expiryDate',
        width: 120,
        render: (date: string, record: any) => (
          <div>
            <Text>{date}</Text>
            {record.daysToExpiry < 30 && record.daysToExpiry > 0 && (
              <Badge color="warning" className="mt-1">
                Expiring Soon
              </Badge>
            )}
            {record.daysToExpiry < 0 && (
              <Badge color="danger" className="mt-1">
                Expired
              </Badge>
            )}
          </div>
        ),
      },
      {
        title: <HeaderCell title="Status" />,
        dataIndex: 'status',
        key: 'status',
        width: 120,
        render: (status: string) => {
          const colorMap: Record<string, 'success' | 'warning' | 'danger'> = {
            active: 'success',
            low_stock: 'warning',
            expiring_soon: 'warning',
            expired: 'danger',
            out_of_stock: 'danger',
            damaged: 'danger',
            recalled: 'danger',
          };
          const statusLabels: Record<string, string> = {
            active: 'active',
            low_stock: 'low stock',
            expiring_soon: 'expiring soon',
            expired: 'expired',
            out_of_stock: 'out of stock',
            damaged: 'damaged',
            recalled: 'recalled',
          };
          return <Badge color={colorMap[status] || 'success'}>{statusLabels[status] || status.replace('_', ' ')}</Badge>;
        },
      },
    ];
  }

  // Use table hook with transformed data
  const { tableData: filteredTableData, currentPage, handlePaginate, searchTerm, handleSearch, isLoading: isTableLoading } = useTable(tableData, pageSize);
  const allColumns = getColumns();
  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(allColumns);

  // Safety checks
  const safeTableData = Array.isArray(filteredTableData) ? filteredTableData : [];
  const safeColumns = Array.isArray(visibleColumns) ? visibleColumns : allColumns;
  const safeAllColumns = Array.isArray(allColumns) ? allColumns : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader variant="spinner" size="xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-800">
        {error}
      </div>
    );
  }

  return (
    <ControlledTable
      variant="modern"
      isLoading={isTableLoading}
      showLoadingText={true}
      data={safeTableData}
      columns={safeColumns}
      paginatorOptions={{
        pageSize,
        setPageSize,
        total: tableData.length,
        current: currentPage,
        onChange: (page: number) => handlePaginate(page),
      }}
      filterOptions={{
        searchTerm,
        onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => handleSearch(event.target.value),
        onSearchClear: () => handleSearch(''),
        hasSearched: !!searchTerm,
        columns: safeAllColumns,
        checkedColumns: checkedColumns || [],
        setCheckedColumns: setCheckedColumns || (() => {}),
      }}
    />
  );
}

export default function StockOverviewPage() {
  const [inventoryBatches, setInventoryBatches] = useState<InventoryBatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch inventory batches from API
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await inventoryAPI.getAllInventory();
        
        // Handle response structure: { success: true, count: number, data: [...] }
        const batches = response.data || [];
        setInventoryBatches(batches);
      } catch (err: any) {
        console.error('Error fetching inventory:', err);
        setError(err.response?.data?.error || err.message || 'Failed to fetch inventory');
        setInventoryBatches([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInventory();
  }, []);

  // Transform inventory batches to table format for export
  const exportData = useMemo(() => {
    return inventoryBatches.map((batch: InventoryBatch) => {
      const variant = batch.variant;
      const medicineName = variant?.medicine?.title || 'Unknown Medicine';
      const strength = variant?.strength || '';
      const packSize = variant?.packSize || '';
      const fullMedicineName = `${medicineName}${strength ? ` ${strength}` : ''}${packSize ? ` ${packSize}` : ''}`;
      
      const expiryDate = new Date(batch.expiryDate);
      const formattedExpiryDate = expiryDate.toISOString().split('T')[0];
      
      let status = 'active';
      if (batch.isExpired) {
        status = 'expired';
      } else if (batch.remainingQuantity <= 20 && batch.remainingQuantity > 0) {
        status = 'low stock';
      } else if (batch.remainingQuantity === 0) {
        status = 'out of stock';
      } else if (batch.status === 'damaged') {
        status = 'damaged';
      } else if (batch.status === 'recalled') {
        status = 'recalled';
      }

      return {
        id: batch.id,
        'Medicine Name': fullMedicineName,
        Batch: batch.batchNumber,
        'Total Stock': batch.originalQuantity,
        'Available Stock': batch.remainingQuantity,
        'Expiry Date': formattedExpiryDate,
        Status: status,
      };
    });
  }, [inventoryBatches]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={exportData}
            fileName="stock_overview"
            header="ID,Medicine Name,Batch,Total Stock,Available Stock,Expiry Date,Status"
          />
        </div>
      </PageHeader>
      <StockOverviewTable 
        inventoryBatches={inventoryBatches}
        isLoading={isLoading}
        error={error}
      />
    </>
  );
}
