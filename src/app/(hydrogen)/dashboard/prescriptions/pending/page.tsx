'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { prescriptionsData } from '@/data/prescriptions-data';
import ExportButton from '@/app/shared/export-button';
import ControlledTable from '@/app/shared/controlled-table';
import { useMemo, useState } from 'react';
import { HeaderCell } from '@/app/shared/table';
import { Text, Title, Badge, Button, Avatar } from 'rizzui';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import toast from 'react-hot-toast';

const pageHeader = {
  title: 'Pending Approval',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Prescriptions',
    },
    {
      name: 'Pending Approval',
    },
  ],
};

function PendingPrescriptionsTable() {
  const [pageSize, setPageSize] = useState(10);
  
  function getColumns() {
    return [
      {
        title: <HeaderCell title="Prescription ID" />,
        dataIndex: 'id',
        key: 'id',
        width: 120,
        render: (id: string) => <Text className="font-medium">{id}</Text>,
      },
      {
        title: <HeaderCell title="Customer" />,
        dataIndex: 'customerName',
        key: 'customerName',
        width: 200,
        render: (name: string, record: any) => (
          <div>
            <Title as="h6" className="!text-sm font-medium">
              {name}
            </Title>
            <Text className="text-xs text-gray-500">{record.customerEmail}</Text>
          </div>
        ),
      },
      {
        title: <HeaderCell title="Medicines" />,
        dataIndex: 'medicines',
        key: 'medicines',
        width: 250,
        render: (medicines: string[]) => (
          <Text className="text-sm">{medicines.join(', ')}</Text>
        ),
      },
      {
        title: <HeaderCell title="Doctor" />,
        dataIndex: 'doctorName',
        key: 'doctorName',
        width: 150,
        render: (name: string) => <Text>{name}</Text>,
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
        width: 200,
        render: (_: any, record: any) => (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              color="success"
              onClick={() => {
                toast.success(`Prescription ${record.id} approved`);
              }}
            >
              Approve
            </Button>
            <Button
              size="sm"
              color="danger"
              variant="outline"
              onClick={() => {
                toast.error(`Prescription ${record.id} rejected`);
              }}
            >
              Reject
            </Button>
          </div>
        ),
      },
    ];
  }

  // Filter and ensure data is an array
  const safePrescriptionsData = Array.isArray(prescriptionsData) ? prescriptionsData : [];
  const pendingPrescriptions = safePrescriptionsData.filter(p => p.status === 'pending');
  const { tableData, currentPage, handlePaginate, searchTerm, handleSearch } = useTable(pendingPrescriptions, pageSize);
  const allColumns = getColumns();
  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(allColumns);

  // Safety checks
  const safeTableData = Array.isArray(tableData) ? tableData : [];
  const safeColumns = Array.isArray(visibleColumns) ? visibleColumns : allColumns;
  const safeAllColumns = Array.isArray(allColumns) ? allColumns : [];

  return (
    <ControlledTable
      variant="modern"
      data={safeTableData}
      columns={safeColumns}
      paginatorOptions={{
        pageSize,
        setPageSize,
        total: pendingPrescriptions.length,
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

export default function PendingPrescriptionsPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={prescriptionsData.filter(p => p.status === 'pending')}
            fileName="pending_prescriptions"
            header="ID,Customer,Medicines,Doctor,Date"
          />
        </div>
      </PageHeader>
      <PendingPrescriptionsTable />
    </>
  );
}
