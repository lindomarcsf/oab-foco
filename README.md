# ⚖️ OAB Foco — Plataforma de Estudos para a 1ª Fase

![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Build-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-UI-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_DB-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?style=for-the-badge&logo=vercel&logoColor=white)

Aplicação web desenvolvida em **React** e **Vite** com backend e autenticação via **Supabase**, projetada para organizar a preparação para a **1ª Fase do Exame da OAB** com painel de desempenho, revisões espaçadas, provas comentadas, cartão-resposta e caderno de erros automático.

---

## ⚙️ Recursos da Aplicação
- **Painel de Estudos (Dashboard):** visão geral do progresso do edital, revisões pendentes do dia, média/melhor pontuação em simulados, sequência de dias estudados (streak) e atalhos rápidos.
- **Controle de Edital por Disciplinas:** acompanhamento de teoria e questões concluídas com destaque para matérias de alta incidência e agendamento automático de revisões espaçadas.
- **Cronograma Semanal:** organização de matérias por dia e turno (Manhã, Tarde e Noite) com marcação de conclusão.
- **Banco de Questões com Modos de Prova:** provas *Rápida (10)*, *Média (20)*, *Longa (40)* e *Completa*, com filtro por disciplina, resolução individual, gabarito revelado apenas ao finalizar e cadastro de novas questões.
- **Simulados (Cartão-Resposta):** correção automática com gabarito oficial no padrão FGV (80 questões mapeadas por disciplina) e relatório de desempenho por matéria.
- **Revisão Unificada:**
  - **Caderno de Erros:** alimentado automaticamente ao errar questões ou simulados, exibindo a resposta marcada e o gabarito correto com fundamentação legal.
  - **Desempenho:** gráfico de evolução das tentativas e histórico completo em tabela.
  - **Flashcards:** revisão ativa dos erros pendentes diretamente na plataforma.
- **Cronômetro em Modal:** modos *Prova (5h)*, *Foco (25m)* e *Personalizado* em minutos, acessível rapidamente pelo cabeçalho.
- **Sincronização em Nuvem & Tema:** autenticação via Supabase com fallback local e alternância entre modo claro e escuro.
- **Painel Administrativo:** gestão de disciplinas, assuntos, provas, avisos e intervalos de revisão (ex.: 7, 15 e 30 dias).

---

## 🛠️ Tecnologias Utilizadas
- **Front-end:** React 18 & JavaScript (ES6+)
- **Build & Dev Server:** Vite
- **Estilização:** Tailwind CSS & CSS Custom Properties (Light/Dark Mode)
- **Ícones:** Lucide React
- **Backend / Autenticação / Banco de Dados:** Supabase
- **Hospedagem & Deploy:** Vercel

---

## 📐 Estrutura do Código

    src/
    ├── App.jsx             # Aplicação principal, Dashboard, Questões, Simulados e Revisão
    ├── Interface.jsx       # Navegação lateral/mobile (Nav, SubNav), Leis Oficiais e AdminPlus
    ├── Extras.jsx          # Autenticação (Gate), sincronização (useCloud), Chart, Flashcards e Notices
    ├── supabaseClient.js   # Configuração e cliente do Supabase
    └── main.jsx            # Ponto de entrada da aplicação React

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) (versão 18 ou superior)
- Conta no [Supabase](https://supabase.com)

### Passo a Passo

1. Clone o repositório e entre na pasta:

    git clone https://github.com/seu-usuario/oab-foco.git
    cd oab-foco

2. Instale as dependências:

    npm install

3. Configure as variáveis de ambiente do Supabase no arquivo `.env`:

    VITE_SUPABASE_URL=sua_url_do_supabase
    VITE_SUPABASE_ANON_KEY=sua_chave_anon_do_supabase

4. Inicie o servidor de desenvolvimento:

    npm run dev

5. Para gerar a build de produção (compatível com Vercel):

    npm run build

A aplicação estará disponível em http://localhost:5173.

---

## 🧭 Navegação da Plataforma

| Grupo    | Aba           | Descrição                                              |
| :---     | :---          | :---                                                   |
| **Hoje** | Painel        | KPIs do edital, cronograma do dia, revisões e atalhos  |
| **Estudar** | Disciplinas | Tópicos do edital com teoria, questões e revisões      |
| **Estudar** | Cronograma  | Grade semanal de estudos por turno                     |
| **Estudar** | Leis oficiais | Links diretos para a legislação no site do Planalto  |
| **Praticar** | Questões   | Provas por tamanho/disciplina com gabarito ao final    |
| **Praticar** | Provas     | Cartão-resposta para simulados e provas da FGV         |
| **Praticar** | Revisão    | Caderno de Erros, Gráfico de Desempenho e Flashcards   |
| **Admin** | Administração | Gestão de edital, provas, avisos e lembretes           |

---

## 👤 Autor

Desenvolvido por **Lindomar da Costa Silva Filho** como projeto prático de desenvolvimento front-end e integração em nuvem.
