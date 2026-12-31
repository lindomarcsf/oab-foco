# OAB Foco

Plataforma web completa para organização, prática e revisão estratégica da **1ª Fase do Exame da OAB**. Desenvolvida em **React + Vite** com sincronização em nuvem via **Supabase** e fallback automático para armazenamento local (`localStorage`).

---

## Principais Funcionalidades

### 1. Painel de Estudos (Dashboard)
* **Visão geral rápida:** progresso percentual do edital, revisões pendentes do dia, melhor pontuação e média nos simulados e total de erros aguardando revisão.
* **Atalhos diretos:** acesso em um clique para montar uma prova, estudar flashcards ou consultar o gráfico de desempenho.
* **Agenda integrada:** lista do cronograma do dia com checkboxes de conclusão e painel de revisões espaçadas.
* **Disciplinas de alta incidência:** barras de progresso clicáveis para priorizar as matérias com maior peso na FGV.

### 2. Cronômetro Flutuante (Modal)
* Indicador discreto no topo da aplicação com alerta visual na última hora de prova.
* Modal rápido com três modos: **Prova (5h)**, **Foco / Pomodoro (25m)** e **Personalizado** (defina qualquer duração em minutos).

### 3. Estudo & Organização
* **Disciplinas e Edital:** todas as disciplinas da 1ª Fase organizadas em acordeão (iniciam recolhidas para manter a tela limpa), com busca em tempo real e controle de *Teoria* e *Questões*.
* **Revisão Espaçada Automática:** ao marcar *Teoria* como concluída em um assunto, o sistema agenda automaticamente as revisões (configurável pelo painel admin, padrão **7, 15 e 30 dias**).
* **Cronograma Semanal:** planejamento por dia da semana e período (*Manhã*, *Tarde* e *Noite*).
* **Leis Oficiais:** atalhos diretos para os textos atualizados no site do Planalto (CF/88, Estatuto da OAB, CC, CPC, CP, CPP, CLT, CTN, CDC, ECA e Lei 14.133).

### 4. Prática & Provas
* **Banco de Questões Integrado:** dezenas de questões cobrindo todas as disciplinas da OAB, com suporte a cadastro de novas questões.
* **Modos de Prova:** escolha entre **Prova Rápida (10q)**, **Média (20q)**, **Longa (40q)** ou **Completa**, com filtro por disciplina.
* **Resolução Foco Total:** visualização individual por questão, embaralhamento automático e **gabarito revelado apenas ao finalizar a prova**.
* **Cartão-Resposta (Simulados):** correção automática com base no gabarito oficial no padrão de faixas da FGV e diagnóstico por disciplina.

### 5. Revisão Unificada (`Erros`, `Desempenho` e `Flashcards`)
* **Caderno de Erros Inteligente:** todo erro cometido em provas de questões ou simulados é enviado automaticamente para revisão em cards limpos de leitura rápida, destacando **Você marcou** vs. **Gabarito certo**, enunciado e base legal. Permite filtrar por status (*Todos*, *Pendentes*, *Revisados*) e limpar o histórico em lote.
* **Desempenho:** gráfico de evolução e tabela completa de tentativas com acertos, erros, em branco e status de aprovação.
* **Flashcards:** gerados automaticamente a partir dos erros pendentes para fixação ativa.

### 6. Administração & Recursos Extras
* **Modo Claro / Escuro** persistente.
* **Controle de Acesso (Admin / Usuário):** gerenciamento de provas, gabaritos, avisos globais, ordem de disciplinas/assuntos e prazos de revisão espaçada.
* **Sistema de Ofensiva (Streak):** acompanha os dias consecutivos de estudo.

---

## Tecnologias Utilizadas

* **Front-end:** React, Vite, Tailwind CSS
* **Ícones:** Lucide React
* **Autenticação & Banco de Dados:** Supabase (`@supabase/supabase-js`)
* **Deploy:** Vercel

---

## Estrutura do Projeto

```text
oab-foco/
├── src/
│   ├── App.jsx             # Aplicação principal, estado global, dashboard, provas e revisão
│   ├── Interface.jsx       # Barra lateral (desktop), navegação inferior (mobile), SubNav e AdminPlus
│   ├── Extras.jsx          # Gate de autenticação, sincronização Supabase, gráficos, flashcards e avisos
│   ├── supabaseClient.js   # Configuração do cliente Supabase
│   └── main.jsx            # Ponto de entrada React
├── package.json
└── vite.config.js
