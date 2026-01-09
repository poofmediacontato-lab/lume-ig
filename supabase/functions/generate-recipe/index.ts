import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY is not configured');
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const { recipeName, recipeType, availableIngredients } = await req.json();

    if (!recipeName) {
      return new Response(
        JSON.stringify({ error: 'Nome da receita é obrigatório' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Generating recipe for:', recipeName);

    const systemPrompt = `Você é um chef e consultor de negócios gastronômicos especializado em criar fichas técnicas profissionais.
Quando receber o nome de uma receita, você deve gerar:
1. Uma descrição comercial atraente (máximo 2 frases)
2. Categoria apropriada (Bolos, Doces, Salgados, Tortas, Confeitaria, Bebidas, Pães, ou Geral)
3. Lista de ingredientes com quantidades realistas em unidades métricas (g, kg, ml, l, un)
4. Tempo de preparo em minutos
5. Validade em dias
6. Rendimento (quantidade que a receita produz)
7. Dicas de apresentação ou venda

Responda APENAS em JSON válido, sem markdown, neste formato exato:
{
  "description": "descrição comercial",
  "category": "categoria",
  "ingredients": [{"name": "ingrediente", "quantity": 200, "unit": "g"}],
  "prepTime": 30,
  "validity": 3,
  "yield": 10,
  "yieldUnit": "Unidades",
  "marketingTip": "dica de venda"
}`;

    const userPrompt = `Crie uma ficha técnica profissional para: "${recipeName}"${recipeType ? ` (tipo: ${recipeType})` : ''}${availableIngredients?.length ? `\n\nIngredientes disponíveis no estoque: ${availableIngredients.join(', ')}` : ''}`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Limite de requisições excedido. Tente novamente em alguns segundos.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Créditos insuficientes. Adicione créditos à sua conta.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.choices?.[0]?.message?.content || '';
    
    console.log('AI response:', generatedText.substring(0, 200));

    // Parse the JSON response
    let recipeData;
    try {
      // Remove any markdown code blocks if present
      const cleanedText = generatedText.replace(/```json\n?|\n?```/g, '').trim();
      recipeData = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      return new Response(
        JSON.stringify({ error: 'Erro ao processar resposta da IA. Tente novamente.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ recipe: recipeData }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-recipe function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
