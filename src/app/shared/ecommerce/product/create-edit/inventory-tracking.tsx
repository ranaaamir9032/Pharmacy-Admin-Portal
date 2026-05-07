import { useFormContext } from 'react-hook-form';
import { Input } from 'rizzui';

export default function InventoryTracing() {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  return (
    <>
      <div className="col-span-full rounded-lg bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-100 dark:text-gray-700">
        <p className="font-medium">Inventory tracking is always enabled.</p>
        <p className="mt-1">Stock quantity is managed in the Inventory module with batches.</p>
      </div>
      <Input
        type="number"
        label="Low Stock Alert"
        placeholder="20"
        {...register('lowStock')}
        error={errors.lowStock?.message as string}
        helperText="Alert when stock falls below this level"
      />
    </>
  );
}
