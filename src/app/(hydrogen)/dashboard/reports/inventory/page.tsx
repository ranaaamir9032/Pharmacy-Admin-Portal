'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { inventoryData } from '@/data/inventory-data';
import MetricCard from '@components/cards/metric-card';
import WidgetCard from '@components/cards/widget-card';
import { PiPackageDuotone, PiWarningDuotone, PiXCircleDuotone } from 'react-icons/pi';
import {
  BarChart,
  Bar,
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
import { useMemo } from 'react';

const pageHeader = {
  title: 'Inventory Report',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Reports',
    },
    {
      name: 'Inventory Report',
    },
  ],
};

export default function InventoryReportPage() {
  const totalStockValue = inventoryData.reduce((sum, item) => sum + (item.availableStock * item.sellingPrice), 0);
  const expiredStockValue = inventoryData
    .filter(item => item.daysToExpiry < 0)
    .reduce((sum, item) => sum + (item.availableStock * item.purchasePrice), 0);
  const lowStockCount = inventoryData.filter(item => item.availableStock < 20).length;

  // Stock value by medicine
  const stockValueData = useMemo(() => {
    return inventoryData
      .map(item => ({
        name: item.medicineName.length > 15 ? item.medicineName.substring(0, 15) + '...' : item.medicineName,
        value: item.availableStock * item.sellingPrice,
        stock: item.availableStock,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, []);

  // Stock status distribution
  const stockStatusData = useMemo(() => {
    const statusCounts: Record<string, number> = {
      'Active': 0,
      'Low Stock': 0,
      'Expiring Soon': 0,
      'Expired': 0,
    };
    
    inventoryData.forEach(item => {
      if (item.daysToExpiry < 0) {
        statusCounts['Expired']++;
      } else if (item.daysToExpiry <= 30) {
        statusCounts['Expiring Soon']++;
      } else if (item.availableStock < 20) {
        statusCounts['Low Stock']++;
      } else {
        statusCounts['Active']++;
      }
    });

    return Object.entries(statusCounts)
      .filter(([_, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, []);

  const COLORS = ['#3872FA', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-3 mt-6">
        <MetricCard
          title="Current Stock Value"
          metric={`$${totalStockValue.toFixed(2)}`}
          icon={<PiPackageDuotone className="h-6 w-6" />}
          iconClassName="text-[#3872FA]"
        />
        <MetricCard
          title="Expired Stock Value"
          metric={`$${expiredStockValue.toFixed(2)}`}
          icon={<PiXCircleDuotone className="h-6 w-6" />}
          iconClassName="text-[#ef4444]"
        />
        <MetricCard
          title="Low Stock Items"
          metric={lowStockCount.toString()}
          icon={<PiWarningDuotone className="h-6 w-6" />}
          iconClassName="text-[#f59e0b]"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 @4xl:grid-cols-2 gap-6">
        <WidgetCard title="Stock Value by Medicine" className="h-full">
          <SimpleBar>
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockValueData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.435} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={<CustomYAxisTick prefix="$" />} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={120}
                  />
                  <Tooltip content={<CustomTooltip prefix="$" />} />
                  <Bar dataKey="value" fill="#3872FA" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>

        <WidgetCard title="Stock Status Distribution" className="h-full">
          <SimpleBar>
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stockStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {stockStatusData.map((entry, index) => (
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

        <WidgetCard title="Available Stock Levels" className="h-full @4xl:col-span-2">
          <SimpleBar>
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockValueData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.435} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} angle={-45} textAnchor="end" height={100} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={<CustomYAxisTick />}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="stock" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>
      </div>
    </>
  );
}
