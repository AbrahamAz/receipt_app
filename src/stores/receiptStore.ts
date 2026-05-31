import { create } from 'zustand';
import { Receipt } from '../types/receipt';
import { supabase } from '../lib/supabase';
import { MOCK_RECEIPTS } from '../lib/mockData';

interface ReceiptState {
  receipts: Receipt[];
  isLoading: boolean;
  add: (receipt: Receipt) => void;
  remove: (id: string) => void;
  update: (id: string, data: Partial<Receipt>) => void;
  setAll: (receipts: Receipt[]) => void;
  fetchReceipts: () => Promise<void>;
}

export const useReceiptStore = create<ReceiptState>((set, get) => ({
  receipts: MOCK_RECEIPTS,
  isLoading: false,

  add: (receipt) => set((s) => ({ receipts: [receipt, ...s.receipts] })),
  remove: (id) => set((s) => ({ receipts: s.receipts.filter((r) => r.id !== id) })),
  update: (id, data) =>
    set((s) => ({
      receipts: s.receipts.map((r) => (r.id === id ? { ...r, ...data } : r)),
    })),
  setAll: (receipts) => set({ receipts }),

  fetchReceipts: async () => {
    set({ isLoading: true });
    try {
      const { data, error } = await supabase
        .from('receipts')
        .select('*')
        .order('purchased_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      if (data && data.length > 0) {
        set({ receipts: data as Receipt[] });
      }
    } catch {
      // Fall back to mock data if Supabase not configured
    } finally {
      set({ isLoading: false });
    }
  },
}));
