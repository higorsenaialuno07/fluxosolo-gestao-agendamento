# FluxoSolo SaaS — Gestão Empresarial, Agendamento Real & PDV

Aplicação front-end completa desenvolvida em **React 18 + Vite + Tailwind CSS + Recharts + Lucide Icons**, com banco de dados local reativo em `localStorage` (sem necessidade de backend externo ou Supabase).

## Como rodar o projeto

```bash
npm install
npm run dev
```

## Funcionalidades incluídas
1. **Autenticação Split-Screen Enterprise** (Login, Cadastro com seleção de nicho, Recuperação de Senha, Login Social e Acesso Rápido Demo).
2. **Multinichos Dinâmicos** (Barbearia & Salão, Manicure & Estética, Loja de Varejo, Clínicas & Personal) — adapta serviços, produtos e categorias automaticamente.
3. **Agendamento Real + Link Público (`/agendar/:slug`)** — visão do cliente para escolher serviço, profissional, data e horários realmente livres, sincronizando direto com a agenda do painel.
4. **Agenda Inteligente (Dia, Semana, Lista)** — bloqueio automático de horários ocupados, lembrete via WhatsApp e botão **Concluir e Enviar ao PDV** com 1 clique.
5. **Frente de Caixa (PDV)** — venda mista de serviços + produtos, descontos (R$ ou %), múltiplas formas de pagamento na mesma venda, baixa automática de estoque, pontuação no cartão fidelidade e comprovante digital.
6. **Dashboard Executivo** — KPIs com comparativo mensal e gráficos interativos (Área Receitas vs Despesas, Barras por dia da semana, Rosca por categoria e pagamento).
7. **CRM & Fidelidade** — histórico completo, alerta de clientes inativos (+30 dias), aniversariantes e cartão fidelidade digital (10 selos).
8. **Estoque & Financeiro** — controle de revenda/insumos, alerta de estoque baixo, contas a pagar/receber, comissões e exportação CSV.
