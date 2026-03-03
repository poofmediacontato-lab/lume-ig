import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, whatsapp, message } = await req.json();

    if (!name || !email || !message) {
      return new Response(
        JSON.stringify({ error: 'Campos obrigatórios: name, email, message' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Save to database
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error: dbError } = await supabase.from('contacts').insert({
      name,
      email,
      whatsapp: whatsapp || null,
      message,
    });

    if (dbError) {
      console.error('DB error:', dbError);
      return new Response(
        JSON.stringify({ error: 'Erro ao salvar contato' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send notification email via Resend
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

    if (RESEND_API_KEY) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: 'Lume <onboarding@resend.dev>',
            to: ['poofmediacontato@gmail.com'],
            subject: `Novo contato de ${name} - Lume`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #ffffff;">
                <div style="background: linear-gradient(135deg, #F97316, #EA580C); padding: 20px; border-radius: 12px 12px 0 0;">
                  <h2 style="color: #ffffff; margin: 0;">🔥 Novo Contato - Lume</h2>
                </div>
                <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #374151; width: 120px;">Nome:</td>
                      <td style="padding: 8px 0; color: #1f2937;">${name}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #374151;">Email:</td>
                      <td style="padding: 8px 0; color: #1f2937;"><a href="mailto:${email}" style="color: #F97316;">${email}</a></td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #374151;">WhatsApp:</td>
                      <td style="padding: 8px 0; color: #1f2937;">${whatsapp || 'Não informado'}</td>
                    </tr>
                  </table>
                  <hr style="border: 1px solid #e5e7eb; margin: 16px 0;" />
                  <p style="font-weight: bold; color: #374151; margin-bottom: 8px;">Mensagem:</p>
                  <div style="background: #f9fafb; padding: 16px; border-radius: 8px; color: #1f2937; line-height: 1.6;">
                    ${message}
                  </div>
                </div>
              </div>
            `,
          }),
        });

        if (!emailRes.ok) {
          const errText = await emailRes.text();
          console.error('Resend error:', errText);
        } else {
          console.log('Email sent successfully via Resend');
        }
      } catch (emailErr) {
        console.error('Email error:', emailErr);
      }
    } else {
      console.warn('RESEND_API_KEY not configured');
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Error:', err);
    return new Response(
      JSON.stringify({ error: 'Erro interno' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
