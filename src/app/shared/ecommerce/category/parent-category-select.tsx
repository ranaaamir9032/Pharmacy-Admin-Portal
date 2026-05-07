'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Select, Input, Popover, Button, type SelectOption } from 'rizzui';
import cn from '@utils/class-names';
import toast from 'react-hot-toast';
import { categoriesAPI, type ParentCategory } from '@/lib/api/categories-api';

interface ParentCategorySelectProps {
  options?: SelectOption[]; // Made optional since we'll fetch from backend
  value?: string;
  onChange: (value: string) => void;
  label?: string;
  error?: string;
  onOptionsChange?: (options: SelectOption[]) => void;
  onCategoriesChange?: (categories: ParentCategory[]) => void; // New prop to pass full category objects
}

const ADD_NEW_OPTION = '__ADD_NEW__';

export default function ParentCategorySelect({
  options: initialOptions = [],
  value,
  onChange,
  label = 'Parent Category',
  error,
  onOptionsChange,
  onCategoriesChange,
}: ParentCategorySelectProps) {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [localOptions, setLocalOptions] = useState<SelectOption[]>(initialOptions);
  const [parentCategories, setParentCategories] = useState<ParentCategory[]>([]);
  const hasFetchedRef = useRef(false); // Track if we've already fetched to prevent duplicate calls

  // Fetch parent categories from backend on mount using axios
  useEffect(() => {
    // Prevent duplicate calls (especially in React Strict Mode)
    if (hasFetchedRef.current) {
      console.log('[ParentCategorySelect] Already fetched parent categories, skipping...');
      return;
    }

    const fetchParentCategories = async () => {
      hasFetchedRef.current = true; // Mark as fetched immediately to prevent concurrent calls
      setIsLoading(true);
      try {
        console.log('[ParentCategorySelect] Fetching parent categories...');
        // Using axios-based categories API service
        const { items: categories } = await categoriesAPI.getParentCategories({
          limit: 500,
        });

        console.log('[ParentCategorySelect] Received categories:', categories);

        if (!Array.isArray(categories)) {
          console.error('[ParentCategorySelect] Categories is not an array:', categories);
          toast.error('Invalid response format from server');
          return;
        }

        if (categories.length === 0) {
          console.log('[ParentCategorySelect] No parent categories found');
          // Don't show error if there are simply no categories
          setLocalOptions([]);
          onOptionsChange?.([]);
          return;
        }
        
        // Store full category objects for later use
        setParentCategories(categories);
        
        const categoryOptions: SelectOption[] = categories.map((cat) => ({
          value: String(cat.id),
          label: cat.name || 'Unnamed Category',
        }));
        
        console.log('[ParentCategorySelect] Mapped category options:', categoryOptions);
        setLocalOptions(categoryOptions);
        onOptionsChange?.(categoryOptions);
        onCategoriesChange?.(categories);
      } catch (error: any) {
        console.error('[ParentCategorySelect] Error fetching parent categories:', {
          message: error.message,
          status: error.status,
          data: error.data,
          response: error.response,
        });
        
        // Show user-friendly error message
        const errorMessage = error.data?.error || error.message || 'Failed to fetch parent categories';
        toast.error(errorMessage);
        
        // Set empty options on error
        setLocalOptions([]);
        onOptionsChange?.([]);
        // Reset the ref on error so we can retry if needed
        hasFetchedRef.current = false;
      } finally {
        setIsLoading(false);
      }
    };

    fetchParentCategories();
  }, []); // Only run on mount

  // Update local options when initialOptions prop changes
  useEffect(() => {
    if (initialOptions.length > 0) {
      setLocalOptions(initialOptions);
    }
  }, [initialOptions]);

  // Add "Add New +" option to the list
  const optionsWithAddNew: SelectOption[] = [
    ...localOptions,
    {
      value: ADD_NEW_OPTION,
      label: 'Add New +',
    },
  ];

  const handleSelectChange = useCallback((selectedValue: string) => {
    console.log('[ParentCategorySelect] onChange called with:', selectedValue);
    
    // Since getOptionValue returns option.label, selectedValue will be the label string
    // Check if it's "Add New +"
    if (selectedValue === 'Add New +') {
      console.log('[ParentCategorySelect] Add New + detected, showing input');
      // Show input field immediately
      setIsAddingNew(true);
      // Don't call onChange to prevent the Select from updating its value
      return;
    }
    
    // Find the option by label to get the actual value
    const selectedOption = localOptions.find(opt => opt.label === selectedValue);
    if (selectedOption) {
      onChange(selectedOption.value as string);
    } else {
      onChange(selectedValue);
    }
  }, [onChange, localOptions]);

  const handleInputKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newCategoryName.trim()) {
      e.preventDefault();
      await createNewCategory();
    } else if (e.key === 'Escape') {
      setIsAddingNew(false);
      setNewCategoryName('');
    }
  };

  const createNewCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error('Please enter a category name');
      return;
    }

    setIsCreating(true);
    try {
      console.log('[ParentCategorySelect] Creating new parent category:', newCategoryName.trim());
      
      // Using axios-based categories API service
      const category = await categoriesAPI.createParentCategory({
        name: newCategoryName.trim(),
      });
      
      console.log('[ParentCategorySelect] Created category:', category);
      
      if (!category || !category.name) {
        console.error('[ParentCategorySelect] Invalid category response:', category);
        throw new Error('Invalid response from server');
      }
      
      // Create new option
      const newOption: SelectOption = {
        value: String(category.id),
        label: category.name,
      };
      
      if (!newOption.value || !newOption.label) {
        console.error('[ParentCategorySelect] Invalid option created:', newOption);
        throw new Error('Failed to create category option');
      }

      // Add to options
      const updatedOptions = [...localOptions, newOption];
      setLocalOptions(updatedOptions);
      onOptionsChange?.(updatedOptions);

      // Select the newly created category
      onChange(newOption.value as string);

      // Reset state
      setIsAddingNew(false);
      setNewCategoryName('');
      toast.success('Parent category created successfully!');
      
      // Refetch parent categories to ensure we have the latest list
      // This helps if the backend returns additional fields or if there are other updates
      try {
        const { items: refreshedCategories } = await categoriesAPI.getParentCategories({
          limit: 500,
        });
        if (Array.isArray(refreshedCategories) && refreshedCategories.length > 0) {
          const refreshedOptions: SelectOption[] = refreshedCategories.map((cat) => ({
            value: String(cat.id),
            label: cat.name || 'Unnamed Category',
          }));
          setLocalOptions(refreshedOptions);
          onOptionsChange?.(refreshedOptions);
          
          // Ensure the newly created category is still selected
          const createdCategory = refreshedOptions.find(
            opt => opt.value === newOption.value || opt.label === newOption.label
          );
          if (createdCategory) {
            onChange(createdCategory.value as string);
          }
        }
      } catch (refreshError) {
        console.warn('[ParentCategorySelect] Failed to refresh categories list:', refreshError);
        // Don't show error to user, we already have the new category in the list
      }
    } catch (error: any) {
      console.error('[ParentCategorySelect] Error creating parent category:', error);
      toast.error(error.message || 'Failed to create parent category');
    } finally {
      setIsCreating(false);
    }
  };

  useEffect(() => {
    if (isAddingNew && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isAddingNew]);

  // Custom display for "Add New +" option
  const getOptionDisplayValue = (option: SelectOption) => {
    if (option.value === ADD_NEW_OPTION) {
      return (
        <span className="text-primary font-medium">{option.label}</span>
      );
    }
    return option.label;
  };

  if (isAddingNew) {
    return (
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-600">
          {label}
        </label>
        <Input
          ref={inputRef}
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="Enter category name and press Enter"
          disabled={isCreating}
          className={cn(error && 'border-red-500')}
          suffix={
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={createNewCategory}
                disabled={isCreating || !newCategoryName.trim()}
                className="text-xs text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCreating ? 'Creating...' : 'Enter'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setNewCategoryName('');
                }}
                disabled={isCreating}
                className="text-xs text-gray-500 hover:text-gray-700 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          }
        />
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
      </div>
    );
  }


  // Filter out ADD_NEW_OPTION from the value to prevent it from being set
  const selectValue = value === ADD_NEW_OPTION ? undefined : value;

  return (
    <div className="relative w-full">
      <Select
        dropdownClassName="!z-0"
        options={optionsWithAddNew}
        value={selectValue}
        onChange={handleSelectChange}
        label={label}
        error={error}
        // disabled={isLoading}
        getOptionValue={(option) => option.label}
        getOptionDisplayValue={getOptionDisplayValue}
        // Filter out "Add New +" from the display value
        displayValue={(val) => {
          if (val === ADD_NEW_OPTION || !val) return '';
          const option = localOptions.find((opt) => opt.value === val);
          return option?.label || '';
        }}
      />
      {/* {isLoading && (
        <p className="mt-1 text-xs text-gray-500">Loading categories...</p>
      )} */}
    </div>
  );
}
