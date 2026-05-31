export interface LineItem {
  name: string;
  qty?: number;
  unit?: string;
  price?: number;
  total: number;
  note?: string;
  divider?: boolean;
}

export type DeliveryMethod = 'nfc' | 'qr' | 'scan' | 'email' | 'manual';
export type CategoryKey = 'grocery' | 'dining' | 'transport' | 'health' | 'entertainment' | 'shopping' | 'utilities' | 'other';

export interface Receipt {
  id: string;
  user_id?: string;
  store_id?: string;
  receipt_number?: string;
  merchant_name: string;
  merchant_short?: string;
  merchant_logo?: string;
  address?: string;
  vat_number?: string;
  cashier_info?: string;
  subtotal?: number;
  discount?: number;
  tax?: number;
  total: number;
  currency: string;
  line_items?: LineItem[];
  category: CategoryKey;
  custom_label?: string;
  payment_method?: string;
  auth_code?: string;
  txn_id?: string;
  purchased_at: string;
  delivery_method?: DeliveryMethod;
  image_url?: string;
  raw_ocr_text?: string;
  is_business?: boolean;
  tax_category?: string;
  warranty_at?: string;
  metadata?: Record<string, unknown>;
  created_at?: string;
}

export interface Split {
  id: string;
  receipt_id: string;
  initiated_by: string;
  created_at: string;
}

export interface SplitParticipant {
  id: string;
  split_id: string;
  user_id: string;
  amount: number;
  percentage?: number;
  settled: boolean;
  settled_at?: string;
}
