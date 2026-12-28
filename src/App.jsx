import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, BookOpen, Calendar, FileText, AlertCircle, HelpCircle,
  History, Moon, Sun, Trash2, Plus, Flame, Play, Pause, RotateCcw,
  ChevronDown, Check, Cloud, CloudOff, Loader2, Search, Zap, ArrowLeft,
  Layers, Scale, Shield, LogOut, Target, CheckCircle2, ArrowRight
} from 'lucide-react';
import { supabase } from './supabaseClient';
import { useCloud, Gate, Notices, Chart, Flashcards, Admin } from './Extras';
import { Nav, SubNav, AdminPlus } from './Interface';

const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const ABCD = ['A', 'B', 'C', 'D'];
const DEMO = ['exame-40', 'exame-39']; // gabaritos fictícios

// [disciplina, 1ª questão, última]
const RANGES = [['Ética Profissional',1,8],['Filosofia do Direito',9,10],['Direito Constitucional',11,16],['Direitos Humanos',17,18],['Direito Eleitoral',19,20],['Direito Financeiro',21,22],['Direito Tributário',23,27],['Direito Administrativo',28,32],['Direito Ambiental',33,34],['Direito Civil',35,40],['Estatuto da Criança e do Adolescente',41,42],['Direito do Consumidor',43,44],['Direito Empresarial',45,48],['Processo Civil',49,54],['Direito Penal',55,60],['Processo Penal',61,66],['Direito do Trabalho',67,71],['Processo do Trabalho',72,76],['Direito Previdenciário',77,80]].map(([discipline, start, end]) => ({ discipline, start, end }));

// id | nome | prefixo | alta incidência | assuntos
const SEED = `etica|Ética Profissional|et|1|Atividade de Advocacia e Mandato;Direitos e Prerrogativas do Advogado;Incompatibilidades e Impedimentos;Infrações e Sanções Disciplinares;Honorários Advocatícios
constitucional|Direito Constitucional|co|1|Direitos e Garantias Fundamentais;Organização do Estado e dos Poderes;Controle de Constitucionalidade;Remédios Constitucionais
civil|Direito Civil|ci|1|Parte Geral (Pessoas, Bens e Negócio Jurídico);Obrigações e Contratos;Responsabilidade Civil;Direitos Reais, Família e Sucessões
proc-civil|Processo Civil|pc|1|Jurisdição, Competência e Partes;Tutelas Provisórias;Procedimento Comum e Provas;Recursos e Execução
penal|Direito Penal|pe|1|Teoria Geral do Crime e Ilicitude;Aplicação da Pena e Extinção da Punibilidade;Crimes contra a Pessoa e o Patrimônio
proc-penal|Processo Penal|pp|1|Inquérito Policial e Ação Penal;Prisões Cautelares e Liberdade Provisória;Procedimentos, Tribunal do Júri e Recursos
trabalho|Direito do Trabalho|tr|1|Contrato de Trabalho e Jornada;Remuneração, Férias e Adicionais;Rescisão Contratual e Estabilidades
proc-trabalho|Processo do Trabalho|pt|1|Organização da Justiça do Trabalho e Competência;Audiência, Provas e Rito Sumaríssimo;Recursos Trabalhistas e Execução
administrativo|Direito Administrativo|ad|1|Princípios, Atos e Poderes Administrativos;Licitações e Contratos (Lei 14.133);Agentes Públicos e Improbidade Administrativa
tributario|Direito Tributário|tb|0|Limitações ao Poder de Tributar e Espécies;Crédito Tributário (Suspensão, Extinção e Exclusão)
empresarial|Direito Empresarial|em|0|Teoria da Empresa e Sociedades Empresárias;Títulos de Crédito e Recuperação Judicial/Falência
humanos|Direitos Humanos|dh|0|Sistema Global e Interamericano de Proteção
eca|Estatuto da Criança e do Adolescente|ec|0|Adoção, Guarda, Tutela e Ato Infracional
filosofia|Filosofia do Direito|fi|0|Jusnaturalismo, Positivismo e Pós-Positivismo
ambiental|Direito Ambiental|am|0|Licenciamento, SNUC e Responsabilidade Ambiental
consumidor|Direito do Consumidor|cs|0|Responsabilidade pelo Fato e Vício do Produto/Serviço
previdenciario|Direito Previdenciário|pv|0|Segurados, Dependentes e Benefícios do RGPS
financeiro|Direito Financeiro|fn|0|Orçamento Público, PPA, LDO, LOA e LRF
eleitoral|Direito Eleitoral|el|0|Elegibilidade, Inelegibilidade e Ações Eleitorais`;

// datas no fuso local (toISOString vira o dia às 21h no Brasil)
const iso = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return d.toLocaleDateString('sv-SE'); };
const br = (s) => (s ? s.split('-').reverse().join('/') : '-');
const uid = (p) => `${p}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const progress = (topics) => pct(topics.reduce((n, t) => n + !!t.theory + !!t.questions, 0), topics.length * 2);

const INITIAL_QUESTIONS = [
  {
    id: 'qb-1',
    discipline: 'Ética Profissional',
    topic: 'Direitos e Prerrogativas do Advogado',
    statement: 'Segundo o Estatuto da Advocacia (Lei 8.906/94), é direito do advogado comunicar-se com seus clientes, pessoal e reservadamente, mesmo sem procuração, quando estes se acharem presos:',
    options: {
      A: 'Somente com autorização judicial prévia.',
      B: 'Apenas se não forem considerados incomunicáveis.',
      C: 'Mesmo sem procuração e ainda que considerados incomunicáveis.',
      D: 'Apenas em dias úteis e durante o horário comercial.'
    },
    correct: 'C',
    comment: 'Art. 7º, inciso III, da Lei 8.906/94 (Estatuto da OAB).'
  },
  {
    id: 'qb-2',
    discipline: 'Direito Constitucional',
    topic: 'Remédios Constitucionais',
    statement: 'Para proteger direito líquido e certo, não amparado por habeas corpus ou habeas data, quando o responsável pela ilegalidade ou abuso de poder for autoridade pública, cabe:',
    options: {
      A: 'Ação Popular.',
      B: 'Mandado de Segurança.',
      C: 'Mandado de Injunção.',
      D: 'Ação Civil Pública.'
    },
    correct: 'B',
    comment: 'Art. 5º, inciso LXIX, da Constituição Federal de 1988.'
  },
  {
    id: 'qb-3',
    discipline: 'Direito Administrativo',
    topic: 'Licitações e Contratos (Lei 14.133)',
    statement: 'De acordo com a Lei 14.133/2021 (Nova Lei de Licitações), a modalidade obrigatória para aquisição de bens e serviços comuns é:',
    options: {
      A: 'Concorrência.',
      B: 'Diálogo Competitivo.',
      C: 'Pregão.',
      D: 'Leilão.'
    },
    correct: 'C',
    comment: 'Art. 29 da Lei 14.133/2021: o pregão é obrigatório para bens e serviços comuns.'
  }
];

const INITIAL = {
  disciplines: SEED.split('\n').map((line) => {
    const [id, name, p, high, topics] = line.split('|');
    return { id, name, highWeight: high === '1', topics: topics.split(';').map((title, i) => ({ id: p + (i + 1), title, theory: false, questions: false, reviews: null })) };
  }),
  exams: [],
  articles: [['Ética Profissional', 'Art. 7º do Estatuto da OAB'], ['Direito Constitucional', 'Art. 5º da CF/88'], ['Direito Administrativo', 'Art. 14 da Lei 14.133']].map(([discipline, title], i) => ({ id: `art-${i}`, discipline, title, text: '' })),
  notices: [],
  law: {},
  attempts: [],
  errorNotebook: [],
  schedule: Object.fromEntries(DAYS.map((d) => [d, []])),
  questionBank: INITIAL_QUESTIONS,
  studyStats: { streak: 0, lastStudyDate: '', dailyGoal: 2, todayCount: 0, todayDate: iso() },
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap');
.app{--bg:#f6f7f9;--card:#fff;--ink:#17202e;--mut:#667085;--line:#e4e7ec;--acc:#1f4e79;--on:#fff;--ok:#13795b;--bad:#b42335;font-family:Figtree,system-ui,sans-serif;background:var(--bg);color:var(--ink)}
.app.dark{--bg:#10151d;--card:#171e29;--ink:#e8ecf2;--mut:#98a2b3;--line:#2a3342;--acc:#8fc1ee;--on:#0d1b2a;--ok:#5fd0a8;--bad:#ff8f9c;color-scheme:dark}
.app .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:1rem}
.app .btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;border:1px solid var(--line);border-radius:9px;padding:.45rem .8rem;font-size:.85rem;font-weight:600;cursor:pointer}
.app .btn:hover{border-color:var(--acc)} .app .btn:disabled{opacity:.45;cursor:not-allowed}
.app .pri{background:var(--acc);border-color:var(--acc);color:var(--on)}
.app .inp{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:9px;padding:.45rem .7rem;font-size:.85rem;min-width:0;width:100%}
.app :focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.app .mut{color:var(--mut)} .app .acc{color:var(--acc)} .app .ok{color:var(--ok)} .app .bad{color:var(--bad)}
.app .on{background:var(--acc);border-color:var(--acc);color:var(--on)}
`;

const Bar = ({ v }) => <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--line)' }}><div className="h-full transition-all duration-500" style={{ width: `${v}%`, background: 'var(--acc)' }} /></div>;
const Del = ({ onClick, label = 'Excluir' }) => <button type="button" title={label} aria-label={label} className="mut p-1 shrink-0" onClick={() => window.confirm(`${label}?`) && onClick()}><Trash2 size={15} /></button>;
const Empty = ({ children }) => <p className="card mut text-sm text-center py-8">{children}</p>;
const Select = ({ name, options, ...p }) => <select name={name} className="inp" {...p}>{options.map((o) => <option key={o}>{o}</option>)}</select>;

function Timer() {
  const [mode, setMode] = useState(5 * 3600);
  const [left, setLeft] = useState(5 * 3600);
  const [end, setEnd] = useState(null);
  useEffect(() => {
    if (!end) return;
    const i = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s); if (!s) setEnd(null);
    }, 250);
    return () => clearInterval(i);
  }, [end]);
  const reset = (m) => { setEnd(null); setMode(m); setLeft(m); };
  const time = [left / 3600, (left % 3600) / 60, left % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
  return (
    <div className="flex items-center gap-2">
      <select aria-label="Tipo de cronômetro" className="inp" style={{ width: 'auto' }} value={mode} onChange={(e) => reset(+e.target.value)}><option value={18000}>Prova</option><option value={1500}>Foco</option></select>
      <b className={`tabular-nums ${mode > 1500 && left <= 3600 ? 'bad' : ''}`}>{time}</b>
      <button className="btn pri" aria-label={end ? 'Pausar' : 'Iniciar'} onClick={() => setEnd(end || !left ? null : Date.now() + left * 1000)}>{end ? <Pause size={14} /> : <Play size={14} />}</button>
      <button className="btn" aria-label="Zerar" onClick={() => reset(mode)}><RotateCcw size={14} /></button>
    </div>
  );
}

function QuestionCard({ q, chosen, reveal, onPick, onDelete }) {
  return (
    <div className="card space-y-3">
      <div className="flex justify-between items-start gap-2">
        <div>
          <small className="acc font-semibold">{q.discipline}{q.topic ? ` • ${q.topic}` : ''}</small>
        </div>
        {onDelete && <Del onClick={onDelete} label="Excluir questão" />}
      </div>
      <p className="text-sm leading-relaxed">{q.statement}</p>
      <div className="grid gap-2">
        {ABCD.map((o) => {
          const isCorrect = o === q.correct;
          const isChosen = o === chosen;
          let borderColor = 'var(--line)';
          if (reveal && isCorrect) borderColor = 'var(--ok)';
          else if (reveal && isChosen && !isCorrect) borderColor = 'var(--bad)';
          else if (isChosen) borderColor = 'var(--acc)';
          return (
            <button
              key={o}
              disabled={reveal}
              onClick={() => onPick(o)}
              className="btn text-left w-full"
              style={{
                justifyContent: 'flex-start',
                borderColor,
                borderWidth: (reveal && isCorrect) || isChosen ? 2 : 1,
                opacity: reveal && !isCorrect && !isChosen ? 0.65 : 1
              }}
            >
              <b className="shrink-0">{o})</b>
              <span className="font-normal">{q.options[o]}</span>
            </button>
          );
        })}
      </div>
      {reveal && (
        <div className={`text-xs rounded-lg p-3 space-y-1 ${chosen === q.correct ? 'ok' : 'bad'}`} style={{ background: 'var(--bg)' }}>
          <p className="font-bold">
            {chosen === q.correct ? 'Correta!' : `Errou — Gabarito: ${q.correct}. (Enviada para Revisar / Flashcards)`}
          </p>
          {q.comment && <p className="mut font-normal">{q.comment}</p>}
        </div>
      )}
    </div>
  );
}

function App({ user, profile }) {
  const admin = profile.role === 'admin';
  const [db, setDb] = useState(INITIAL);
  const [dark, setDark] = useState(() => localStorage.getItem('oab_foco_theme') === 'dark');
  const [tab, setTab] = useState('home');
  const [open, setOpen] = useState('etica');
  const [query, setQuery] = useState('');
  const [exam, setExam] = useState(null); // { id, answers, result }
  const [form, setForm] = useState(false);
  const [filter, setFilter] = useState('Todos');
  const [toast, setToast] = useState('');

  // Estados da nova aba de Questões (Banco Local + Cadastro)
  const [qFilterDisc, setQFilterDisc] = useState('Todas');
  const [qSearch, setQSearch] = useState('');
  const [qAnswers, setQAnswers] = useState({}); // { [q.id]: 'A'|'B'|'C'|'D' }
  const [showNewQ, setShowNewQ] = useState(false);

  const { disciplines, exams, attempts, errorNotebook: errors, schedule, studyStats: st, questionBank = [] } = db;
  const names = disciplines.map((d) => d.name);
  const reminders = db.law?.reminders || [7, 15, 30];
  const STAGES = { r1: reminders[0], r7: reminders[1], r30: reminders[2] };

  const set = (key, fn) => setDb((p) => ({ ...p, [key]: fn(p[key] ?? INITIAL[key]) }));
  const activity = (n = 1) => set('studyStats', (s) => {
    const today = iso();
    return { ...s, streak: s.lastStudyDate === today ? s.streak : s.lastStudyDate === iso(-1) ? s.streak + 1 : 1, lastStudyDate: today, todayDate: today, todayCount: (s.todayDate === today ? s.todayCount : 0) + n };
  });
  const submit = (fn) => (e) => { e.preventDefault(); fn(Object.fromEntries(new FormData(e.target)), e.target); };

  useEffect(() => { localStorage.setItem('oab_foco_theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t); }, [toast]);

  const { sync, loaded } = useCloud(user, admin, db, setDb, INITIAL);

  const topics = disciplines.flatMap((d) => d.topics);
  const due = disciplines.flatMap((d) => d.topics.flatMap((t) => Object.keys(STAGES).filter((s) => t.reviews?.[s] && !t.reviews[s].done && t.reviews[s].date <= iso()).map((s) => ({ d, t, s }))));
  const today = st.todayDate === iso() ? st.todayCount : 0;
  const streak = st.lastStudyDate >= iso(-1) ? st.streak : 0;
  const pending = errors.filter((e) => e.status === 'pending').length;
  const todayName = DAYS[(new Date().getDay() + 6) % 7];
  const todayItems = schedule[todayName] || [];
  const plan = todayItems.filter((i) => !i.done).length;
  const alerts = [due.length && `${due.length} revisão(ões) para hoje`, plan && `${plan} item(ns) no cronograma de hoje`, today < st.dailyGoal && `Meta do dia: ${today} de ${st.dailyGoal}`, pending && `${pending} flashcard(s) pendente(s)`, ...db.notices.map((n) => n.text)].filter(Boolean);

  const bestScore = attempts.length ? Math.max(...attempts.map((a) => a.correct)) : 0;
  const avgScore = attempts.length ? Math.round(attempts.reduce((n, a) => n + a.correct, 0) / attempts.length) : 0;
  const editalPct = progress(topics);

  const patchTopic = (did, tid, fn) => set('disciplines', (l) => l.map((d) => (d.id === did ? { ...d, topics: d.topics.map((t) => (t.id === tid ? fn(t) : t)) } : d)));
  const check = (d, t, field) => {
    const v = !t[field];
    patchTopic(d.id, t.id, (x) => ({ ...x, [field]: v, ...(field === 'theory' && { reviews: v ? Object.fromEntries(Object.entries(STAGES).map(([k, n]) => [k, { date: iso(n), done: false }])) : null }) }));
    if (v) { activity(); setToast(field === 'theory' ? `Revisões agendadas: ${reminders.join(', ')} dias` : 'Questões concluídas'); }
  };

  const handleAnswerQuestion = (q, picked) => {
    if (qAnswers[q.id]) return;
    setQAnswers((prev) => ({ ...prev, [q.id]: picked }));
    activity(1);
    if (picked !== q.correct) {
      const errItem = {
        id: uid('err'),
        examTitle: 'Banco de Questões',
        questionNumber: questionBank.findIndex((x) => x.id === q.id) + 1,
        discipline: q.discipline,
        marked: picked,
        official: q.correct,
        doubt: q.statement,
        article: q.comment || '',
        reason: '',
        status: 'pending',
        date: br(iso())
      };
      set('errorNotebook', (l) => [errItem, ...l]);
      setToast('Errou! Questão enviada para o Caderno de Erros e Flashcards.');
    } else {
      setToast('Boa! Resposta correta.');
    }
  };

  const current = exams.find((e) => e.id === exam?.id);
  const grade = () => {
    const total = current.totalQuestions;
    const marked = Object.keys(exam.answers).length;
    if (marked < total && !window.confirm(`Há ${total - marked} em branco. Corrigir mesmo assim?`)) return;
    const details = Array.from({ length: total }, (_, i) => {
      const m = exam.answers[i], o = current.answerKey[i];
      const r = (current.ranges?.length ? current.ranges : RANGES).find((x) => i + 1 >= x.start && i + 1 <= x.end);
      return { number: i + 1, discipline: r?.discipline || 'Geral', marked: m || '-', official: o || '-', status: !m ? 'blank' : m === o ? 'correct' : 'wrong' };
    });
    const count = (s) => details.filter((d) => d.status === s).length;
    const correct = count('correct');
    const attempt = { id: uid('att'), examId: current.id, examTitle: current.title, date: br(iso()), total, correct, wrong: count('wrong'), blank: count('blank'), percent: pct(correct, total), passed: correct >= Math.ceil(total / 2) };
    const wrongs = details.filter((d) => d.status === 'wrong').map((d) => ({ id: `${uid('err')}-${d.number}`, examTitle: current.title, questionNumber: d.number, discipline: d.discipline, marked: d.marked, official: d.official, reason: '', article: '', status: 'pending', date: br(iso()) }));
    const by = {};
    details.forEach((d) => { const b = (by[d.discipline] ||= { name: d.discipline, total: 0, correct: 0 }); b.total++; if (d.status === 'correct') b.correct++; });
    set('attempts', (l) => [attempt, ...l]);
    set('errorNotebook', (l) => [...wrongs, ...l]);
    setExam({ ...exam, result: { ...attempt, details, by: Object.values(by).sort((a, b) => a.correct / a.total - b.correct / b.total) } });
    activity(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const SyncIcon = sync === 'saved' ? Cloud : sync === 'error' ? CloudOff : Loader2;

  const filteredQuestions = questionBank.filter((q) => {
    const matchDisc = qFilterDisc === 'Todas' || q.discipline === qFilterDisc;
    const qText = `${q.discipline} ${q.topic || ''} ${q.statement} ${q.comment || ''}`.toLowerCase();
    const matchSearch = qText.includes(qSearch.toLowerCase());
    return matchDisc && matchSearch;
  });

  return (
    <div className={`app min-h-screen md:flex ${dark ? 'dark' : ''}`}>
      <style>{CSS}</style>
      <Nav tab={tab} go={setTab} admin={admin} pending={pending} />

      <div className="flex-1 min-w-0 pb-24 md:pb-8">
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 max-w-5xl mx-auto">
          <Timer />
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 font-bold text-sm" title="Dias seguidos"><Flame size={16} className="text-orange-500" />{streak}</span>
            <span className="mut flex items-center gap-1 text-xs" role="status"><SyncIcon size={15} className={sync === 'saving' || sync === 'loading' ? 'animate-spin' : ''} />{{ saved: 'Sincronizado', error: 'Salvo só neste aparelho', saving: 'Salvando', loading: 'Carregando' }[sync]}</span>
            {loaded && <Notices uid={user.id} items={alerts} />}
            <button className="btn" aria-label="Sair" title="Sair" onClick={() => supabase.auth.signOut()}><LogOut size={15} /></button>
            <button className="btn" aria-label="Alternar tema" onClick={() => setDark(!dark)}>{dark ? <Sun size={15} /> : <Moon size={15} />}</button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 space-y-4">
          <SubNav tab={tab} go={setTab} />

          {!loaded ? <Empty>Carregando seus estudos…</Empty> : <>

          {/* ===================== DASHBOARD (HOME) ===================== */}
          {tab === 'home' && <div className="space-y-4">
            {/* Cabeçalho + Atalhos Rápidos */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Painel de Estudos</h2>
                <p className="mut text-xs">Hoje é {todayName}, {br(iso())}. Foco nos 40 pontos.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn pri" onClick={() => setTab('quest')}><HelpCircle size={15} />Treinar Questões</button>
                <button className="btn" onClick={() => setTab('cards')}><Layers size={15} />Flashcards ({pending})</button>
                <button className="btn" onClick={() => setTab('exams')}><FileText size={15} />Simulados</button>
              </div>
            </div>

            {/* 4 KPIs principais */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="card space-y-2">
                <p className="mut text-xs font-semibold flex items-center justify-between">EDITAL <BookOpen size={14} className="acc" /></p>
                <p className="text-3xl font-bold acc tabular-nums">{editalPct}%</p>
                <Bar v={editalPct} />
              </div>

              <div className="card space-y-2">
                <p className="mut text-xs font-semibold flex items-center justify-between">META DIÁRIA <Target size={14} className="ok" /></p>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold tabular-nums">{today}</span>
                  <span className="mut text-sm">de</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    aria-label="Meta diária"
                    className="inp text-center font-bold"
                    style={{ width: 58, padding: '.25rem' }}
                    value={st.dailyGoal}
                    onChange={(e) => set('studyStats', (s) => ({ ...s, dailyGoal: Math.max(1, +e.target.value || 1) }))}
                  />
                </div>
                <Bar v={Math.min(100, pct(today, st.dailyGoal))} />
              </div>

              <div className="card space-y-1">
                <p className="mut text-xs font-semibold flex items-center justify-between">SIMULADOS <CheckCircle2 size={14} className={bestScore >= 40 ? 'ok' : 'bad'} /></p>
                <p className="text-3xl font-bold tabular-nums">{bestScore}<span className="mut text-sm font-normal">/80</span></p>
                <p className="mut text-xs">Média: <b>{avgScore}</b> • Corte: 40</p>
              </div>

              <button className="card space-y-1 text-left hover:border-blue-500 transition-colors" onClick={() => setTab('errors')}>
                <p className="mut text-xs font-semibold flex items-center justify-between">PENDENTES <AlertCircle size={14} className="text-orange-500" /></p>
                <p className="text-3xl font-bold tabular-nums">{pending}</p>
                <p className="acc text-xs font-semibold flex items-center gap-1">Abrir Caderno de Erros <ArrowRight size={12} /></p>
              </button>
            </section>

            {/* Grade: Cronograma de Hoje + Revisões Espaçadas */}
            <div className="grid md:grid-cols-2 gap-3">
              <section className="card space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold flex items-center gap-2"><Calendar size={16} className="acc" />Cronograma de {todayName}</h3>
                  <button className="acc text-xs font-semibold" onClick={() => setTab('week')}>Ver semana</button>
                </div>
                {!todayItems.length ? (
                  <p className="mut text-sm py-3">Nenhuma matéria agendada para hoje.</p>
                ) : (
                  <div className="space-y-2">
                    {todayItems.map((i) => (
                      <label key={i.id} className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer text-sm ${i.done ? 'line-through mut' : ''}`} style={{ borderColor: 'var(--line)' }}>
                        <input
                          type="checkbox"
                          checked={i.done}
                          onChange={() => {
                            set('schedule', (s) => ({ ...s, [todayName]: s[todayName].map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)) }));
                            if (!i.done) activity();
                          }}
                        />
                        <span className="flex-1 font-medium">{i.discipline}</span>
                        <span className="mut text-xs">{i.period}</span>
                      </label>
                    ))}
                  </div>
                )}
              </section>

              <section className="card space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold flex items-center gap-2"><RotateCcw size={16} className="acc" />Revisões de hoje ({due.length})</h3>
                  <span className="mut text-xs">{reminders.join('/')}d</span>
                </div>
                {!due.length ? (
                  <p className="mut text-sm py-3">Tudo em dia! Marque “Teoria” em um assunto para agendar revisões automáticas.</p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {due.map(({ d, t, s }) => (
                      <div key={t.id + s} className="flex items-center justify-between gap-3 border-t pt-2 first:border-t-0 first:pt-0" style={{ borderColor: 'var(--line)' }}>
                        <p className="text-sm"><b>{t.title}</b><br /><span className="mut text-xs">{d.name} • {STAGES[s]}d • {br(t.reviews[s].date)}</span></p>
                        <button className="btn shrink-0" onClick={() => { patchTopic(d.id, t.id, (x) => ({ ...x, reviews: { ...x.reviews, [s]: { ...x.reviews[s], done: true } } })); activity(); setToast('Revisão concluída'); }}><Check size={14} />Revisei</button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Alta Incidência */}
            <section className="card grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
              <h3 className="font-bold sm:col-span-2 lg:col-span-3 flex items-center gap-2"><Flame size={16} className="text-orange-500" />Disciplinas de Alta Incidência</h3>
              {disciplines.filter((d) => d.highWeight).map((d) => (
                <button key={d.id} className="text-left space-y-1 hover:opacity-80 transition-opacity" onClick={() => { setTab('disc'); setOpen(d.id); setQuery(''); }}>
                  <span className="flex justify-between text-sm"><span>{d.name}</span><span className="mut font-semibold">{progress(d.topics)}%</span></span>
                  <Bar v={progress(d.topics)} />
                </button>
              ))}
            </section>
          </div>}

          {/* ===================== DISCIPLINAS ===================== */}
          {tab === 'disc' && <>
            <div className="grid sm:grid-cols-2 gap-2">
              <label className="flex items-center gap-2"><Search size={16} className="mut" /><input className="inp" placeholder="Buscar disciplina ou assunto" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
              {admin && <form className="flex gap-2" onSubmit={submit(({ name }, f) => { const id = uid('disc'); set('disciplines', (l) => [...l, { id, name: name.trim(), highWeight: false, topics: [] }]); setOpen(id); f.reset(); })}><input name="name" required pattern=".*\S.*" className="inp" placeholder="Nova disciplina" /><button className="btn pri" aria-label="Adicionar disciplina"><Plus size={16} /></button></form>}
            </div>
            {disciplines.filter((d) => [d.name, ...d.topics.map((t) => t.title)].join(' ').toLowerCase().includes(query.toLowerCase())).map((d) => (
              <section key={d.id} className="card space-y-3">
                <div className="flex items-center gap-2">
                  <button className="flex-1 text-left space-y-1" aria-expanded={open === d.id} onClick={() => setOpen(open === d.id ? null : d.id)}>
                    <span className="flex justify-between gap-2 text-sm font-semibold"><span>{d.name}{d.highWeight && <Flame size={13} className="inline ml-1 text-orange-500" aria-label="Alta incidência" />}</span><span className="mut">{progress(d.topics)}% <ChevronDown size={15} className={`inline transition-transform ${open === d.id ? 'rotate-180' : ''}`} /></span></span><Bar v={progress(d.topics)} />
                  </button>
                  {admin && <Del label={`Excluir ${d.name}`} onClick={() => set('disciplines', (l) => l.filter((x) => x.id !== d.id))} />}
                </div>
                {(open === d.id || query) && <>
                  {d.topics.map((t) => (
                    <div key={t.id} className="flex flex-wrap items-center gap-3 border-t pt-2 text-sm" style={{ borderColor: 'var(--line)' }}>
                      <div className="flex-1 min-w-[12rem]">{t.title}{t.reviews && <p className="text-xs flex flex-wrap gap-2">{Object.keys(STAGES).map((s) => t.reviews[s] && <span key={s} className={t.reviews[s].done ? 'ok' : 'mut'}>{STAGES[s]}d: {br(t.reviews[s].date)}{t.reviews[s].done && ' ✓'}</span>)}</p>}</div>
                      {[['theory', 'Teoria'], ['questions', 'Questões']].map(([f, l]) => <button key={f} aria-pressed={!!t[f]} className={`btn ${t[f] ? 'pri' : ''}`} onClick={() => check(d, t, f)}>{t[f] && <Check size={13} />}{l}</button>)}
                      {admin && <Del label="Excluir assunto" onClick={() => set('disciplines', (l) => l.map((x) => (x.id === d.id ? { ...x, topics: x.topics.filter((y) => y.id !== t.id) } : x)))} />}
                    </div>
                  ))}
                  {admin && <form className="flex gap-2" onSubmit={submit(({ title }, f) => { set('disciplines', (l) => l.map((x) => (x.id === d.id ? { ...x, topics: [...x.topics, { id: uid('top'), title: title.trim(), theory: false, questions: false, reviews: null }] } : x))); f.reset(); })}><input name="title" required pattern=".*\S.*" className="inp" placeholder="Novo assunto" /><button className="btn">Adicionar</button></form>}
                </>}
              </section>
            ))}
          </>}

          {/* ===================== CRONOGRAMA ===================== */}
          {tab === 'week' && <>
            <form className="card grid sm:grid-cols-4 gap-2" onSubmit={submit(({ day, discipline, period }) => { set('schedule', (s) => ({ ...s, [day]: [...(s[day] || []), { id: uid('sch'), discipline, period, done: false }] })); setToast('Adicionado ao cronograma'); })}>
              <Select name="day" options={DAYS} /><Select name="discipline" options={names} /><Select name="period" options={['Manhã', 'Tarde', 'Noite']} /><button className="btn pri"><Plus size={15} />Adicionar</button>
            </form>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DAYS.map((day) => (
                <section key={day} className="card space-y-2"><h3 className="font-bold">{day}</h3>
                  {!schedule[day]?.length && <p className="mut text-xs">Livre</p>}
                  {schedule[day]?.map((i) => (
                    <div key={i.id} className="flex items-center gap-2">
                      <label className={`flex-1 flex items-center gap-2 text-sm cursor-pointer ${i.done ? 'line-through mut' : ''}`}><input type="checkbox" checked={i.done} onChange={() => { set('schedule', (s) => ({ ...s, [day]: s[day].map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)) })); if (!i.done) activity(); }} /><span>{i.discipline}<br /><small className="mut">{i.period}</small></span></label>
                      <Del label="Excluir horário" onClick={() => set('schedule', (s) => ({ ...s, [day]: s[day].filter((x) => x.id !== i.id) }))} />
                    </div>
                  ))}
                </section>
              ))}
            </div>
          </>}

          {/* ===================== PROVAS / GABARITO ===================== */}
          {tab === 'exams' && !current && <>
            {admin && <button className="btn pri" onClick={() => setForm(!form)}><Plus size={15} />Nova prova</button>}
            {form && (
              <form className="card grid sm:grid-cols-2 gap-2" onSubmit={submit((v) => {
                const total = +v.total, key = v.key.toUpperCase().replace(/[^ABCD]/g, '').split('');
                if (key.length !== total) return setToast(`O gabarito tem ${key.length} letras; são necessárias ${total}`);
                set('exams', (l) => [{ id: uid('exam'), title: v.title, year: v.year, color: v.color, totalQuestions: total, answerKey: key, ranges: RANGES }, ...l]);
                setForm(false); setToast('Prova salva');
              })}>
                <input name="title" required className="inp" placeholder="Nome da prova" /><input name="year" className="inp" defaultValue={new Date().getFullYear()} aria-label="Ano" />
                <input name="color" className="inp" defaultValue="Caderno Branco" aria-label="Caderno" /><input name="total" type="number" min={1} max={200} className="inp" defaultValue={80} aria-label="Quantidade de questões" />
                <textarea name="key" required rows={2} className="inp sm:col-span-2" placeholder="Gabarito oficial: ABCDABCD…" />
                <p className="mut text-xs sm:col-span-2">A divisão por disciplina segue o padrão FGV. Questões anuladas exigem uma letra qualquer.</p>
                <button className="btn pri sm:col-span-2">Salvar prova</button>
              </form>
            )}
            <div className="grid sm:grid-cols-2 gap-3">
              {exams.map((e) => (
                <section key={e.id} className="card space-y-3">
                  <div className="flex justify-between gap-2"><div><h3 className="font-bold">{e.title}</h3><p className="mut text-xs">{e.year}, {e.color}, {e.totalQuestions} questões</p>{DEMO.includes(e.id) && <p className="bad text-xs font-semibold">Demonstração: gabarito fictício</p>}</div>{admin && <Del label="Excluir prova" onClick={() => set('exams', (l) => l.filter((x) => x.id !== e.id))} />}</div>
                  <button className="btn pri w-full" onClick={() => setExam({ id: e.id, answers: {} })}>Abrir cartão-resposta</button>
                </section>
              ))}
            </div>
          </>}

          {tab === 'exams' && current && <>
            <div className="card sticky top-2 z-10 flex flex-wrap items-center gap-2">
              <button className="btn" aria-label="Voltar" onClick={() => setExam(null)}><ArrowLeft size={15} /></button>
              <div className="flex-1"><b className="text-sm">{current.title}</b><p className="mut text-xs">{Object.keys(exam.answers).length} de {current.totalQuestions} marcadas</p></div>
              <button className="btn" onClick={() => setExam({ id: current.id, answers: {} })}>Limpar</button>
              <button className="btn pri" disabled={!!exam.result} onClick={grade}>Corrigir</button>
              <div className="w-full"><Bar v={pct(Object.keys(exam.answers).length, current.totalQuestions)} /></div>
            </div>
            {exam.result && (
              <section className="card space-y-3">
                <h3 className={`text-2xl font-bold ${exam.result.passed ? 'ok' : 'bad'}`}>{exam.result.correct}/{exam.result.total} ({exam.result.percent}%) {exam.result.passed ? 'Aprovado' : 'Abaixo do corte'}</h3>
                <p className="mut text-sm">{exam.result.wrong} erradas (enviadas ao caderno) e {exam.result.blank} em branco.</p>
                <div className="grid sm:grid-cols-2 gap-3">{exam.result.by.map((b) => <div key={b.name} className="text-xs space-y-1"><p className="flex justify-between"><span>{b.name}</span><span>{b.correct}/{b.total}</span></p><Bar v={pct(b.correct, b.total)} /></div>)}</div>
              </section>
            )}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {Array.from({ length: current.totalQuestions }, (_, i) => {
                const r = exam.result?.details[i];
                return (
                  <div key={i} className="card flex items-center gap-2" style={{ padding: '.5rem', borderColor: r && r.status !== 'blank' ? `var(--${r.status === 'correct' ? 'ok' : 'bad'})` : undefined }}>
                    <b className="text-xs w-6">{i + 1}</b>
                    {ABCD.map((o) => <button key={o} disabled={!!exam.result} aria-pressed={exam.answers[i] === o} className={`w-8 h-8 rounded-full border text-xs font-bold ${exam.answers[i] === o ? 'on' : ''}`} style={{ borderColor: 'var(--line)' }} onClick={() => setExam((x) => ({ ...x, answers: { ...x.answers, [i]: o } }))}>{o}</button>)}
                    {r && <small className="ml-auto mut">{r.official}</small>}
                  </div>
                );
              })}
            </div>
          </>}

          {/* ===================== CADERNO DE ERROS ===================== */}
          {tab === 'errors' && <>
            <div className="flex gap-2">{['Todos', 'Pendentes', 'Revisados'].map((f) => <button key={f} className={`btn ${filter === f ? 'pri' : ''}`} onClick={() => setFilter(f)}>{f}</button>)}</div>
            {(() => {
              const list = errors.filter((e) => filter === 'Todos' || (e.status === 'pending') === (filter === 'Pendentes'));
              const edit = (id, k, v) => set('errorNotebook', (l) => l.map((e) => (e.id === id ? { ...e, [k]: v } : e)));
              return !list.length ? <Empty>Nada aqui. Os erros das questões e dos simulados aparecem automaticamente.</Empty> : (
                <div className="grid md:grid-cols-2 gap-3">{list.map((e) => (
                  <section key={e.id} className="card space-y-2">
                    <div className="flex justify-between gap-2"><div><b className="text-sm">{e.discipline}</b><p className="mut text-xs">{e.examTitle}, questão {e.questionNumber}, {e.date}. Marcou {e.marked}, gabarito {e.official}.</p></div><Del label="Excluir erro" onClick={() => set('errorNotebook', (l) => l.filter((x) => x.id !== e.id))} /></div>
                    <input className="inp" placeholder="Dúvida ou enunciado resumido (frente do flashcard)" value={e.doubt || ''} onChange={(ev) => edit(e.id, 'doubt', ev.target.value)} />
                    <input className="inp" placeholder="Artigo de lei ou súmula" value={e.article || ''} onChange={(ev) => edit(e.id, 'article', ev.target.value)} />
                    <textarea className="inp" rows={2} placeholder="Por que errou?" value={e.reason || ''} onChange={(ev) => edit(e.id, 'reason', ev.target.value)} />
                    <button className={`btn w-full ${e.status === 'pending' ? '' : 'ok'}`} onClick={() => edit(e.id, 'status', e.status === 'pending' ? 'reviewed' : 'pending')}><Check size={14} />{e.status === 'pending' ? 'Marcar como revisado' : 'Revisado'}</button>
                  </section>
                ))}</div>
              );
            })()}
          </>}

          {/* ===================== NOVA ABA DE QUESTÕES (BANCO LOCAL) ===================== */}
          {tab === 'quest' && <div className="space-y-4">
            <section className="card flex flex-wrap items-center gap-2 justify-between">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[14rem]">
                <select className="inp" style={{ width: 'auto' }} value={qFilterDisc} onChange={(e) => setQFilterDisc(e.target.value)}>
                  <option value="Todas">Todas as disciplinas</option>
                  {names.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
                <input className="inp" style={{ maxWidth: 260 }} placeholder="Buscar no enunciado..." value={qSearch} onChange={(e) => setQSearch(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                {Object.keys(qAnswers).length > 0 && (
                  <button className="btn" onClick={() => setQAnswers({})}><RotateCcw size={14} />Limpar respostas</button>
                )}
                <button className="btn pri" onClick={() => setShowNewQ(!showNewQ)}><Plus size={15} />Nova questão</button>
              </div>
            </section>

            {showNewQ && (
              <form
                className="card grid sm:grid-cols-2 gap-3"
                onSubmit={submit((v, f) => {
                  const nova = {
                    id: uid('qb'),
                    discipline: v.discipline,
                    topic: v.topic.trim(),
                    statement: v.statement.trim(),
                    options: { A: v.A.trim(), B: v.B.trim(), C: v.C.trim(), D: v.D.trim() },
                    correct: v.correct,
                    comment: v.comment.trim()
                  };
                  set('questionBank', (l) => [nova, ...l]);
                  f.reset();
                  setShowNewQ(false);
                  setToast('Questão adicionada ao banco!');
                })}
              >
                <h3 className="font-bold sm:col-span-2">Cadastrar nova questão</h3>
                <Select name="discipline" options={names} />
                <input name="topic" className="inp" placeholder="Assunto (ex: Remédios Constitucionais)" />
                <textarea name="statement" required rows={3} className="inp sm:col-span-2" placeholder="Enunciado da questão..." />
                <input name="A" required className="inp" placeholder="Alternativa A" />
                <input name="B" required className="inp" placeholder="Alternativa B" />
                <input name="C" required className="inp" placeholder="Alternativa C" />
                <input name="D" required className="inp" placeholder="Alternativa D" />
                <label className="flex items-center gap-2 text-sm">
                  <span className="font-semibold shrink-0">Gabarito:</span>
                  <Select name="correct" options={ABCD} />
                </label>
                <input name="comment" className="inp" placeholder="Artigo / Comentário (opcional)" />
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button type="button" className="btn" onClick={() => setShowNewQ(false)}>Cancelar</button>
                  <button type="submit" className="btn pri">Salvar questão</button>
                </div>
              </form>
            )}

            {!filteredQuestions.length ? (
              <Empty>Nenhuma questão encontrada para este filtro. Clique em <b>Nova questão</b> para adicionar.</Empty>
            ) : (
              <div className="space-y-3">
                {filteredQuestions.map((q) => (
                  <QuestionCard
                    key={q.id}
                    q={q}
                    chosen={qAnswers[q.id]}
                    reveal={!!qAnswers[q.id]}
                    onPick={(opt) => handleAnswerQuestion(q, opt)}
                    onDelete={() => set('questionBank', (l) => l.filter((x) => x.id !== q.id))}
                  />
                ))}
              </div>
            )}
          </div>}

          {/* ===================== HISTÓRICO ===================== */}
          {tab === 'hist' && (!attempts.length ? <Empty>Corrija uma prova para começar o histórico.</Empty> : (
            <>
              <Chart attempts={attempts} />
              <button className="btn bad" onClick={() => window.confirm('Apagar todo o histórico?') && set('attempts', () => [])}>Apagar todo o histórico</button>
              <div className="card overflow-x-auto">
                <table className="w-full text-sm text-left whitespace-nowrap">
                  <thead className="mut"><tr>{['Prova', 'Data', 'Acertos', 'Erros', 'Branco', 'Status', ''].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
                  <tbody>{attempts.map((a) => <tr key={a.id} className="border-t" style={{ borderColor: 'var(--line)' }}><td className="p-2 font-semibold">{a.examTitle}</td><td className="p-2">{a.date}</td><td className="p-2">{a.correct}/{a.total} ({a.percent}%)</td><td className="p-2">{a.wrong}</td><td className="p-2">{a.blank}</td><td className={`p-2 ${a.passed ? 'ok' : 'bad'}`}>{a.passed ? 'Aprovado' : 'Abaixo'}</td><td><Del label="Excluir tentativa" onClick={() => set('attempts', (l) => l.filter((x) => x.id !== a.id))} /></td></tr>)}</tbody>
                </table>
              </div>
            </>
          ))}

          {/* ===================== FLASHCARDS & ADMIN ===================== */}
          {tab === 'cards' && <Flashcards errors={errors} onDone={(id) => { set('errorNotebook', (l) => l.map((e) => (e.id === id ? { ...e, status: 'reviewed' } : e))); activity(); }} />}
          {tab === 'admin' && admin && <><AdminPlus db={db} setDb={setDb} reminders={reminders} /><Admin me={user.id} notices={db.notices} setNotices={(f) => set('notices', f)} /></>}
          </>}
        </main>
      </div>
      {toast && <div role="status" className="on fixed bottom-20 md:bottom-6 right-4 z-30 rounded-xl px-4 py-2 text-sm font-semibold shadow-lg">{toast}</div>}
    </div>
  );
}

export default function Root() {
  return <Gate css={CSS}>{(user, profile) => <App user={user} profile={profile} />}</Gate>;
}
export { Root as App }; // o main.jsx importa { App }
