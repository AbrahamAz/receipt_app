export interface Store {
  id: string;
  owner_id?: string;
  name: string;
  short_name?: string;
  category?: string;
  logo_url?: string;
  address?: string;
  vat_number?: string;
  website?: string;
  pos_system?: string;
  nfc_hub_id?: string;
  subscription: string;
  stripe_sub_id?: string;
  receipt_template?: Record<string, unknown>;
  is_active: boolean;
  created_at?: string;
}
