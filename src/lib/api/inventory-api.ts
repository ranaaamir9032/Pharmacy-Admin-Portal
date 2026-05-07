import axiosInstance from './axios-instance';

export interface InventoryBatch {
  id: string;
  variantId: string;
  batchNumber: string;
  originalQuantity: number;
  remainingQuantity: number;
  purchasePrice: string | null;
  expiryDate: string;
  receivedAt: string;
  status: 'active' | 'damaged' | 'recalled' | 'expired';
  isExpired: boolean;
  createdAt: string;
  variant?: {
    id: string;
    strength: string;
    packSize: string;
    sku: string;
    price: string;
    medicine?: {
      title: string;
      slug: string;
    };
  };
}

export interface CreateInventoryBatchPayload {
  variant_id: string;
  batch_number: string;
  quantity: number;
  purchase_price?: number;
  expiry_date: string;
  received_at?: string;
  status?: 'active' | 'damaged' | 'recalled' | 'expired';
}

export interface UpdateInventoryBatchPayload {
  batch_number?: string;
  original_quantity?: number;
  remaining_quantity?: number;
  purchase_price?: number | null;
  expiry_date?: string;
  received_at?: string;
  status?: 'active' | 'damaged' | 'recalled' | 'expired';
  is_expired?: boolean;
}

export interface InventoryResponse {
  success: boolean;
  count?: number;
  data: InventoryBatch[];
}

export const inventoryAPI = {
  // Get inventory by variant (Public)
  async getInventoryByVariant(variantId: string): Promise<InventoryResponse> {
    const response = await axiosInstance.get(`/api/inventory/variant/${variantId}`);
    return response.data;
  },

  // Get all inventory batches (Admin only)
  async getAllInventory(filters?: {
    variant_id?: string;
    expired?: boolean;
    status?: 'active' | 'damaged' | 'recalled' | 'expired';
  }): Promise<InventoryResponse> {
    const params = new URLSearchParams();
    if (filters?.variant_id) params.append('variant_id', filters.variant_id);
    if (filters?.expired !== undefined) params.append('expired', String(filters.expired));
    if (filters?.status) params.append('status', filters.status);

    const response = await axiosInstance.get(`/api/inventory?${params.toString()}`);
    return response.data;
  },

  // Create inventory batch (Admin only)
  async createInventoryBatch(payload: CreateInventoryBatchPayload): Promise<{ success: boolean; data: InventoryBatch }> {
    const response = await axiosInstance.post('/api/inventory', payload);
    return response.data;
  },

  // Update inventory batch (Admin only)
  async updateInventoryBatch(batchId: string, payload: UpdateInventoryBatchPayload): Promise<{ success: boolean; data: InventoryBatch }> {
    const response = await axiosInstance.put(`/api/inventory/${batchId}`, payload);
    return response.data;
  },
};
