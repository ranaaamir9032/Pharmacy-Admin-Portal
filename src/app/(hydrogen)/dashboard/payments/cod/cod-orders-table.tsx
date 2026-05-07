'use client';

import { paymentsData } from '@/data/payments-data';
import ControlledTable from '@/app/shared/controlled-table';
import { HeaderCell } from '@/app/shared/table';
import { Text, Badge, Button } from 'rizzui';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function CODOrdersTable() {
  const [pageSize, setPageSize] = useState(10);
  const codOrders = paymentsData.filter(p => p.paymentMethod === 'COD');
  const { tableData, currentPage, handlePaginate, searchTerm, handleSearch } = useTable(codOrders, pageSize);
  const { visibleColumns } = useColumn(getColumns());

  function getColumns() {
    return [
      {
        title: <HeaderCell title="Transaction ID" />,
        dataIndex: 'id',
        key: 'id',
        width: 120,
        render: (id: string) => <Text className="font-medium font-mono">{id}</Text>,
      },
      {
        title: <HeaderCell title="Order ID" />,
        dataIndex: 'orderId',
        key: 'orderId',
        width: 120,
        render: (id: string) => <Text className="font-mono">{id}</Text>,
      },
      {
        title: <HeaderCell title="Customer" />,
        dataIndex: 'customerName',
        key: 'customerName',
        width: 150,
        render: (name: string) => <Text>{name}</Text>,
      },
      {
        title: <HeaderCell title="Amount" />,
        dataIndex: 'amount',
        key: 'amount',
        width: 120,
        render: (amount: number) => <Text className="font-semibold">${amount.toFixed(2)}</Text>,
      },
      {
        title: <HeaderCell title="Status" />,
        dataIndex: 'status',
        key: 'status',
        width: 120,
        render: (status: string) => (
          <Badge color={status === 'completed' ? 'success' : 'warning'}>
            {status}
          </Badge>
        ),
      },
      {
        title: <HeaderCell title="Date" />,
        dataIndex: 'date',
        key: 'date',
        width: 120,
        render: (date: string) => <Text>{date}</Text>,
      },
      {
        title: <HeaderCell title="Actions" />,
        dataIndex: 'action',
        key: 'action',
        width: 150,
        render: (_: any, record: any) => (
          <div>
            {record.status === 'pending' && (
              <Button
                size="sm"
                color="success"
                onClick={() => {
                  toast.success(`COD payment marked as paid for ${record.orderId}`);
                }}
              >
                Mark as Paid
              </Button>
            )}
          </div>
        ),
      },
    ];
  }

  return (
    <ControlledTable
      variant="modern"
      data={tableData}
      columns={visibleColumns}
      paginatorOptions={{
        pageSize,
        setPageSize,
        total: codOrders.length,
        current: currentPage,
        onChange: (page: number) => handlePaginate(page),
      }}
      filterOptions={{
        searchTerm,
        onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => handleSearch(event.target.value),
        hasSearched: !!searchTerm,
      }}
    />
  );
}
