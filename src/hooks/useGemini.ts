import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useGemini = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const askGemini = async (prompt: string, context?: string): Promise<string | null> => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('gemini-chat', {
        body: { prompt, context },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      return data?.response || null;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao conectar com a IA';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { askGemini, loading, error };
};
