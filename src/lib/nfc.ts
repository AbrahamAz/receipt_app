import { supabase } from './supabase';
import { Receipt } from '../types/receipt';

export async function claimReceipt(token: string): Promise<Receipt> {
  const { data, error } = await supabase.functions.invoke('claim-receipt', {
    body: { token },
  });
  if (error) throw error;
  return data as Receipt;
}
