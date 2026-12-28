import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  CheckSquare,
  FileText,
  History,
  LayoutDashboard,
  Moon,
  Sun,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Award,
  Cloud,
  CloudOff,
  Loader2,
  Save,
  RotateCcw,
} from 'lucide-react';
import { supabase } from './supabaseClient';

const STATE_ID = 'meu-estudo-oab';

const INITIAL_DISCIPLINES = [
  {
    id: 'etica',
    name: 'Ética Profissional',
    highWeight: true,
    topics: [
      { id: 'et1', title: 'Atividade de Advocacia e Mandato', theory: false, questions: false },
      { id: 'et2', title: 'Direitos e Prerrogativas do Advogado', theory: false, questions: false },
      { id: 'et3', title: 'Incompatibilidades e Impedimentos', theory: false, questions: false },
      { id: 'et4', title: 'Infrações e Sanções Disciplinares', theory: false, questions: false },
      { id: 'et5', title: 'Honorários Advocatícios', theory: false, questions: false },
    ],
  },
  {
    id: 'constitucional',
    name: 'Direito Constitucional',
    highWeight: true,
    topics: [
      { id: 'co1', title: 'Direitos e Garantias Fundamentais', theory: false, questions: false },
      { id: 'co2', title: 'Organização do Estado e dos Poderes', theory: false, questions: false },
      { id: 'co3', title: 'Controle de Constitucionalidade', theory: false, questions: false },
      { id: 'co4', title: 'Remédios Constitucionais', theory: false, questions: false },
    ],
  },
  {
    id: 'civil',
    name: 'Direito Civil',
    highWeight: true,
    topics: [
      { id: 'ci1', title: 'Parte Geral (Pessoas, Bens e Negócio Jurídico)', theory: false, questions: false },
      { id: 'ci2', title: 'Obrigações e Contratos', theory: false, questions: false },
      { id: 'ci3', title: 'Responsabilidade Civil', theory: false, questions: false },
      { id: 'ci4', title: 'Direitos Reais, Família e Sucessões', theory: false, questions: false },
    ],
  },
  {
    id: 'proc-civil',
    name: 'Processo Civil',
    highWeight: true,
    topics: [
      { id: 'pc1', title: 'Jurisdição, Competência e Partes', theory: false, questions: false },
      { id: 'pc2', title: 'Tutelas Provisórias', theory: false, questions: false },
      { id: 'pc3', title: 'Procedimento Comum e Provas', theory: false, questions: false },
      { id: 'pc4', title: 'Recursos e Execução', theory: false, questions: false },
    ],
  },
  {
    id: 'penal',
    name: 'Direito Penal',
    highWeight: true,
    topics: [
      { id: 'pe1', title: 'Teoria Geral do Crime e Ilicitude', theory: false, questions: false },
      { id: 'pe2', title: 'Aplicação da Pena e Extinção da Punibilidade', theory: false, questions: false },
      { id: 'pe3', title: 'Crimes contra a Pessoa e o Patrimônio', theory: false, questions: false },
    ],
  },
  {
    id: 'proc-penal',
    name: 'Processo Penal',
    highWeight: true,
    topics: [
      { id: 'pp1', title: 'Inquérito Policial e Ação Penal', theory: false, questions: false },
      { id: 'pp2', title: 'Prisões Cautelares e Liberdade Provisória', theory: false, questions: false },
      { id: 'pp3', title: 'Procedimentos, Tribunal do Júri e Recursos', theory: false, questions: false },
    ],
  },
  {
    id: 'trabalho',
    name: 'Direito do Trabalho',
    highWeight: true,
    topics: [
      { id: 'tr1', title: 'Contrato de Trabalho e Jornada', theory: false, questions: false },
      { id: 'tr2', title: 'Remuneração, Férias e Adicionais', theory: false, questions: false },
      { id: 'tr3', title: 'Rescisão Contratual e Estabilidades', theory: false, questions: false },
    ],
  },
  {
    id: 'proc-trabalho',
    name: 'Processo do Trabalho',
    highWeight: true,
    topics: [
      { id: 'pt1', title: 'Organização da Justiça do Trabalho e Competência', theory: false, questions: false },
      { id: 'pt2', title: 'Audiência, Provas e Rito Sumaríssimo', theory: false, questions: false },
      { id: 'pt3', title: 'Recursos Trabalhistas e Execução', theory: false, questions: false },
    ],
  },
  {
    id: 'administrativo',
    name: 'Direito Administrativo',
    highWeight: true,
    topics: [
      { id: 'ad1', title: 'Princípios, Atos e Poderes Administrativos', theory: false, questions: false },
      { id: 'ad2', title: 'Licitações e Contratos (Lei 14.133)', theory: false, questions: false },
      { id: 'ad3', title: 'Agentes Públicos e Improbidade Administrativa', theory: false, questions: false },
    ],
  },
  {
    id: 'tributario',
    name: 'Direito Tributário',
    highWeight: false,
    topics: [
      { id: 'tb1', title: 'Limitações ao Poder de Tributar e Espécies', theory: false, questions: false },
      { id: 'tb2', title: 'Crédito Tributário (Suspensão, Extinção e Exclusão)', theory: false, questions: false },
    ],
  },
  {
    id: 'empresarial',
    name: 'Direito Empresarial',
    highWeight: false,
    topics: [
      { id: 'em1', title: 'Teoria da Empresa e Sociedades Empresárias', theory: false, questions: false },
      { id: 'em2', title: 'Títulos de Crédito e Recuperação Judicial/Falência', theory: false, questions: false },
    ],
  },
  {
    id: 'humanos',
    name: 'Direitos Humanos',
    highWeight: false,
    topics: [
      { id: 'dh1', title: 'Sistema Global e Interamericano de Proteção', theory: false, questions: false },
    ],
  },
  {
    id: 'eca',
    name: 'Estatuto da Criança e do Adolescente',
    highWeight: false,
    topics: [
      { id: 'ec1', title: 'Adoção, Guarda, Tutela e Ato Infracional', theory: false, questions: false },
    ],
  },
  {
    id: 'filosofia',
    name: 'Filosofia do Direito',
    highWeight: false,
    topics: [
      { id: 'fi1', title: 'Jusnaturalismo, Positivismo e Pós-Positivismo', theory: false, questions: false },
    ],
  },
  {
    id: 'ambiental',
    name: 'Direito Ambiental',
    highWeight: false,
    topics: [
      { id: 'am1', title: 'Licenciamento, SNUC e Responsabilidade Ambiental', theory: false, questions: false },
    ],
  },
  {
    id: 'consumidor',
    name: 'Direito do Consumidor',
    highWeight: false,
    topics: [
      { id: 'cs1', title: 'Responsabilidade pelo Fato e Vício do Produto/Serviço', theory: false, questions: false },
    ],
  },
  {
    id: 'previdenciario',
    name: 'Direito Previdenciário',
    highWeight: false,
    topics: [
      { id: 'pv1', title: 'Segurados, Dependentes e Benefícios do RGPS', theory: false, questions: false },
    ],
  },
  {
    id: 'financeiro',
    name: 'Direito Financeiro',
    highWeight: false,
    topics: [
      { id: 'fn1', title: 'Orçamento Público, PPA, LDO, LOA e LRF', theory: false, questions: false },
    ],
  },
  {
    id: 'eleitoral',
    name: 'Direito Eleitoral',
    highWeight: false,
    topics: [
      { id: 'el1', title: 'Elegibilidade, Inelegibilidade e Ações Eleitorais', theory: false, questions: false },
    ],
  },
];

const generateMockAnswerKey = (seed = 0) => {
  const letters = ['A', 'B', 'C', 'D'];
  return Array.from({ length: 80 }, (_, i) => letters[(i * 3 + seed) % 4]);
};

const INITIAL_EXAMS = [
  {
    id: 'exame-40',
    title: '40º Exame de Ordem (FGV)',
    year: '2024',
    color: 'Caderno Branco (Tipo 1)',
    totalQuestions: 80,
    answerKey: generateMockAnswerKey(1),
  },
  {
    id: 'exame-39',
    title: '39º Exame de Ordem (FGV)',
    year: '2023',
    color: 'Caderno Branco (Tipo 1)',
    totalQuestions: 80,
    answerKey: generateMockAnswerKey(2),
  },
];

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const [disciplines, setDisciplines] = useState(INITIAL_DISCIPLINES);
  const [exams, setExams] = useState(INITIAL_EXAMS);
  const [attempts, setAttempts] = useState([]);

  // Cloud sync states
  const [isLoaded, setIsLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState('loading'); // 'loading' | 'saved' | 'saving' | 'error'

  // UI states - Disciplines
  const [expandedDisciplines, setExpandedDisciplines] = useState({ etica: true });
  const [newDisciplineName, setNewDisciplineName] = useState('');
  const [newTopicInputs, setNewTopicInputs] = useState({});

  // UI states - Exams
  const [selectedExamId, setSelectedExamId] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [lastResult, setLastResult] = useState(null);
  const [showNewExamForm, setShowNewExamForm] = useState(false);
  const [newExamForm, setNewExamForm] = useState({
    title: '',
    year: new Date().getFullYear().toString(),
    color: 'Caderno Branco',
    totalQuestions: 80,
    answerKeyText: '',
  });

  // Load theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('oab_foco_theme');
    if (savedTheme === 'dark') setDarkMode(true);
  }, []);

  useEffect(() => {
    localStorage.setItem('oab_foco_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Load initial state from Supabase (fallback to localStorage)
  useEffect(() => {
    async function loadData() {
      try {
        setSyncStatus('loading');
        const { data, error } = await supabase
          .from('oab_state')
          .select('data')
          .eq('id', STATE_ID)
          .single();

        if (!error && data && data.data) {
          if (Array.isArray(data.data.disciplines)) setDisciplines(data.data.disciplines);
          if (Array.isArray(data.data.exams)) setExams(data.data.exams);
          if (Array.isArray(data.data.attempts)) setAttempts(data.data.attempts);
          setSyncStatus('saved');
        } else {
          // Fallback to localStorage if row does not exist yet
          const local = localStorage.getItem('oab_foco_data');
          if (local) {
            const parsed = JSON.parse(local);
            if (Array.isArray(parsed.disciplines)) setDisciplines(parsed.disciplines);
            if (Array.isArray(parsed.exams)) setExams(parsed.exams);
            if (Array.isArray(parsed.attempts)) setAttempts(parsed.attempts);
          }
          setSyncStatus('saved');
        }
      } catch (err) {
        console.error('Erro ao carregar do Supabase:', err);
        const local = localStorage.getItem('oab_foco_data');
        if (local) {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed.disciplines)) setDisciplines(parsed.disciplines);
          if (Array.isArray(parsed.exams)) setExams(parsed.exams);
          if (Array.isArray(parsed.attempts)) setAttempts(parsed.attempts);
        }
        setSyncStatus('error');
      } finally {
        setIsLoaded(true);
      }
    }
    loadData();
  }, []);

  // Save state to localStorage + Supabase whenever data changes
  useEffect(() => {
    if (!isLoaded) return;

    const payload = { disciplines, exams, attempts };
    localStorage.setItem('oab_foco_data', JSON.stringify(payload));

    setSyncStatus('saving');
    const timer = setTimeout(async () => {
      try {
        const { error } = await supabase.from('oab_state').upsert({
          id: STATE_ID,
          data: payload,
          updated_at: new Date().toISOString(),
        });
        if (error) {
          console.error('Erro ao salvar no Supabase:', error);
          setSyncStatus('error');
        } else {
          setSyncStatus('saved');
        }
      } catch (err) {
        console.error('Erro de rede ao salvar:', err);
        setSyncStatus('error');
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [disciplines, exams, attempts, isLoaded]);

  // Overall progress metrics
  const stats = useMemo(() => {
    let totalChecks = 0;
    let doneChecks = 0;
    let theoryDone = 0;
    let questionsDone = 0;
    let totalTopics = 0;

    disciplines.forEach((d) => {
      d.topics.forEach((t) => {
        totalTopics += 1;
        totalChecks += 2;
        if (t.theory) {
          doneChecks += 1;
          theoryDone += 1;
        }
        if (t.questions) {
          doneChecks += 1;
          questionsDone += 1;
        }
      });
    });

    const overallPercent = totalChecks > 0 ? Math.round((doneChecks / totalChecks) * 100) : 0;
    const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => a.correct)) : 0;
    const avgScore =
      attempts.length > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.correct, 0) / attempts.length)
        : 0;

    return {
      totalTopics,
      theoryDone,
      questionsDone,
      overallPercent,
      bestScore,
      avgScore,
    };
  }, [disciplines, attempts]);

  // Handlers - Disciplines
  const toggleExpand = (id) => {
    setExpandedDisciplines((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTopicCheck = (disciplineId, topicId, field) => {
    setDisciplines((prev) =>
      prev.map((d) =>
        d.id === disciplineId
          ? {
              ...d,
              topics: d.topics.map((t) =>
                t.id === topicId ? { ...t, [field]: !t[field] } : t
              ),
            }
          : d
      )
    );
  };

  const handleAddDiscipline = (e) => {
    e.preventDefault();
    const name = newDisciplineName.trim();
    if (!name) return;
    const newId = 'disc-' + Date.now();
    setDisciplines((prev) => [...prev, { id: newId, name, highWeight: false, topics: [] }]);
    setNewDisciplineName('');
    setExpandedDisciplines((prev) => ({ ...prev, [newId]: true }));
  };

  const handleDeleteDiscipline = (id) => {
    setDisciplines((prev) => prev.filter((d) => d.id !== id));
  };

  const handleAddTopic = (e, disciplineId) => {
    e.preventDefault();
    const title = (newTopicInputs[disciplineId] || '').trim();
    if (!title) return;
    setDisciplines((prev) =>
      prev.map((d) =>
        d.id === disciplineId
          ? {
              ...d,
              topics: [
                ...d.topics,
                { id: 'top-' + Date.now(), title, theory: false, questions: false },
              ],
            }
          : d
      )
    );
    setNewTopicInputs((prev) => ({ ...prev, [disciplineId]: '' }));
  };

  const handleDeleteTopic = (disciplineId, topicId) => {
    setDisciplines((prev) =>
      prev.map((d) =>
        d.id === disciplineId
          ? { ...d, topics: d.topics.filter((t) => t.id !== topicId) }
          : d
      )
    );
  };

  // Handlers - Exams
  const selectedExam = exams.find((e) => e.id === selectedExamId) || null;

  const handleStartExam = (examId) => {
    setSelectedExamId(examId);
    setUserAnswers({});
    setLastResult(null);
  };

  const handleSelectOption = (questionIndex, option) => {
    setUserAnswers((prev) => ({ ...prev, [questionIndex]: option }));
  };

  const handleGradeExam = () => {
    if (!selectedExam) return;
    let correct = 0;
    let wrong = 0;
    let blank = 0;
    const details = [];

    for (let i = 0; i < selectedExam.totalQuestions; i++) {
      const marked = userAnswers[i] || '';
      const official = selectedExam.answerKey[i] || '';
      let status = 'blank';
      if (!marked) {
        blank += 1;
      } else if (marked === official) {
        correct += 1;
        status = 'correct';
      } else {
        wrong += 1;
        status = 'wrong';
      }
      details.push({
        number: i + 1,
        marked: marked || '-',
        official: official || '-',
        status,
      });
    }

    const percent = Math.round((correct / selectedExam.totalQuestions) * 100);
    const passed = correct >= Math.ceil(selectedExam.totalQuestions * 0.5);

    const attempt = {
      id: 'att-' + Date.now(),
      examId: selectedExam.id,
      examTitle: selectedExam.title,
      date: new Date().toLocaleDateString('pt-BR'),
      total: selectedExam.totalQuestions,
      correct,
      wrong,
      blank,
      percent,
      passed,
    };

    setAttempts((prev) => [attempt, ...prev]);
    setLastResult({ ...attempt, details });
  };

  const handleCreateExam = (e) => {
    e.preventDefault();
    const title = newExamForm.title.trim();
    if (!title) return;
    const total = Math.max(1, Number(newExamForm.totalQuestions) || 80);

    // Parse letters A, B, C, D from pasted answer key text
    const cleaned = newExamForm.answerKeyText
      .toUpperCase()
      .replace(/[^ABCD]/g, '')
      .split('');

    const answerKey = Array.from({ length: total }, (_, i) => cleaned[i] || 'A');

    const newExam = {
      id: 'exam-' + Date.now(),
      title,
      year: newExamForm.year || '2026',
      color: newExamForm.color || 'Caderno Branco',
      totalQuestions: total,
      answerKey,
    };

    setExams((prev) => [newExam, ...prev]);
    setNewExamForm({
      title: '',
      year: new Date().getFullYear().toString(),
      color: 'Caderno Branco',
      totalQuestions: 80,
      answerKeyText: '',
    });
    setShowNewExamForm(false);
  };

  const handleDeleteExam = (examId) => {
    setExams((prev) => prev.filter((e) => e.id !== examId));
    if (selectedExamId === examId) {
      setSelectedExamId(null);
      setLastResult(null);
    }
  };

  // Theme helper classes
  const bgMain = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const bgCard = darkMode
    ? 'bg-slate-900 border-slate-800'
    : 'bg-white border-slate-200';
  const textMuted = darkMode ? 'text-slate-400' : 'text-slate-500';
  const borderSub = darkMode ? 'border-slate-800' : 'border-slate-200';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'disciplines', label: 'Disciplinas e Edital', icon: BookOpen },
    { id: 'exams', label: 'Provas Passadas', icon: FileText },
    { id: 'history', label: 'Histórico', icon: History },
  ];

  return (
    <div className={`min-h-screen transition-colors ${bgMain}`}>
      {/* Header */}
      <header className={`sticky top-0 z-20 border-b backdrop-blur ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'}`}>
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
              OAB
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">OAB Foco</h1>
              <p className={`text-xs ${textMuted}`}>1ª Fase • Estudos & Simulados</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Sync Status Badge */}
            <div
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                syncStatus === 'saved'
                  ? darkMode
                    ? 'bg-emerald-950/50 text-emerald-400 border-emerald-900'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : syncStatus === 'saving' || syncStatus === 'loading'
                  ? darkMode
                    ? 'bg-amber-950/50 text-amber-400 border-amber-900'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                  : darkMode
                  ? 'bg-rose-950/50 text-rose-400 border-rose-900'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {syncStatus === 'loading' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {syncStatus === 'saving' && <Save className="w-3.5 h-3.5 animate-pulse" />}
              {syncStatus === 'saved' && <Cloud className="w-3.5 h-3.5" />}
              {syncStatus === 'error' && <CloudOff className="w-3.5 h-3.5" />}
              <span>
                {syncStatus === 'loading' && 'Carregando...'}
                {syncStatus === 'saving' && 'Salvando...'}
                {syncStatus === 'saved' && 'Sincronizado'}
                {syncStatus === 'error' && 'Salvo local'}
              </span>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg border transition ${darkMode ? 'border-slate-700 hover:bg-slate-800 text-amber-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'}`}
              title="Alternar tema"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto pb-2 sm:pb-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition ${
                  active
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : `border-transparent ${textMuted} hover:text-indigo-500`
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* ================= DASHBOARD ================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <p className={`text-xs font-medium uppercase tracking-wider ${textMuted}`}>
                  Progresso do Edital
                </p>
                <p className="text-3xl font-bold mt-2 text-indigo-600">{stats.overallPercent}%</p>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all"
                    style={{ width: `${stats.overallPercent}%` }}
                  />
                </div>
              </div>

              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <p className={`text-xs font-medium uppercase tracking-wider ${textMuted}`}>
                  Teoria Concluída
                </p>
                <p className="text-3xl font-bold mt-2">
                  {stats.theoryDone}{' '}
                  <span className={`text-base font-normal ${textMuted}`}>/ {stats.totalTopics}</span>
                </p>
                <p className={`text-xs mt-2 ${textMuted}`}>Assuntos estudados</p>
              </div>

              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <p className={`text-xs font-medium uppercase tracking-wider ${textMuted}`}>
                  Questões Praticadas
                </p>
                <p className="text-3xl font-bold mt-2">
                  {stats.questionsDone}{' '}
                  <span className={`text-base font-normal ${textMuted}`}>/ {stats.totalTopics}</span>
                </p>
                <p className={`text-xs mt-2 ${textMuted}`}>Tópicos com exercícios</p>
              </div>

              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <p className={`text-xs font-medium uppercase tracking-wider ${textMuted}`}>
                  Melhor Nota (Simulados)
                </p>
                <p className="text-3xl font-bold mt-2 text-emerald-600">
                  {stats.bestScore}{' '}
                  <span className={`text-base font-normal ${textMuted}`}>acertos</span>
                </p>
                <p className={`text-xs mt-2 ${textMuted}`}>
                  Média: {stats.avgScore} • Meta de aprovação: 40
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* High Weight Disciplines */}
              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-indigo-600" />
                  Disciplinas de Maior Peso
                </h2>
                <div className="space-y-3">
                  {disciplines
                    .filter((d) => d.highWeight)
                    .map((d) => {
                      const total = d.topics.length * 2;
                      const done = d.topics.reduce(
                        (acc, t) => acc + (t.theory ? 1 : 0) + (t.questions ? 1 : 0),
                        0
                      );
                      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                      return (
                        <div key={d.id}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium">{d.name}</span>
                            <span className={textMuted}>{pct}%</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-indigo-500 h-full rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Recent Attempts */}
              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600" />
                  Últimos Simulados Realizados
                </h2>
                {attempts.length === 0 ? (
                  <div className={`text-center py-8 ${textMuted}`}>
                    <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">Você ainda não corrigiu nenhuma prova.</p>
                    <button
                      onClick={() => setActiveTab('exams')}
                      className="mt-3 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
                    >
                      Ir para Provas Passadas
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {attempts.slice(0, 5).map((a) => (
                      <div
                        key={a.id}
                        className={`p-3 rounded-xl border flex items-center justify-between ${borderSub}`}
                      >
                        <div>
                          <p className="font-medium text-sm">{a.examTitle}</p>
                          <p className={`text-xs ${textMuted}`}>{a.date}</p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              a.passed
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {a.correct}/{a.total} ({a.percent}%)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= DISCIPLINES ================= */}
        {activeTab === 'disciplines' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddDiscipline}
              className={`p-4 rounded-2xl border shadow-sm flex flex-col sm:flex-row gap-3 ${bgCard}`}
            >
              <input
                type="text"
                placeholder="Adicionar nova disciplina (ex.: Direito Digital)..."
                value={newDisciplineName}
                onChange={(e) => setNewDisciplineName(e.target.value)}
                className={`flex-1 px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300'
                }`}
              />
              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition"
              >
                <Plus className="w-4 h-4" />
                Adicionar Disciplina
              </button>
            </form>

            <div className="space-y-3">
              {disciplines.map((d) => {
                const isExpanded = !!expandedDisciplines[d.id];
                const total = d.topics.length * 2;
                const done = d.topics.reduce(
                  (acc, t) => acc + (t.theory ? 1 : 0) + (t.questions ? 1 : 0),
                  0
                );
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                return (
                  <div key={d.id} className={`rounded-2xl border shadow-sm overflow-hidden ${bgCard}`}>
                    <div
                      onClick={() => toggleExpand(d.id)}
                      className="p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-500/5 transition"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {isExpanded ? (
                          <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-sm sm:text-base truncate">
                              {d.name}
                            </h3>
                            {d.highWeight && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-semibold">
                                Alta Incidência
                              </span>
                            )}
                          </div>
                          <p className={`text-xs ${textMuted}`}>
                            {d.topics.length} assunto(s) • {pct}% concluído
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="hidden sm:block w-28 bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-600 h-full rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDiscipline(d.id);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition"
                          title="Excluir disciplina"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={`border-t px-4 py-3 space-y-3 ${borderSub}`}>
                        {d.topics.length === 0 ? (
                          <p className={`text-xs italic ${textMuted}`}>
                            Nenhum assunto cadastrado ainda.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {d.topics.map((t) => (
                              <div
                                key={t.id}
                                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl border ${borderSub}`}
                              >
                                <span className="text-sm font-medium">{t.title}</span>
                                <div className="flex items-center gap-4 shrink-0">
                                  <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={t.theory}
                                      onChange={() => toggleTopicCheck(d.id, t.id, 'theory')}
                                      className="w-4 h-4 rounded accent-indigo-600"
                                    />
                                    <span>Teoria</span>
                                  </label>

                                  <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={t.questions}
                                      onChange={() => toggleTopicCheck(d.id, t.id, 'questions')}
                                      className="w-4 h-4 rounded accent-emerald-600"
                                    />
                                    <span>Questões</span>
                                  </label>

                                  <button
                                    onClick={() => handleDeleteTopic(d.id, t.id)}
                                    className="p-1 text-slate-400 hover:text-rose-500 transition"
                                    title="Excluir assunto"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <form
                          onSubmit={(e) => handleAddTopic(e, d.id)}
                          className="flex gap-2 pt-2"
                        >
                          <input
                            type="text"
                            placeholder="Novo assunto para esta disciplina..."
                            value={newTopicInputs[d.id] || ''}
                            onChange={(e) =>
                              setNewTopicInputs((prev) => ({
                                ...prev,
                                [d.id]: e.target.value,
                              }))
                            }
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                              darkMode
                                ? 'bg-slate-800 border-slate-700 text-white'
                                : 'bg-white border-slate-300'
                            }`}
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition"
                          >
                            + Adicionar
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= EXAMS ================= */}
        {activeTab === 'exams' && (
          <div className="space-y-6">
            {!selectedExam ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-xl">Provas Passadas & Simulados</h2>
                    <p className={`text-sm ${textMuted}`}>
                      Escolha uma prova para preencher o cartão-resposta ou cadastre um novo gabarito.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowNewExamForm(!showNewExamForm)}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Nova Prova / Gabarito
                  </button>
                </div>

                {showNewExamForm && (
                  <form
                    onSubmit={handleCreateExam}
                    className={`p-5 rounded-2xl border shadow-sm space-y-4 ${bgCard}`}
                  >
                    <h3 className="font-semibold">Cadastrar Nova Prova</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Nome (ex.: 41º Exame OAB)"
                        value={newExamForm.title}
                        onChange={(e) => setNewExamForm({ ...newExamForm, title: e.target.value })}
                        className={`px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}
                      />
                      <input
                        type="text"
                        placeholder="Ano (ex.: 2024)"
                        value={newExamForm.year}
                        onChange={(e) => setNewExamForm({ ...newExamForm, year: e.target.value })}
                        className={`px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}
                      />
                      <input
                        type="text"
                        placeholder="Caderno (ex.: Branco)"
                        value={newExamForm.color}
                        onChange={(e) => setNewExamForm({ ...newExamForm, color: e.target.value })}
                        className={`px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}
                      />
                      <input
                        type="number"
                        min={1}
                        max={200}
                        placeholder="Qtd. questões"
                        value={newExamForm.totalQuestions}
                        onChange={(e) =>
                          setNewExamForm({ ...newExamForm, totalQuestions: e.target.value })
                        }
                        className={`px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-medium mb-1 ${textMuted}`}>
                        Gabarito Oficial (cole a sequência de letras A, B, C, D — espaços e números são ignorados automaticamente)
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Ex.: ABCDABCD..."
                        value={newExamForm.answerKeyText}
                        onChange={(e) =>
                          setNewExamForm({ ...newExamForm, answerKeyText: e.target.value })
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-sm font-mono ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowNewExamForm(false)}
                        className={`px-4 py-2 rounded-xl text-sm border ${borderSub}`}
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700"
                      >
                        Salvar Prova
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {exams.map((exam) => (
                    <div key={exam.id} className={`p-5 rounded-2xl border shadow-sm flex flex-col justify-between gap-4 ${bgCard}`}>
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h3 className="font-bold text-lg">{exam.title}</h3>
                          <p className={`text-xs mt-1 ${textMuted}`}>
                            {exam.year} • {exam.color} • {exam.totalQuestions} questões
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteExam(exam.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 transition"
                          title="Excluir prova"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => handleStartExam(exam.id)}
                        className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition"
                      >
                        Abrir Cartão-Resposta
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              /* Active Exam Answer Sheet */
              <div className="space-y-6">
                <div className={`p-4 rounded-2xl border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${bgCard}`}>
                  <div>
                    <button
                      onClick={() => {
                        setSelectedExamId(null);
                        setLastResult(null);
                      }}
                      className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline mb-1 inline-block"
                    >
                      ← Voltar para lista de provas
                    </button>
                    <h2 className="font-bold text-xl">{selectedExam.title}</h2>
                    <p className={`text-xs ${textMuted}`}>
                      {Object.keys(userAnswers).length} de {selectedExam.totalQuestions} questões marcadas
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setUserAnswers({});
                        setLastResult(null);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm ${borderSub}`}
                    >
                      <RotateCcw className="w-4 h-4" />
                      Limpar
                    </button>
                    <button
                      onClick={handleGradeExam}
                      className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Corrigir Prova
                    </button>
                  </div>
                </div>

                {/* Result Summary */}
                {lastResult && (
                  <div className={`p-5 rounded-2xl border shadow-sm space-y-4 ${bgCard}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${
                            lastResult.passed
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {lastResult.passed
                            ? 'APROVADO (≥ 50%)'
                            : 'NÃO ATINGIU A NOTA DE CORTE (< 50%)'}
                        </span>
                        <h3 className="text-2xl font-bold">
                          {lastResult.correct} acertos de {lastResult.total} ({lastResult.percent}%)
                        </h3>
                      </div>
                      <div className="flex gap-4 text-sm">
                        <div className="text-center">
                          <p className="font-bold text-emerald-600 text-lg">{lastResult.correct}</p>
                          <p className={`text-xs ${textMuted}`}>Acertos</p>
                        </div>
                        <div className="text-center">
                          <p className="font-bold text-rose-600 text-lg">{lastResult.wrong}</p>
                          <p className={`text-xs ${textMuted}`}>Erros</p>
                        </div>
                        <div className="text-center">
                          <p className="font-bold text-slate-400 text-lg">{lastResult.blank}</p>
                          <p className={`text-xs ${textMuted}`}>Em branco</p>
                        </div>
                      </div>
                    </div>

                    <div className="max-h-72 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      {lastResult.details.map((item) => (
                        <div
                          key={item.number}
                          className={`p-2 rounded-lg border text-xs flex items-center justify-between ${
                            item.status === 'correct'
                              ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/30'
                              : item.status === 'wrong'
                              ? 'border-rose-300 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/30'
                              : borderSub
                          }`}
                        >
                          <span className="font-bold">Q{item.number}</span>
                          <span>
                            {item.marked} / <strong>{item.official}</strong>
                          </span>
                          {item.status === 'correct' && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                          {item.status === 'wrong' && (
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          )}
                          {item.status === 'blank' && (
                            <MinusCircle className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Answer Sheet Grid */}
                <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {Array.from({ length: selectedExam.totalQuestions }, (_, i) => (
                      <div
                        key={i}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${borderSub}`}
                      >
                        <span className="font-bold text-xs w-7">{String(i + 1).padStart(2, '0')}</span>
                        <div className="flex gap-1.5">
                          {['A', 'B', 'C', 'D'].map((opt) => {
                            const selected = userAnswers[i] === opt;
                            return (
                              <button
                                key={opt}
                                onClick={() => handleSelectOption(i, opt)}
                                className={`w-7 h-7 rounded-full text-xs font-semibold transition border ${
                                  selected
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : darkMode
                                    ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                                    : 'border-slate-300 hover:bg-slate-100 text-slate-700'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= HISTORY ================= */}
        {activeTab === 'history' && (
          <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
            <h2 className="font-bold text-xl mb-4">Histórico de Desempenho</h2>
            {attempts.length === 0 ? (
              <p className={`text-sm ${textMuted}`}>
                Nenhuma tentativa registrada ainda. Realize e corrija uma prova na aba "Provas Passadas".
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className={`border-b ${borderSub} ${textMuted} text-xs uppercase`}>
                      <th className="py-3 pr-4">Prova</th>
                      <th className="py-3 px-4">Data</th>
                      <th className="py-3 px-4">Acertos</th>
                      <th className="py-3 px-4">Erros</th>
                      <th className="py-3 px-4">Em branco</th>
                      <th className="py-3 pl-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((a) => (
                      <tr key={a.id} className={`border-b last:border-0 ${borderSub}`}>
                        <td className="py-3 pr-4 font-medium">{a.examTitle}</td>
                        <td className={`py-3 px-4 ${textMuted}`}>{a.date}</td>
                        <td className="py-3 px-4 font-semibold text-emerald-600">
                          {a.correct}/{a.total} ({a.percent}%)
                        </td>
                        <td className="py-3 px-4 text-rose-600">{a.wrong}</td>
                        <td className={`py-3 px-4 ${textMuted}`}>{a.blank}</td>
                        <td className="py-3 pl-4 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              a.passed
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {a.passed ? 'Aprovado' : 'Abaixo'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
