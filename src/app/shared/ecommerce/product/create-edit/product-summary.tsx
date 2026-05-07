'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Input, Switch, Textarea, Button } from 'rizzui';
import cn from '@utils/class-names';
import FormGroup from '@/app/shared/form-group';
import { useState, useEffect } from 'react';
import { categoriesAPI, type Category } from '@/lib/api/categories-api';
import type { SelectOption } from 'rizzui';
import dynamic from 'next/dynamic';
import SelectLoader from '@components/loader/select-loader';
import QuillLoader from '@components/loader/quill-loader';
import { PiXBold } from 'react-icons/pi';
const Select = dynamic(() => import('rizzui').then((mod) => mod.Select), {
  ssr: false,
  loading: () => <SelectLoader />,
});
const QuillEditor = dynamic(() => import('@ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

export default function ProductSummary({ className }: { className?: string }) {
  const {
    register,
    control,
    formState: { errors },
    watch,
    setValue,
  } = useFormContext();

  const [categoryOptions, setCategoryOptions] = useState<SelectOption[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  
  // Local state for input fields
  const [usedToRelieveInput, setUsedToRelieveInput] = useState('');
  const [tagInput, setTagInput] = useState('');

  // Fetch only child categories (subcategories)
  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoadingCategories(true);
      try {
        console.log('[ProductSummary] Fetching child categories only...');
        const { items: categories } = await categoriesAPI.getCategories({
          includeChildren: true,
          limit: 100,
        });

        console.log('[ProductSummary] Received categories:', categories);

        if (!Array.isArray(categories)) {
          console.error('[ProductSummary] Categories is not an array:', categories);
          setCategoryOptions([]);
          return;
        }

        const childCategories = categories.filter((cat) => cat.parentId && cat.parentId !== null);
        
        console.log('[ProductSummary] Filtered child categories:', childCategories);

        // Build options from child categories only
        const options: SelectOption[] = childCategories.map((cat) => ({
          value: cat.id || cat.slug || '',
          label: cat.name || 'Unnamed Category',
        }));

        console.log('[ProductSummary] Mapped category options:', options);
        setCategoryOptions(options);
      } catch (error: any) {
        console.error('[ProductSummary] Error fetching categories:', error);
        setCategoryOptions([]);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <FormGroup
      title="Summary"
      description="Edit your product description and necessary information from here"
      className={cn(className)}
    >
      <Input
        label="Title"
        placeholder="e.g., Paracetamol"
        {...register('title')}
        error={errors.title?.message as string}
        // helperText="Product name (parent medicine)"
      />

      <Controller
        name="categories"
        control={control}
        render={({ field: { onChange, value } }) => {
          // Find the selected option to display its label
          const selectedOption = value 
            ? categoryOptions.find((opt) => opt.value === value || opt.value === String(value))
            : null;
          
          return (
            <Select
              options={categoryOptions}
              value={value || ''}
              onChange={onChange}
              label="Category"
              error={errors?.categories?.message as string}
              getOptionValue={(option) => option.value}
              displayValue={(selectedValue) => {
                if (!selectedValue) return '';
                const option = categoryOptions.find((opt) => opt.value === selectedValue || opt.value === String(selectedValue));
                return (option?.label || selectedValue) as string;
              }}
              dropdownClassName="h-auto"
              placeholder={isLoadingCategories ? 'Loading categories...' : selectedOption ? selectedOption.label : 'Select category'}
              disabled={isLoadingCategories}
            />
          );
        }}
      />

      <Input
        label="Brand"
        placeholder="Brand name"
        {...register('brand')}
        error={errors.brand?.message as string}
      />

      <Input
        label="Manufacturer Part Number"
        placeholder="145782"
        {...register('manufacturerNumber')}
        error={errors.manufacturerNumber?.message as string}
      />

      <Input
        label="Product UPC/EAN"
        placeholder="145782"
        {...register('upcEan')}
        error={errors.upcEan?.message as string}
      />

      <Controller
        name="requiresPrescription"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Switch
            label="Requires Prescription"
            className="col-span-full"
            value={value}
            checked={value}
            onChange={onChange}
          />
        )}
      />

      <Controller
        control={control}
        name="description"
        render={({ field: { onChange, value } }) => (
          <QuillEditor
            value={value}
            onChange={onChange}
            label="Description"
            className="col-span-full [&_.ql-editor]:min-h-[100px]"
            labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
          />
        )}
      />

      {/* Used to Relieve Section */}
      <Controller
        name="usedToRelieve"
        control={control}
        render={({ field: { value, onChange } }) => {
          const items = Array.isArray(value) ? value : [];
          return (
            <div className="col-span-full space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-600">
                Used to Relieve
              </label>
              <div className="flex items-center gap-2">
                <Input
                  value={usedToRelieveInput}
                  onChange={(e) => setUsedToRelieveInput(e.target.value)}
                  placeholder="e.g., Mild to moderate pain"
                  className="flex-1"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (usedToRelieveInput.trim()) {
                        onChange([...items, usedToRelieveInput.trim()]);
                        setUsedToRelieveInput('');
                      }
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => {
                    if (usedToRelieveInput.trim()) {
                      onChange([...items, usedToRelieveInput.trim()]);
                      setUsedToRelieveInput('');
                    }
                  }}
                  className="shrink-0"
                >
                  Add
                </Button>
              </div>
              {items.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {items.map((item: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center rounded-full border border-gray-300 bg-gray-50 py-1 pe-2 ps-3 text-sm font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() => {
                          const updated = items.filter((_: string, i: number) => i !== index);
                          onChange(updated);
                        }}
                        className="ml-2 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
                      >
                        <PiXBold className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        }}
      />

      {/* Expected Effect Section */}
      <Controller
        control={control}
        name="expectedEffect"
        render={({ field: { onChange, value } }) => (
          <Textarea
            label="Expected Effect"
            placeholder="e.g., Pain relief begins within 30-60 minutes"
            value={value || ''}
            onChange={onChange}
            className="col-span-full"
            rows={3}
            error={errors.expectedEffect?.message as string}
          />
        )}
      />

      {/* Tags Section */}
      <Controller
        name="tags"
        control={control}
        render={({ field: { value, onChange } }) => {
          const items = Array.isArray(value) ? value : [];
          return (
            <div className="col-span-full space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-600">
                Tags
              </label>
              <div className="flex items-center gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="e.g., Vitamin-C, Infection Management"
                  className="flex-1"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (tagInput.trim()) {
                        onChange([...items, tagInput.trim()]);
                        setTagInput('');
                      }
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => {
                    if (tagInput.trim()) {
                      onChange([...items, tagInput.trim()]);
                      setTagInput('');
                    }
                  }}
                  className="shrink-0"
                >
                  Add
                </Button>
              </div>
              {items.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {items.map((tag: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center rounded-full border border-gray-300 bg-gray-50 py-1 pe-2 ps-3 text-sm font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => {
                          const updated = items.filter((_: string, i: number) => i !== index);
                          onChange(updated);
                        }}
                        className="ml-2 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
                      >
                        <PiXBold className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        }}
      />
    </FormGroup>
  );
}
