'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { Input, Button } from 'rizzui';
import { useState } from 'react';
import toast from 'react-hot-toast';

const pageHeader = {
  title: 'Tax Settings',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Settings',
    },
    {
      name: 'Tax Settings',
    },
  ],
};

export default function TaxSettingsPage() {
  const [taxRate, setTaxRate] = useState('8.5');
  const [taxIncluded, setTaxIncluded] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Tax settings updated successfully');
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <div className="mt-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Tax Percentage (%)"
            type="number"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            placeholder="8.5"
            helperText="Enter the tax percentage to be applied to all orders"
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="taxIncluded"
              checked={taxIncluded}
              onChange={(e) => setTaxIncluded(e.target.checked)}
              className="h-4 w-4"
            />
            <label htmlFor="taxIncluded" className="text-sm">
              Tax included in product prices
            </label>
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline">
              Cancel
            </Button>
            <Button type="submit" color="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
