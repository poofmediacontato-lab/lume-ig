# Lume — experiência centrada no Diagnóstico de Lucro

## Objetivo
Reposicionar o Lume como consultoria de clareza de lucro para negócios de alimentação em Angola. A aplicação deixa de abrir com uma lista de funcionalidades e passa a conduzir o visitante da dúvida financeira ao diagnóstico, à demonstração e à configuração do seu negócio.

## Landing
- Substituir o vídeo por uma demonstração visual e interactiva do cálculo do playbook.
- Abrir com “Sabe quanto realmente sobra em cada prato?” e o CTA principal “Marcar diagnóstico gratuito”.
- Ligar todos os CTAs comerciais ao WhatsApp `+244 957 523 104`, com mensagem de diagnóstico pré-preenchida.
- Mostrar imediatamente o exemplo documentado: venda de 15.000 Kz, ingredientes de 5.500 Kz, custo directo de 300 Kz, custos operacionais de 2.200 Kz, custo total de 8.000 Kz e margem estimada de 7.000 Kz.
- Organizar a narrativa em: problema → cálculo → diagnóstico de 20 minutos → Lume a manter o controlo actualizado → contacto.
- Trocar cartões genéricos por resultados concretos: custo por receita, margem real, desperdício e stock.
- Remover preços, testemunhos fictícios e números não comprovados (`+500`, `40%`, `4.9`, `10k+`).
- Manter “Entrar” como acesso secundário para clientes existentes.

## Linguagem e identidade
- Uniformizar o texto para português de Angola: “negócio”, “stock”, “facturação”, “registar”, “contacto” e tratamento por “si”.
- Tornar AOA/Kz a referência inicial, removendo R$ da experiência de entrada.
- Substituir Sora nos títulos por uma sans humanista, mantendo Inter para dados, preços e corpo.
- Reduzir a escala dos títulos e aumentar o espaço entre blocos, preservando a paleta clara Lume em âmbar e azul-marinho.

## Entrada na aplicação
- Criar um onboarding guiado para novos utilizadores:
  1. nome e dados básicos do negócio;
  2. moeda AOA predefinida e meta de lucro;
  3. encaminhamento para criar a primeira ficha técnica.
- Guardar a conclusão do onboarding junto à configuração já sincronizada entre dispositivos.
- Não bloquear utilizadores existentes nem reabrir o onboarding para contas já configuradas.

## Dashboard
- Priorizar no primeiro ecrã: lucro real, margem média, custo das receitas e desperdício registado.
- Remover indicadores decorativos ou tendências sem cálculo real, incluindo o `+12%` fixo.
- Para contas sem dados, mostrar passos claros para configurar o negócio, criar a primeira receita e registar uma venda.
- Manter todos os números ligados aos dados reais de fichas, vendas e desperdícios.

## Confiança e conversão
- Preservar o formulário de contacto como alternativa, mas dar prioridade ao WhatsApp.
- Usar apenas afirmações sustentadas pelo playbook e pelos cálculos visíveis.
- Actualizar título, descrição e partilha social para o posicionamento “clareza de lucro para negócios de alimentação em Angola”.

## Verificação e preparação para produção
- Validar Landing, calculadora, CTAs de WhatsApp, onboarding e dashboard em computador e telemóvel.
- Confirmar que utilizadores existentes continuam a entrar normalmente e que novos dados persistem após recarregar.
- Rever erros visíveis, acessibilidade básica, textos, moeda e metadados.
- Deixar a versão pronta para publicação, sem publicar automaticamente.

## Detalhes técnicos
- Reutilizar a configuração e sincronização existentes, adicionando apenas o estado de conclusão do onboarding.
- Criar componentes pequenos para a calculadora e onboarding, evitando concentrar toda a lógica numa página.
- Manter o funcionamento offline/PWA existente e não alterar faturação, Nota de Crédito ou impressão.
