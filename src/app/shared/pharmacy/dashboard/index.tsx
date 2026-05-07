'use client';

import { Button } from 'rizzui';
import { PiPlusBold } from 'react-icons/pi';
import Link from 'next/link';
import { routes } from '@/config/routes';
import PharmacyStatCards from './pharmacy-stat-cards';
import PharmacyTodo from './pharmacy-todo';
import WelcomeBanner from '@components/banners/welcome';
import HandWaveIcon from '@components/icons/hand-wave';
import WidgetCard from '@components/cards/widget-card';
import { paymentsData } from '@/data/payments-data';
import { orderData } from '@/data/order-data';
import { inventoryData } from '@/data/inventory-data';
import { useMemo } from 'react';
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

export default function PharmacyDashboard() {
  // Sales trend data (last 7 days)
  const salesTrendData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const baseRevenue = paymentsData
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0) / 7;
    
    return days.map((day, index) => ({
      day,
      revenue: Math.round(baseRevenue * (0.8 + Math.random() * 0.4)),
      orders: Math.round((orderData.length / 7) * (0.8 + Math.random() * 0.4)),
    }));
  }, []);

  // Order status distribution
  const orderStatusData = useMemo(() => {
    const statusCounts: Record<string, number> = {};
    orderData.forEach(order => {
      const status = order.status || 'Unknown';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });
    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  }, []);

  // Low stock items
  const lowStockData = useMemo(() => {
    return inventoryData
      .filter(item => item.availableStock < 20)
      .map(item => ({
        name: item.medicineName.length > 15 ? item.medicineName.substring(0, 15) + '...' : item.medicineName,
        stock: item.availableStock,
      }))
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 8);
  }, []);

  const COLORS = ['#3872FA', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-6 3xl:gap-8">
        <WelcomeBanner
          title={
            <>
              Pharmacy Admin Dashboard <br />
              <HandWaveIcon className="inline-flex h-8 w-8" />
            </>
          }
          description={
            "Here's what's happening in your pharmacy today. Monitor orders, prescriptions, inventory, and more."
          }
          className="border border-muted bg-gray-0 pb-8 lg:pb-9 dark:bg-gray-100/30"
          contentClassName="max-w-full"
        >
          <div className="flex gap-3">
            <Link href={routes.pharmacy?.products?.addMedicine || '/pharmacy/products/create'} className="inline-flex">
              <Button as="span" className="h-[38px] shadow md:h-10">
                <PiPlusBold className="me-1 h-4 w-4" /> Add Medicine
              </Button>
            </Link>
            <Link href={routes.pharmacy?.inventory?.addStock || '/pharmacy/inventory/add-stock'} className="inline-flex">
              <Button as="span" variant="outline" className="h-[38px] shadow md:h-10">
                <PiPlusBold className="me-1 h-4 w-4" /> Add Stock
              </Button>
            </Link>
          </div>
        </WelcomeBanner>

        <PharmacyStatCards />

        <div className="grid grid-cols-1 @4xl:grid-cols-2 gap-6 3xl:gap-8">
          <WidgetCard title="Sales Trend (Last 7 Days)" className="h-full">
            <SimpleBar>
              <div className="h-80 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesTrendData}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.435} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={<CustomYAxisTick prefix="$" />}
                    />
                    <Tooltip content={<CustomTooltip prefix="$" />} />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#3872FA"
                      strokeWidth={3}
                      dot={{ fill: '#3872FA', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </SimpleBar>
          </WidgetCard>

          <WidgetCard title="Order Status Distribution" className="h-full">
            <SimpleBar>
              <div className="h-80 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={orderStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {orderStatusData.map((entry, index) => (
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

          <WidgetCard title="Low Stock Items" className="h-full @4xl:col-span-2">
            <SimpleBar>
              <div className="h-80 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={lowStockData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.435} />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={<CustomYAxisTick />} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      width={150}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="stock" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </SimpleBar>
          </WidgetCard>
        </div>
      </div>
    </div>
  );
}
