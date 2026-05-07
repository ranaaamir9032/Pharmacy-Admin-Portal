'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { inventoryData } from '@/data/inventory-data';
import ExportButton from '@/app/shared/export-button';
import ControlledTable from '@/app/shared/controlled-table';
import { HeaderCell } from '@/app/shared/table';
import { Text, Title, Badge } from 'rizzui';
import WidgetCard from '@components/cards/widget-card';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { CustomTooltip } from '@components/charts/custom-tooltip';
import { CustomYAxisTick } from '@components/charts/custom-yaxis-tick';
import SimpleBar from '@ui/simplebar';

const pageHeader = {
  title: 'Expiry Report',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Reports',
    },
    {
      name: 'Expiry Report',
    },
  ],
};

function ExpiryReportTable() {
  const [pageSize, setPageSize] = useState(10);
  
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
        title: <HeaderCell title="Expiry Date" />,
        dataIndex: 'expiryDate',
        key: 'expiryDate',
        width: 120,
        render: (date: string) => <Text>{date}</Text>,
      },
      {
        title: <HeaderCell title="Days to Expiry" />,
        dataIndex: 'daysToExpiry',
        key: 'daysToExpiry',
        width: 140,
        render: (days: number) => (
          <Badge color={days <= 7 ? 'danger' : days <= 30 ? 'warning' : 'info'}>
            {days} days
          </Badge>
        ),
      },
      {
        title: <HeaderCell title="Available Stock" />,
        dataIndex: 'availableStock',
        key: 'availableStock',
        width: 140,
        render: (stock: number) => <Text>{stock} units</Text>,
      },
    ];
  }

  const expiringItems = inventoryData.filter(item => item.daysToExpiry >= 0 && item.daysToExpiry <= 90);
  const { tableData, currentPage, handlePaginate, searchTerm, handleSearch } = useTable(expiringItems, pageSize);
  const { visibleColumns } = useColumn(getColumns());

  return (
    <ControlledTable
      variant="modern"
      data={tableData}
      columns={visibleColumns}
      paginatorOptions={{
        pageSize,
        setPageSize,
        total: expiringItems.length,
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

export default function ExpiryReportPage() {
  // Expiry timeline data
  const expiryTimelineData = useMemo(() => {
    const categories = [
      { name: 'Expired', days: -999 },
      { name: '0-7 days', days: 7 },
      { name: '8-30 days', days: 30 },
      { name: '31-60 days', days: 60 },
      { name: '61-90 days', days: 90 },
      { name: '90+ days', days: 999 },
    ];

    return categories.map(category => {
      let count = 0;
      if (category.name === 'Expired') {
        count = inventoryData.filter(item => item.daysToExpiry < 0).length;
      } else if (category.name === '0-7 days') {
        count = inventoryData.filter(item => item.daysToExpiry >= 0 && item.daysToExpiry <= 7).length;
      } else if (category.name === '8-30 days') {
        count = inventoryData.filter(item => item.daysToExpiry > 7 && item.daysToExpiry <= 30).length;
      } else if (category.name === '31-60 days') {
        count = inventoryData.filter(item => item.daysToExpiry > 30 && item.daysToExpiry <= 60).length;
      } else if (category.name === '61-90 days') {
        count = inventoryData.filter(item => item.daysToExpiry > 60 && item.daysToExpiry <= 90).length;
      } else {
        count = inventoryData.filter(item => item.daysToExpiry > 90).length;
      }
      return { name: category.name, count, value: count };
    });
  }, []);

  // Expiry by medicine
  const expiryByMedicine = useMemo(() => {
    return inventoryData
      .filter(item => item.daysToExpiry <= 90)
      .map(item => ({
        name: item.medicineName.length > 15 ? item.medicineName.substring(0, 15) + '...' : item.medicineName,
        days: item.daysToExpiry,
        stock: item.availableStock,
      }))
      .sort((a, b) => a.days - b.days)
      .slice(0, 10);
  }, []);

  const COLORS = ['#ef4444', '#f59e0b', '#eab308', '#10b981', '#3b82f6', '#8b5cf6'];

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={inventoryData.filter(item => item.daysToExpiry >= 0 && item.daysToExpiry <= 90)}
            fileName="expiry_report"
            header="ID,Medicine Name,Batch,Expiry Date,Days to Expiry,Stock"
          />
        </div>
      </PageHeader>

      <div className="mt-6 grid grid-cols-1 @4xl:grid-cols-2 gap-6">
        <WidgetCard title="Expiry Timeline Distribution" className="h-full">
          <SimpleBar>
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expiryTimelineData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expiryTimelineData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>

        <WidgetCard title="Expiry Count by Category" className="h-full">
          <SimpleBar>
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expiryTimelineData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.435} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} angle={-45} textAnchor="end" height={100} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={<CustomYAxisTick />}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>

        <WidgetCard title="Days to Expiry by Medicine" className="h-full @4xl:col-span-2">
          <SimpleBar>
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expiryByMedicine}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.435} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} angle={-45} textAnchor="end" height={100} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={<CustomYAxisTick />}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="days" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>
      </div>

      <div className="mt-6">
        <ExpiryReportTable />
      </div>
    </>
  );
}
