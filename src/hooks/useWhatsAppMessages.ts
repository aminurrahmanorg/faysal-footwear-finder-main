import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface WhatsAppMessage {
  id: string;
  wa_message_id: string | null;
  customer_phone: string;
  customer_name: string | null;
  direction: 'inbound' | 'outbound';
  body: string | null;
  media_url: string | null;
  media_type: string | null;
  status: string | null;
  error: string | null;
  template_name: string | null;
  linked_order_id: string | null;
  created_at: string;
}

export const useWhatsAppMessages = () => {
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ['whatsapp-messages'],
    queryFn: async (): Promise<WhatsAppMessage[]> => {
      const { data, error } = await supabase
        .from('whatsapp_messages' as any)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(2000);
      if (error) throw error;
      return (data || []) as any;
    },
    staleTime: 5_000,
  });

  useEffect(() => {
    const channel = supabase
      .channel('whatsapp_messages_live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'whatsapp_messages' }, () => {
        qc.invalidateQueries({ queryKey: ['whatsapp-messages'] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [qc]);

  return query;
};

export const sendWhatsApp = async (input: {
  to: string;
  message?: string;
  template_name?: string;
  template_params?: string[];
  order_id?: string;
  customer_name?: string;
  mode?: 'text' | 'template' | 'test';
}) => {
  const { data, error } = await supabase.functions.invoke('whatsapp-send', { body: input });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as { success: boolean; wa_message_id?: string };
};
