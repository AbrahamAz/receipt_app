import { supabase } from './supabase';
import { Receipt } from '../types/receipt';

export async function processOCR(imageUrl: string): Promise<Partial<Receipt>> {
  const { data, error } = await supabase.functions.invoke('process-ocr', {
    body: { imageUrl },
  });
  if (error) throw error;
  return data as Partial<Receipt>;
}
