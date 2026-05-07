'use client';

import { Input, Button, Select, Loader } from 'rizzui';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { DatePicker } from '@ui/datepicker';
import { inventoryAPI, type CreateInventoryBatchPayload } from '@/lib/api/inventory-api';
import axiosInstance from '@/lib/api/axios-instance';
import { extractPaginatedList } from '@/lib/utils/paginated-list-response';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import type { SelectOption } from 'rizzui';

interface MedicineVariant {
  id: string;
  medicineTitle: string;
  strength: string;
  packSize: string;
  sku: string;
}

export default function AddStockForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingVariants, setIsLoadingVariants] = useState(true);
  const [variantOptions, setVariantOptions] = useState<SelectOption[]>([]);
  const [formData, setFormData] = useState({
    variant_id: '',
    batch_number: '',
    quantity: '',
    purchase_price: '',
    expiry_date: null as Date | null,
    received_at: null as Date | null,
    status: 'active' as 'active' | 'damaged' | 'recalled' | 'expired',
  });

  // Fetch medicine variants
  useEffect(() => {
    const fetchVariants = async () => {
      try {
        setIsLoadingVariants(true);
        const response = await axiosInstance.get('/api/medicines?page=1&limit=100');
        const { items: medicinesData } = extractPaginatedList(response.data);

        const variants: MedicineVariant[] = [];
        (medicinesData as any[]).forEach((medicine: any) => {
          const variantsArray = medicine.productVariants || medicine.variants || [];
          if (variantsArray.length > 0) {
            variantsArray.forEach((variant: any) => {
              if (variant.id) {
                variants.push({
                  id: variant.id,
                  medicineTitle: medicine.title || medicine.name || 'Unknown',
                  strength: variant.strength || '',
                  packSize: variant.packSize || variant.pack_size || '',
                  sku: variant.sku || '',
                });
              }
            });
          } else if (medicine.id) {
            variants.push({
              id: medicine.id,
              medicineTitle: medicine.title || medicine.name || 'Unknown',
              strength: medicine.strength || '',
              packSize: medicine.pack_size || medicine.packSize || '',
              sku: medicine.sku || '',
            });
          }
        });

        // Build select options
        const options: SelectOption[] = variants.map((variant) => ({
          value: variant.id,
          label: `${variant.medicineTitle} - ${variant.strength} ${variant.packSize} (${variant.sku})`,
        }));

        setVariantOptions(options);
      } catch (err: any) {
        console.error('Error fetching variants:', err);
        toast.error('Failed to load medicines');
        setVariantOptions([]);
      } finally {
        setIsLoadingVariants(false);
      }
    };

    fetchVariants();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.variant_id) {
      toast.error('Please select a medicine');
      return;
    }
    if (!formData.batch_number) {
      toast.error('Batch number is required');
      return;
    }
    if (!formData.quantity || Number(formData.quantity) <= 0) {
      toast.error('Valid quantity is required');
      return;
    }
    if (!formData.expiry_date) {
      toast.error('Expiry date is required');
      return;
    }

    try {
      setIsLoading(true);

      // Format dates to YYYY-MM-DD
      const formatDate = (date: Date | null): string | undefined => {
        if (!date) return undefined;
        return date.toISOString().split('T')[0];
      };

      // Ensure variant_id is a string (not an object)
      const variantId = typeof formData.variant_id === 'object' && formData.variant_id !== null && 'value' in formData.variant_id
        ? (formData.variant_id as any).value
        : String(formData.variant_id);

      const payload: CreateInventoryBatchPayload = {
        variant_id: variantId,
        batch_number: formData.batch_number,
        quantity: Number(formData.quantity),
        purchase_price: formData.purchase_price ? Number(formData.purchase_price) : undefined,
        expiry_date: formatDate(formData.expiry_date) || '',
        received_at: formData.received_at ? new Date(formData.received_at).toISOString() : undefined,
        status: formData.status,
      };

      console.log('[AddStockForm] Submitting payload:', payload);

      const result = await inventoryAPI.createInventoryBatch(payload);

      if (result.success) {
        toast.success('Stock batch added successfully!');
        // Reset form
        setFormData({
          variant_id: '',
          batch_number: '',
          quantity: '',
          purchase_price: '',
          expiry_date: null,
          received_at: null,
          status: 'active',
        });
        // Optionally redirect to inventory list
        // router.push(routes.pharmacy.inventory.stockOverview);
      } else {
        throw new Error('Failed to create batch');
      }
    } catch (error: any) {
      console.error('Error creating inventory batch:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to add stock';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-6 max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <Select
          label="Medicine"
          placeholder={isLoadingVariants ? 'Loading medicines...' : 'Select medicine'}
          value={formData.variant_id}
          onChange={(value) => {
            // Extract value if it's an object, otherwise use the value directly
            const variantId = typeof value === 'object' && value !== null && 'value' in value 
              ? (value as any).value 
              : (value as string);
            setFormData({ ...formData, variant_id: variantId });
          }}
          options={variantOptions}
          disabled={isLoadingVariants}
          required
          error={!formData.variant_id ? 'Please select a medicine' : undefined}
        />

        <Input
          label="Batch Number"
          value={formData.batch_number}
          onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
          placeholder="BATCH-2024-001"
          required
          helperText="Unique batch identifier"
        />

        <Input
          label="Quantity"
          type="number"
          min="1"
          step="1"
          value={formData.quantity}
          onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
          placeholder="100"
          required
          helperText="Initial quantity (sets both original and remaining quantity)"
        />

        <Input
          label="Purchase Price"
          type="number"
          step="0.01"
          min="0"
          value={formData.purchase_price}
          onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })}
          placeholder="45.50"
          helperText="Cost price per unit (optional)"
        />

        <div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
          <DatePicker
            inputProps={{ 
              label: 'Expiry Date',
              required: true,
            }}
            placeholderText="Select expiry date"
            dateFormat="yyyy-MM-dd"
            selected={formData.expiry_date}
            onChange={(date: Date | null) => setFormData({ ...formData, expiry_date: date })}
            minDate={new Date()}
            required
          />

          <DatePicker
            inputProps={{ 
              label: 'Received At',
            }}
            placeholderText="Select received date (optional)"
            selected={formData.received_at}
            onChange={(date: Date | null) => setFormData({ ...formData, received_at: date })}
            maxDate={new Date()}
            showTimeSelect
            timeFormat="HH:mm"
            dateFormat="yyyy-MM-dd HH:mm"
          />
        </div>

        <Select
          label="Status"
          value={formData.status}
          onChange={(value) => {
            // Extract value if it's an object, otherwise use the value directly
            const statusValue = typeof value === 'object' && value !== null && 'value' in value 
              ? (value as any).value 
              : (value as string);
            setFormData({ ...formData, status: statusValue as typeof formData.status });
          }}
          options={[
            { label: 'Active', value: 'active' },
            { label: 'Damaged', value: 'damaged' },
            { label: 'Recalled', value: 'recalled' },
            { label: 'Expired', value: 'expired' },
          ]}
          helperText="Default: Active"
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => router.back()}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            color="primary"
            isLoading={isLoading}
            disabled={isLoading}
          >
            {isLoading ? 'Adding...' : 'Add Stock'}
          </Button>
        </div>
      </form>
    </div>
  );
}
