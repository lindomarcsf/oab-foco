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
  Timer,
  Play,
  Pause,
  Calendar,
  AlertCircle,
  Flame,
  Target,
  Bell,
  HelpCircle,
  Zap,
} from 'lucide-react';
import { supabase } from './supabaseClient';

const STATE_ID = 'meu-estudo-oab';

const DAYS_OF_WEEK = [
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
  'Domingo',
];

const DEFAULT_FGV_RANGES = [
  { discipline: 'Ética Profissional', start: 1, end: 8 },
  { discipline: 'Filosofia do Direito', start: 9, end: 10 },
  { discipline: 'Direito Constitucional', start: 11, end: 16 },
  { discipline: 'Direitos Humanos', start: 17, end: 18 },
  { discipline: 'Direito Eleitoral', start: 19, end: 20 },
  { discipline: 'Direito Financeiro', start: 21, end: 22 },
  { discipline: 'Direito Tributário', start: 23, end: 27 },
  { discipline: 'Direito Administrativo', start: 28, end: 32 },
  { discipline: 'Direito Ambiental', start: 33, end: 34 },
  { discipline: 'Direito Civil', start: 35, end: 40 },
  { discipline: 'Estatuto da Criança e do Adolescente', start: 41, end: 42 },
  { discipline: 'Direito do Consumidor', start: 43, end: 44 },
  { discipline: 'Direito Empresarial', start: 45, end: 48 },
  { discipline: 'Processo Civil', start: 49, end: 54 },
  { discipline: 'Direito Penal', start: 55, end: 60 },
  { discipline: 'Processo Penal', start: 61, end: 66 },
  { discipline: 'Direito do Trabalho', start: 67, end: 71 },
  { discipline: 'Processo do Trabalho', start: 72, end: 76 },
  { discipline: 'Direito Previdenciário', start: 77, end: 80 },
];

const INITIAL_DISCIPLINES = [
  {
    id: 'etica',
    name: 'Ética Profissional',
    highWeight: true,
    topics: [
      { id: 'et1', title: 'Atividade de Advocacia e Mandato', theory: false, questions: false, reviews: null },
      { id: 'et2', title: 'Direitos e Prerrogativas do Advogado', theory: false, questions: false, reviews: null },
      { id: 'et3', title: 'Incompatibilidades e Impedimentos', theory: false, questions: false, reviews: null },
      { id: 'et4', title: 'Infrações e Sanções Disciplinares', theory: false, questions: false, reviews: null },
      { id: 'et5', title: 'Honorários Advocatícios', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'constitucional',
    name: 'Direito Constitucional',
    highWeight: true,
    topics: [
      { id: 'co1', title: 'Direitos e Garantias Fundamentais', theory: false, questions: false, reviews: null },
      { id: 'co2', title: 'Organização do Estado e dos Poderes', theory: false, questions: false, reviews: null },
      { id: 'co3', title: 'Controle de Constitucionalidade', theory: false, questions: false, reviews: null },
      { id: 'co4', title: 'Remédios Constitucionais', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'civil',
    name: 'Direito Civil',
    highWeight: true,
    topics: [
      { id: 'ci1', title: 'Parte Geral (Pessoas, Bens e Negócio Jurídico)', theory: false, questions: false, reviews: null },
      { id: 'ci2', title: 'Obrigações e Contratos', theory: false, questions: false, reviews: null },
      { id: 'ci3', title: 'Responsabilidade Civil', theory: false, questions: false, reviews: null },
      { id: 'ci4', title: 'Direitos Reais, Família e Sucessões', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'proc-civil',
    name: 'Processo Civil',
    highWeight: true,
    topics: [
      { id: 'pc1', title: 'Jurisdição, Competência e Partes', theory: false, questions: false, reviews: null },
      { id: 'pc2', title: 'Tutelas Provisórias', theory: false, questions: false, reviews: null },
      { id: 'pc3', title: 'Procedimento Comum e Provas', theory: false, questions: false, reviews: null },
      { id: 'pc4', title: 'Recursos e Execução', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'penal',
    name: 'Direito Penal',
    highWeight: true,
    topics: [
      { id: 'pe1', title: 'Teoria Geral do Crime e Ilicitude', theory: false, questions: false, reviews: null },
      { id: 'pe2', title: 'Aplicação da Pena e Extinção da Punibilidade', theory: false, questions: false, reviews: null },
      { id: 'pe3', title: 'Crimes contra a Pessoa e o Patrimônio', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'proc-penal',
    name: 'Processo Penal',
    highWeight: true,
    topics: [
      { id: 'pp1', title: 'Inquérito Policial e Ação Penal', theory: false, questions: false, reviews: null },
      { id: 'pp2', title: 'Prisões Cautelares e Liberdade Provisória', theory: false, questions: false, reviews: null },
      { id: 'pp3', title: 'Procedimentos, Tribunal do Júri e Recursos', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'trabalho',
    name: 'Direito do Trabalho',
    highWeight: true,
    topics: [
      { id: 'tr1', title: 'Contrato de Trabalho e Jornada', theory: false, questions: false, reviews: null },
      { id: 'tr2', title: 'Remuneração, Férias e Adicionais', theory: false, questions: false, reviews: null },
      { id: 'tr3', title: 'Rescisão Contratual e Estabilidades', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'proc-trabalho',
    name: 'Processo do Trabalho',
    highWeight: true,
    topics: [
      { id: 'pt1', title: 'Organização da Justiça do Trabalho e Competência', theory: false, questions: false, reviews: null },
      { id: 'pt2', title: 'Audiência, Provas e Rito Sumaríssimo', theory: false, questions: false, reviews: null },
      { id: 'pt3', title: 'Recursos Trabalhistas e Execução', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'administrativo',
    name: 'Direito Administrativo',
    highWeight: true,
    topics: [
      { id: 'ad1', title: 'Princípios, Atos e Poderes Administrativos', theory: false, questions: false, reviews: null },
      { id: 'ad2', title: 'Licitações e Contratos (Lei 14.133)', theory: false, questions: false, reviews: null },
      { id: 'ad3', title: 'Agentes Públicos e Improbidade Administrativa', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'tributario',
    name: 'Direito Tributário',
    highWeight: false,
    topics: [
      { id: 'tb1', title: 'Limitações ao Poder de Tributar e Espécies', theory: false, questions: false, reviews: null },
      { id: 'tb2', title: 'Crédito Tributário (Suspensão, Extinção e Exclusão)', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'empresarial',
    name: 'Direito Empresarial',
    highWeight: false,
    topics: [
      { id: 'em1', title: 'Teoria da Empresa e Sociedades Empresárias', theory: false, questions: false, reviews: null },
      { id: 'em2', title: 'Títulos de Crédito e Recuperação Judicial/Falência', theory: false, questions: false, reviews: null },
    ],
  },
  {
    id: 'humanos',
    name: 'Direitos Humanos',
    highWeight: false,
    topics: [{ id: 'dh1', title: 'Sistema Global e Interamericano de Proteção', theory: false, questions: false, reviews: null }],
  },
  {
    id: 'eca',
    name: 'Estatuto da Criança e do Adolescente',
    highWeight: false,
    topics: [{ id: 'ec1', title: 'Adoção, Guarda, Tutela e Ato Infracional', theory: false, questions: false, reviews: null }],
  },
  {
    id: 'filosofia',
    name: 'Filosofia do Direito',
    highWeight: false,
    topics: [{ id: 'fi1', title: 'Jusnaturalismo, Positivismo e Pós-Positivismo', theory: false, questions: false, reviews: null }],
  },
  {
    id: 'ambiental',
    name: 'Direito Ambiental',
    highWeight: false,
    topics: [{ id: 'am1', title: 'Licenciamento, SNUC e Responsabilidade Ambiental', theory: false, questions: false, reviews: null }],
  },
  {
    id: 'consumidor',
    name: 'Direito do Consumidor',
    highWeight: false,
    topics: [{ id: 'cs1', title: 'Responsabilidade pelo Fato e Vício do Produto/Serviço', theory: false, questions: false, reviews: null }],
  },
  {
    id: 'previdenciario',
    name: 'Direito Previdenciário',
    highWeight: false,
    topics: [{ id: 'pv1', title: 'Segurados, Dependentes e Benefícios do RGPS', theory: false, questions: false, reviews: null }],
  },
  {
    id: 'financeiro',
    name: 'Direito Financeiro',
    highWeight: false,
    topics: [{ id: 'fn1', title: 'Orçamento Público, PPA, LDO, LOA e LRF', theory: false, questions: false, reviews: null }],
  },
  {
    id: 'eleitoral',
    name: 'Direito Eleitoral',
    highWeight: false,
    topics: [{ id: 'el1', title: 'Elegibilidade, Inelegibilidade e Ações Eleitorais', theory: false, questions: false, reviews: null }],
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
    ranges: DEFAULT_FGV_RANGES,
  },
  {
    id: 'exame-39',
    title: '39º Exame de Ordem (FGV)',
    year: '2023',
    color: 'Caderno Branco (Tipo 1)',
    totalQuestions: 80,
    answerKey: generateMockAnswerKey(2),
    ranges: DEFAULT_FGV_RANGES,
  },
];

const INITIAL_SCHEDULE = {
  Segunda: [],
  Terça: [],
  Quarta: [],
  Quinta: [],
  Sexta: [],
  Sábado: [],
  Domingo: [],
};

const INITIAL_QUESTIONS_BANK = [
  {
    id: 'qb-1',
    discipline: 'Ética Profissional',
    topic: 'Direitos e Prerrogativas do Advogado',
    statement:
      'Segundo o Estatuto da Advocacia (Lei 8.906/94), é direito do advogado comunicar-se com seus clientes, pessoal e reservadamente, mesmo sem procuração, quando estes se acharem presos:',
    options: {
      A: 'Somente com autorização judicial prévia.',
      B: 'Apenas se não forem considerados incomunicáveis.',
      C: 'Mesmo sem procuração e ainda que considerados incomunicáveis.',
      D: 'Apenas em dias úteis e durante o horário comercial.',
    },
    correct: 'C',
    comment: 'Art. 7º, inciso III, da Lei 8.906/94 (Estatuto da OAB).',
  },
];

const todayISO = () => new Date().toISOString().split('T')[0];

const addDaysISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

const formatDateBR = (iso) => {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

const getDisciplineForQuestion = (ranges, qNumber) => {
  const list = Array.isArray(ranges) && ranges.length > 0 ? ranges : DEFAULT_FGV_RANGES;
  const found = list.find((r) => qNumber >= Number(r.start) && qNumber <= Number(r.end));
  return found ? found.discipline : 'Geral';
};

export function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Core persisted states
  const [disciplines, setDisciplines] = useState(INITIAL_DISCIPLINES);
  const [exams, setExams] = useState(INITIAL_EXAMS);
  const [attempts, setAttempts] = useState([]);
  const [errorNotebook, setErrorNotebook] = useState([]);
  const [schedule, setSchedule] = useState(INITIAL_SCHEDULE);
  const [questionBank, setQuestionBank] = useState(INITIAL_QUESTIONS_BANK);
  const [studyStats, setStudyStats] = useState({
    streak: 0,
    lastStudyDate: '',
    dailyGoal: 2,
    todayCount: 0,
    todayDate: todayISO(),
  });

  // Cloud sync states
  const [isLoaded, setIsLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState('loading');

  // Timer states (unified: 'exam' = 5h, 'study' = 25m)
  const [timerMode, setTimerMode] = useState('exam');
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600);
  const [timerRunning, setTimerRunning] = useState(false);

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
    ranges: DEFAULT_FGV_RANGES.map((r) => ({ ...r })),
  });

  // UI states - Schedule
  const [scheduleForm, setScheduleForm] = useState({
    day: 'Segunda',
    discipline: 'Ética Profissional',
    period: 'Noite',
  });

  // UI states - Error Notebook
  const [errorFilter, setErrorFilter] = useState('all'); // 'all' | 'pending' | 'reviewed'

  // UI states - Question Bank & Quick Quiz
  const [newQuestionForm, setNewQuestionForm] = useState({
    discipline: 'Ética Profissional',
    topic: '',
    statement: '',
    A: '',
    B: '',
    C: '',
    D: '',
    correct: 'A',
    comment: '',
  });
  const [showNewQuestionForm, setShowNewQuestionForm] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quickQuiz, setQuickQuiz] = useState(null);

  // Load theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('oab_foco_theme');
    if (savedTheme === 'dark') setDarkMode(true);
  }, []);

  useEffect(() => {
    localStorage.setItem('oab_foco_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Countdown timer effect
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const switchTimerMode = (mode) => {
    setTimerRunning(false);
    setTimerMode(mode);
    setSecondsLeft(mode === 'exam' ? 5 * 3600 : 25 * 60);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setSecondsLeft(timerMode === 'exam' ? 5 * 3600 : 25 * 60);
  };

  const formatTimer = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const timerWarning =
    timerMode === 'exam' && secondsLeft <= 15 * 60
      ? 'text-rose-600 animate-pulse'
      : timerMode === 'exam' && secondsLeft <= 60 * 60
      ? 'text-amber-500'
      : '';

  // Register daily activity (Streak + Daily Goal)
  const registerActivity = (amount = 1) => {
    const today = todayISO();
    const yesterday = addDaysISO(-1);
    setStudyStats((prev) => {
      const sameDay = prev.todayDate === today;
      const newTodayCount = sameDay ? prev.todayCount + amount : amount;
      let newStreak = prev.streak;
      if (prev.lastStudyDate !== today) {
        newStreak = prev.lastStudyDate === yesterday ? prev.streak + 1 : 1;
      }
      return {
        ...prev,
        streak: newStreak,
        lastStudyDate: today,
        todayCount: newTodayCount,
        todayDate: today,
      };
    });
  };

  // Load state from Supabase (fallback to localStorage)
  useEffect(() => {
    async function loadData() {
      const applyData = (payload) => {
        if (Array.isArray(payload.disciplines)) setDisciplines(payload.disciplines);
        if (Array.isArray(payload.exams)) setExams(payload.exams);
        if (Array.isArray(payload.attempts)) setAttempts(payload.attempts);
        if (Array.isArray(payload.errorNotebook)) setErrorNotebook(payload.errorNotebook);
        if (payload.schedule && typeof payload.schedule === 'object') setSchedule(payload.schedule);
        if (Array.isArray(payload.questionBank)) setQuestionBank(payload.questionBank);
        if (payload.studyStats && typeof payload.studyStats === 'object') {
          const today = todayISO();
          setStudyStats({
            ...payload.studyStats,
            todayCount: payload.studyStats.todayDate === today ? payload.studyStats.todayCount : 0,
            todayDate: today,
          });
        }
      };

      try {
        setSyncStatus('loading');
        const { data, error } = await supabase
          .from('oab_state')
          .select('data')
          .eq('id', STATE_ID)
          .single();

        if (!error && data && data.data) {
          applyData(data.data);
          setSyncStatus('saved');
        } else {
          const local = localStorage.getItem('oab_foco_data');
          if (local) applyData(JSON.parse(local));
          setSyncStatus('saved');
        }
      } catch (err) {
        console.error('Erro ao carregar do Supabase:', err);
        const local = localStorage.getItem('oab_foco_data');
        if (local) applyData(JSON.parse(local));
        setSyncStatus('error');
      } finally {
        setIsLoaded(true);
      }
    }
    loadData();
  }, []);

  // Save state to localStorage + Supabase
  useEffect(() => {
    if (!isLoaded) return;

    const payload = {
      disciplines,
      exams,
      attempts,
      errorNotebook,
      schedule,
      questionBank,
      studyStats,
    };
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
  }, [disciplines, exams, attempts, errorNotebook, schedule, questionBank, studyStats, isLoaded]);

  // Overall stats & Spaced Repetition due today
  const stats = useMemo(() => {
    let totalChecks = 0;
    let doneChecks = 0;
    let theoryDone = 0;
    let questionsDone = 0;
    let totalTopics = 0;
    const dueReviews = [];
    const today = todayISO();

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
        if (t.reviews) {
          ['r1', 'r7', 'r30'].forEach((stage) => {
            const rev = t.reviews[stage];
            if (rev && !rev.done && rev.date <= today) {
              dueReviews.push({
                disciplineId: d.id,
                disciplineName: d.name,
                topicId: t.id,
                topicTitle: t.title,
                stage,
                stageLabel: stage === 'r1' ? '1 dia' : stage === 'r7' ? '7 dias' : '30 dias',
                date: rev.date,
              });
            }
          });
        }
      });
    });

    const overallPercent = totalChecks > 0 ? Math.round((doneChecks / totalChecks) * 100) : 0;
    const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => a.correct)) : 0;
    const avgScore =
      attempts.length > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.correct, 0) / attempts.length)
        : 0;
    const pendingErrors = errorNotebook.filter((e) => e.status === 'pending').length;

    return {
      totalTopics,
      theoryDone,
      questionsDone,
      overallPercent,
      bestScore,
      avgScore,
      dueReviews,
      pendingErrors,
    };
  }, [disciplines, attempts, errorNotebook]);

  // Handlers - Disciplines & Spaced Repetition
  const toggleExpand = (id) => {
    setExpandedDisciplines((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTopicCheck = (disciplineId, topicId, field) => {
    let becameDone = false;
    setDisciplines((prev) =>
      prev.map((d) =>
        d.id === disciplineId
          ? {
              ...d,
              topics: d.topics.map((t) => {
                if (t.id !== topicId) return t;
                const nextVal = !t[field];
                if (nextVal) becameDone = true;
                let reviews = t.reviews || null;
                if (field === 'theory') {
                  if (nextVal) {
                    reviews = {
                      r1: { date: addDaysISO(1), done: false },
                      r7: { date: addDaysISO(7), done: false },
                      r30: { date: addDaysISO(30), done: false },
                    };
                  } else {
                    reviews = null;
                  }
                }
                return { ...t, [field]: nextVal, reviews };
              }),
            }
          : d
      )
    );
    if (becameDone) registerActivity(1);
  };

  const markReviewDone = (disciplineId, topicId, stage) => {
    setDisciplines((prev) =>
      prev.map((d) =>
        d.id === disciplineId
          ? {
              ...d,
              topics: d.topics.map((t) => {
                if (t.id !== topicId || !t.reviews) return t;
                return {
                  ...t,
                  reviews: {
                    ...t.reviews,
                    [stage]: { ...t.reviews[stage], done: true },
                  },
                };
              }),
            }
          : d
      )
    );
    registerActivity(1);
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
                { id: 'top-' + Date.now(), title, theory: false, questions: false, reviews: null },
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

  // Handlers - Exams & Discipline Breakdown + Auto Error Notebook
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
    const byDiscipline = {};
    const newErrors = [];

    for (let i = 0; i < selectedExam.totalQuestions; i++) {
      const qNumber = i + 1;
      const marked = userAnswers[i] || '';
      const official = selectedExam.answerKey[i] || '';
      const disciplineName = getDisciplineForQuestion(selectedExam.ranges, qNumber);

      if (!byDiscipline[disciplineName]) {
        byDiscipline[disciplineName] = { discipline: disciplineName, total: 0, correct: 0, wrong: 0 };
      }
      byDiscipline[disciplineName].total += 1;

      let status = 'blank';
      if (!marked) {
        blank += 1;
      } else if (marked === official) {
        correct += 1;
        byDiscipline[disciplineName].correct += 1;
        status = 'correct';
      } else {
        wrong += 1;
        byDiscipline[disciplineName].wrong += 1;
        status = 'wrong';
        newErrors.push({
          id: `err-${Date.now()}-${qNumber}`,
          examTitle: selectedExam.title,
          questionNumber: qNumber,
          discipline: disciplineName,
          marked,
          official,
          reason: '',
          article: '',
          status: 'pending',
          date: formatDateBR(todayISO()),
        });
      }

      details.push({
        number: qNumber,
        discipline: disciplineName,
        marked: marked || '-',
        official: official || '-',
        status,
      });
    }

    const percent = Math.round((correct / selectedExam.totalQuestions) * 100);
    const passed = correct >= Math.ceil(selectedExam.totalQuestions * 0.5);
    const disciplineStats = Object.values(byDiscipline).sort((a, b) => {
      const pctA = a.total ? a.correct / a.total : 0;
      const pctB = b.total ? b.correct / b.total : 0;
      return pctA - pctB;
    });

    const attempt = {
      id: 'att-' + Date.now(),
      examId: selectedExam.id,
      examTitle: selectedExam.title,
      date: formatDateBR(todayISO()),
      total: selectedExam.totalQuestions,
      correct,
      wrong,
      blank,
      percent,
      passed,
    };

    setAttempts((prev) => [attempt, ...prev]);
    if (newErrors.length > 0) {
      setErrorNotebook((prev) => [...newErrors, ...prev]);
    }
    setLastResult({ ...attempt, details, disciplineStats });
    registerActivity(2);
  };

  const handleCreateExam = (e) => {
    e.preventDefault();
    const title = newExamForm.title.trim();
    if (!title) return;
    const total = Math.max(1, Number(newExamForm.totalQuestions) || 80);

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
      ranges: newExamForm.ranges,
    };

    setExams((prev) => [newExam, ...prev]);
    setNewExamForm({
      title: '',
      year: new Date().getFullYear().toString(),
      color: 'Caderno Branco',
      totalQuestions: 80,
      answerKeyText: '',
      ranges: DEFAULT_FGV_RANGES.map((r) => ({ ...r })),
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

  // Handlers - Error Notebook
  const updateErrorItem = (id, field, value) => {
    setErrorNotebook((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const deleteErrorItem = (id) => {
    setErrorNotebook((prev) => prev.filter((item) => item.id !== id));
  };

  // Handlers - Schedule
  const handleAddScheduleItem = (e) => {
    e.preventDefault();
    const { day, discipline, period } = scheduleForm;
    setSchedule((prev) => ({
      ...prev,
      [day]: [
        ...(prev[day] || []),
        { id: 'sch-' + Date.now(), discipline, period, done: false },
      ],
    }));
  };

  const toggleScheduleItem = (day, id) => {
    let becameDone = false;
    setSchedule((prev) => ({
      ...prev,
      [day]: (prev[day] || []).map((item) => {
        if (item.id !== id) return item;
        if (!item.done) becameDone = true;
        return { ...item, done: !item.done };
      }),
    }));
    if (becameDone) registerActivity(1);
  };

  const deleteScheduleItem = (day, id) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: (prev[day] || []).filter((item) => item.id !== id),
    }));
  };

  // Handlers - Question Bank & Quick Quiz
  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!newQuestionForm.statement.trim()) return;
    const item = {
      id: 'qb-' + Date.now(),
      discipline: newQuestionForm.discipline,
      topic: newQuestionForm.topic.trim() || 'Geral',
      statement: newQuestionForm.statement.trim(),
      options: {
        A: newQuestionForm.A.trim() || 'Alternativa A',
        B: newQuestionForm.B.trim() || 'Alternativa B',
        C: newQuestionForm.C.trim() || 'Alternativa C',
        D: newQuestionForm.D.trim() || 'Alternativa D',
      },
      correct: newQuestionForm.correct,
      comment: newQuestionForm.comment.trim(),
    };
    setQuestionBank((prev) => [item, ...prev]);
    setNewQuestionForm({
      ...newQuestionForm,
      topic: '',
      statement: '',
      A: '',
      B: '',
      C: '',
      D: '',
      comment: '',
    });
    setShowNewQuestionForm(false);
  };

  const startQuickQuiz = (count) => {
    const shuffled = [...questionBank].sort(() => Math.random() - 0.5).slice(0, count);
    setQuickQuiz({ questions: shuffled, answers: {}, finished: false });
  };

  // Theme helper classes
  const bgMain = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const bgCard = darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const textMuted = darkMode ? 'text-slate-400' : 'text-slate-500';
  const borderSub = darkMode ? 'border-slate-800' : 'border-slate-200';
  const inputCls = darkMode
    ? 'bg-slate-800 border-slate-700 text-white'
    : 'bg-white border-slate-300 text-slate-900';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'disciplines', label: 'Disciplinas', icon: BookOpen },
    { id: 'schedule', label: 'Cronograma', icon: Calendar },
    { id: 'exams', label: 'Provas & Simulados', icon: FileText },
    { id: 'errors', label: `Caderno de Erros${stats.pendingErrors > 0 ? ` (${stats.pendingErrors})` : ''}`, icon: AlertCircle },
    { id: 'questions', label: 'Questões', icon: HelpCircle },
    { id: 'history', label: 'Histórico', icon: History },
  ];

  const filteredErrors = errorNotebook.filter((item) => {
    if (errorFilter === 'pending') return item.status === 'pending';
    if (errorFilter === 'reviewed') return item.status === 'reviewed';
    return true;
  });

  return (
    <div className={`min-h-screen transition-colors ${bgMain}`}>
      {/* Header */}
      <header className={`sticky top-0 z-20 border-b backdrop-blur ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'}`}>
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
              OAB
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">OAB Foco</h1>
              <p className={`text-xs ${textMuted}`}>1ª Fase • Plataforma Completa</p>
            </div>
          </div>

          {/* Unified Floating Timer */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${borderSub}`}>
            <Timer className="w-4 h-4 text-indigo-500" />
            <select
              value={timerMode}
              onChange={(e) => switchTimerMode(e.target.value)}
              className="bg-transparent font-medium focus:outline-none cursor-pointer"
            >
              <option value="exam" className="text-slate-900">Prova (5h)</option>
              <option value="study" className="text-slate-900">Estudo (25m)</option>
            </select>
            <span className={`font-mono font-bold text-sm px-1.5 ${timerWarning}`}>
              {formatTimer(secondsLeft)}
            </span>
            <button
              onClick={() => setTimerRunning(!timerRunning)}
              className="p-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              title={timerRunning ? 'Pausar' : 'Iniciar'}
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={resetTimer}
              className={`p-1 rounded-lg border ${borderSub} hover:bg-slate-500/10`}
              title="Zerar cronômetro"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Streak badge */}
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${darkMode ? 'bg-orange-950/50 text-orange-400 border-orange-900' : 'bg-orange-50 text-orange-600 border-orange-200'}`}>
              <Flame className="w-3.5 h-3.5" />
              <span>{studyStats.streak}d</span>
            </div>

            {/* Sync badge */}
            <div
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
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
        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap transition ${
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
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* ================= DASHBOARD ================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <p className={`text-xs font-medium uppercase tracking-wider ${textMuted}`}>Progresso do Edital</p>
                <p className="text-3xl font-bold mt-2 text-indigo-600">{stats.overallPercent}%</p>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                  <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${stats.overallPercent}%` }} />
                </div>
              </div>

              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <div className="flex justify-between items-start">
                  <p className={`text-xs font-medium uppercase tracking-wider ${textMuted}`}>Meta Diária</p>
                  <Target className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-3xl font-bold mt-2">
                  {studyStats.todayCount}{' '}
                  <span className={`text-base font-normal ${textMuted}`}>/ {studyStats.dailyGoal}</span>
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs ${textMuted}`}>Alterar meta:</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={studyStats.dailyGoal}
                    onChange={(e) =>
                      setStudyStats((prev) => ({ ...prev, dailyGoal: Math.max(1, Number(e.target.value) || 1) }))
                    }
                    className={`w-14 px-2 py-0.5 text-xs rounded border ${inputCls}`}
                  />
                </div>
              </div>

              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <div className="flex justify-between items-start">
                  <p className={`text-xs font-medium uppercase tracking-wider ${textMuted}`}>Revisões Pendentes</p>
                  <Bell className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-3xl font-bold mt-2 text-amber-500">{stats.dueReviews.length}</p>
                <p className={`text-xs mt-2 ${textMuted}`}>Ciclo 1 / 7 / 30 dias</p>
              </div>

              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <p className={`text-xs font-medium uppercase tracking-wider ${textMuted}`}>Melhor Nota (Simulados)</p>
                <p className="text-3xl font-bold mt-2 text-emerald-600">
                  {stats.bestScore} <span className={`text-base font-normal ${textMuted}`}>acertos</span>
                </p>
                <p className={`text-xs mt-2 ${textMuted}`}>Média: {stats.avgScore} • Corte: 40</p>
              </div>
            </div>

            {/* Spaced Repetition Reminders Card */}
            <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
              <h2 className="font-bold text-lg mb-3 flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-500" />
                Lembretes de Revisão de Hoje (1 / 7 / 30 dias)
              </h2>
              {stats.dueReviews.length === 0 ? (
                <p className={`text-sm ${textMuted}`}>
                  Nenhuma revisão atrasada ou para hoje! Ao marcar o checkbox de <strong>Teoria</strong> em um assunto, o app agenda automaticamente as revisões de 1, 7 e 30 dias.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {stats.dueReviews.map((rev) => (
                    <div key={`${rev.topicId}-${rev.stage}`} className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 ${borderSub}`}>
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          Revisão de {rev.stageLabel} • {formatDateBR(rev.date)}
                        </span>
                        <p className="font-semibold text-sm mt-1.5">{rev.topicTitle}</p>
                        <p className={`text-xs ${textMuted}`}>{rev.disciplineName}</p>
                      </div>
                      <button
                        onClick={() => markReviewDone(rev.disciplineId, rev.topicId, rev.stage)}
                        className="w-full py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition"
                      >
                        Marcar como revisado
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-indigo-600" />
                  Disciplinas de Alta Incidência
                </h2>
                <div className="space-y-3">
                  {disciplines
                    .filter((d) => d.highWeight)
                    .map((d) => {
                      const total = d.topics.length * 2;
                      const done = d.topics.reduce((acc, t) => acc + (t.theory ? 1 : 0) + (t.questions ? 1 : 0), 0);
                      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                      return (
                        <div key={d.id}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium">{d.name}</span>
                            <span className={textMuted}>{pct}%</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600" />
                  Últimos Simulados
                </h2>
                {attempts.length === 0 ? (
                  <div className={`text-center py-8 ${textMuted}`}>
                    <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">Você ainda não corrigiu nenhuma prova.</p>
                    <button
                      onClick={() => setActiveTab('exams')}
                      className="mt-3 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
                    >
                      Ir para Provas & Simulados
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {attempts.slice(0, 5).map((a) => (
                      <div key={a.id} className={`p-3 rounded-xl border flex items-center justify-between ${borderSub}`}>
                        <div>
                          <p className="font-medium text-sm">{a.examTitle}</p>
                          <p className={`text-xs ${textMuted}`}>{a.date}</p>
                        </div>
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
            <form onSubmit={handleAddDiscipline} className={`p-4 rounded-2xl border shadow-sm flex flex-col sm:flex-row gap-3 ${bgCard}`}>
              <input
                type="text"
                placeholder="Adicionar nova disciplina..."
                value={newDisciplineName}
                onChange={(e) => setNewDisciplineName(e.target.value)}
                className={`flex-1 px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${inputCls}`}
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
                const done = d.topics.reduce((acc, t) => acc + (t.theory ? 1 : 0) + (t.questions ? 1 : 0), 0);
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                return (
                  <div key={d.id} className={`rounded-2xl border shadow-sm overflow-hidden ${bgCard}`}>
                    <div
                      onClick={() => toggleExpand(d.id)}
                      className="p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-500/5 transition"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" /> : <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-sm sm:text-base truncate">{d.name}</h3>
                            {d.highWeight && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-semibold">
                                Alta Incidência
                              </span>
                            )}
                          </div>
                          <p className={`text-xs ${textMuted}`}>{d.topics.length} assunto(s) • {pct}% concluído</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="hidden sm:block w-28 bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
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
                        <div className="space-y-2">
                          {d.topics.map((t) => (
                            <div key={t.id} className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl border ${borderSub}`}>
                              <div>
                                <span className="text-sm font-medium">{t.title}</span>
                                {t.reviews && (
                                  <div className="flex gap-2 mt-1 flex-wrap">
                                    {['r1', 'r7', 'r30'].map((stage) => {
                                      const r = t.reviews[stage];
                                      if (!r) return null;
                                      return (
                                        <span
                                          key={stage}
                                          className={`text-[10px] px-1.5 py-0.5 rounded border ${
                                            r.done
                                              ? 'border-emerald-300 text-emerald-600 dark:border-emerald-900'
                                              : 'border-amber-300 text-amber-600 dark:border-amber-900'
                                          }`}
                                        >
                                          {stage.toUpperCase()}: {formatDateBR(r.date)} {r.done ? '✓' : ''}
                                        </span>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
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
                                <button onClick={() => handleDeleteTopic(d.id, t.id)} className="p-1 text-slate-400 hover:text-rose-500 transition">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <form onSubmit={(e) => handleAddTopic(e, d.id)} className="flex gap-2 pt-2">
                          <input
                            type="text"
                            placeholder="Novo assunto..."
                            value={newTopicInputs[d.id] || ''}
                            onChange={(e) => setNewTopicInputs((prev) => ({ ...prev, [d.id]: e.target.value }))}
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 ${inputCls}`}
                          />
                          <button type="submit" className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition">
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

        {/* ================= SCHEDULE ================= */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <form onSubmit={handleAddScheduleItem} className={`p-4 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3 ${bgCard}`}>
              <select
                value={scheduleForm.day}
                onChange={(e) => setScheduleForm({ ...scheduleForm, day: e.target.value })}
                className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
              >
                {DAYS_OF_WEEK.map((day) => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
              <select
                value={scheduleForm.discipline}
                onChange={(e) => setScheduleForm({ ...scheduleForm, discipline: e.target.value })}
                className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
              >
                {disciplines.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
              <select
                value={scheduleForm.period}
                onChange={(e) => setScheduleForm({ ...scheduleForm, period: e.target.value })}
                className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
              >
                <option value="Manhã">Manhã</option>
                <option value="Tarde">Tarde</option>
                <option value="Noite">Noite</option>
              </select>
              <button type="submit" className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition">
                + Adicionar ao Cronograma
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {DAYS_OF_WEEK.map((day) => (
                <div key={day} className={`p-4 rounded-2xl border shadow-sm space-y-3 ${bgCard}`}>
                  <h3 className="font-bold text-base border-b pb-2 border-slate-200 dark:border-slate-800">{day}</h3>
                  {(schedule[day] || []).length === 0 ? (
                    <p className={`text-xs italic ${textMuted}`}>Livre / Descanso</p>
                  ) : (
                    <div className="space-y-2">
                      {(schedule[day] || []).map((item) => (
                        <div key={item.id} className={`p-2.5 rounded-xl border flex items-start justify-between gap-2 ${borderSub}`}>
                          <label className="flex items-start gap-2 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={item.done}
                              onChange={() => toggleScheduleItem(day, item.id)}
                              className="mt-0.5 w-4 h-4 rounded accent-emerald-600"
                            />
                            <div className={item.done ? 'line-through opacity-60' : ''}>
                              <p className="text-xs font-semibold">{item.discipline}</p>
                              <p className={`text-[10px] ${textMuted}`}>{item.period}</p>
                            </div>
                          </label>
                          <button onClick={() => deleteScheduleItem(day, item.id)} className="text-slate-400 hover:text-rose-500">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= EXAMS & SIMULADOS ================= */}
        {activeTab === 'exams' && (
          <div className="space-y-6">
            {!selectedExam ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-xl">Provas Passadas & Simulados</h2>
                    <p className={`text-sm ${textMuted}`}>
                      Provas completas com análise automática por disciplina e envio de erros para o Caderno de Erros.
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
                  <form onSubmit={handleCreateExam} className={`p-5 rounded-2xl border shadow-sm space-y-4 ${bgCard}`}>
                    <h3 className="font-semibold">Cadastrar Nova Prova</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Nome (ex.: 41º Exame OAB)"
                        value={newExamForm.title}
                        onChange={(e) => setNewExamForm({ ...newExamForm, title: e.target.value })}
                        className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                      />
                      <input
                        type="text"
                        placeholder="Ano"
                        value={newExamForm.year}
                        onChange={(e) => setNewExamForm({ ...newExamForm, year: e.target.value })}
                        className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                      />
                      <input
                        type="text"
                        placeholder="Caderno (ex.: Branco)"
                        value={newExamForm.color}
                        onChange={(e) => setNewExamForm({ ...newExamForm, color: e.target.value })}
                        className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                      />
                      <input
                        type="number"
                        min={1}
                        max={200}
                        placeholder="Qtd. questões"
                        value={newExamForm.totalQuestions}
                        onChange={(e) => setNewExamForm({ ...newExamForm, totalQuestions: e.target.value })}
                        className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-medium mb-1 ${textMuted}`}>
                        Gabarito Oficial (cole a sequência de letras A, B, C, D)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Ex.: ABCDABCD..."
                        value={newExamForm.answerKeyText}
                        onChange={(e) => setNewExamForm({ ...newExamForm, answerKeyText: e.target.value })}
                        className={`w-full px-3 py-2 rounded-xl border text-sm font-mono ${inputCls}`}
                      />
                    </div>
                    <div className={`text-xs p-3 rounded-xl border ${borderSub} ${textMuted}`}>
                      A divisão padrão FGV (1–8 Ética, 9–10 Filosofia, 11–16 Constitucional...) será aplicada automaticamente para gerar o relatório por disciplina.
                    </div>
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setShowNewExamForm(false)} className={`px-4 py-2 rounded-xl text-sm border ${borderSub}`}>
                        Cancelar
                      </button>
                      <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700">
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
                          <p className={`text-xs mt-1 ${textMuted}`}>{exam.year} • {exam.color} • {exam.totalQuestions} questões</p>
                        </div>
                        <button onClick={() => handleDeleteExam(exam.id)} className="p-1.5 text-slate-400 hover:text-rose-500 transition">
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
                    <p className={`text-xs ${textMuted}`}>{Object.keys(userAnswers).length} de {selectedExam.totalQuestions} marcadas</p>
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

                {lastResult && (
                  <div className={`p-5 rounded-2xl border shadow-sm space-y-5 ${bgCard}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${
                            lastResult.passed
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {lastResult.passed ? 'APROVADO (≥ 50%)' : 'ABAIXO DA NOTA DE CORTE (< 50%)'}
                        </span>
                        <h3 className="text-2xl font-bold">
                          {lastResult.correct} acertos de {lastResult.total} ({lastResult.percent}%)
                        </h3>
                        <p className={`text-xs mt-1 ${textMuted}`}>
                          Todas as {lastResult.wrong} questões erradas foram enviadas automaticamente para o Caderno de Erros.
                        </p>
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
                          <p className={`text-xs ${textMuted}`}>Branco</p>
                        </div>
                      </div>
                    </div>

                    {/* Breakdown by discipline */}
                    {lastResult.disciplineStats && (
                      <div className={`pt-4 border-t ${borderSub}`}>
                        <h4 className="font-bold text-sm mb-3">Desempenho por Disciplina (do menor para o maior)</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {lastResult.disciplineStats.map((ds) => {
                            const pct = ds.total > 0 ? Math.round((ds.correct / ds.total) * 100) : 0;
                            return (
                              <div key={ds.discipline} className={`p-2.5 rounded-xl border ${borderSub}`}>
                                <div className="flex justify-between text-xs font-medium mb-1">
                                  <span className="truncate pr-2">{ds.discipline}</span>
                                  <span>{ds.correct}/{ds.total} ({pct}%)</span>
                                </div>
                                <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${pct >= 50 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className={`max-h-72 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 pt-3 border-t ${borderSub}`}>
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
                          <span>{item.marked} / <strong>{item.official}</strong></span>
                          {item.status === 'correct' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                          {item.status === 'wrong' && <XCircle className="w-3.5 h-3.5 text-rose-600" />}
                          {item.status === 'blank' && <MinusCircle className="w-3.5 h-3.5 text-slate-400" />}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {Array.from({ length: selectedExam.totalQuestions }, (_, i) => (
                      <div key={i} className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${borderSub}`}>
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

        {/* ================= ERROR NOTEBOOK ================= */}
        {activeTab === 'errors' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-xl">Caderno de Erros</h2>
                <p className={`text-sm ${textMuted}`}>
                  Questões erradas nas provas aparecem aqui automaticamente para você anotar o motivo e o artigo de lei.
                </p>
              </div>
              <div className="flex gap-2">
                {['all', 'pending', 'reviewed'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setErrorFilter(f)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                      errorFilter === f ? 'bg-indigo-600 text-white border-indigo-600' : borderSub
                    }`}
                  >
                    {f === 'all' ? 'Todos' : f === 'pending' ? 'Pendentes' : 'Revisados'}
                  </button>
                ))}
              </div>
            </div>

            {filteredErrors.length === 0 ? (
              <div className={`p-8 rounded-2xl border text-center ${bgCard} ${textMuted}`}>
                Nenhuma questão encontrada neste filtro.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredErrors.map((err) => (
                  <div key={err.id} className={`p-4 rounded-2xl border shadow-sm space-y-3 ${bgCard}`}>
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                          {err.examTitle} • Q{err.questionNumber}
                        </span>
                        <h3 className="font-semibold text-sm mt-1">{err.discipline}</h3>
                        <p className={`text-xs ${textMuted}`}>
                          Você marcou <strong>{err.marked}</strong> • Gabarito <strong>{err.official}</strong> ({err.date})
                        </p>
                      </div>
                      <button onClick={() => deleteErrorItem(err.id)} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Artigo de lei / Súmula (ex.: Art. 7º Estatuto OAB)"
                      value={err.article}
                      onChange={(e) => updateErrorItem(err.id, 'article', e.target.value)}
                      className={`w-full px-3 py-1.5 rounded-lg border text-xs ${inputCls}`}
                    />
                    <textarea
                      rows={2}
                      placeholder="Por que você errou? (falta de atenção, não sabia o prazo, pegadinha...)"
                      value={err.reason}
                      onChange={(e) => updateErrorItem(err.id, 'reason', e.target.value)}
                      className={`w-full px-3 py-1.5 rounded-lg border text-xs ${inputCls}`}
                    />
                    <button
                      onClick={() => updateErrorItem(err.id, 'status', err.status === 'pending' ? 'reviewed' : 'pending')}
                      className={`w-full py-1.5 rounded-lg text-xs font-semibold transition ${
                        err.status === 'reviewed'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-500 text-white hover:bg-amber-600'
                      }`}
                    >
                      {err.status === 'reviewed' ? '✓ Revisado' : 'Marcar como revisado'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= QUESTION BANK & QUICK QUIZ ================= */}
        {activeTab === 'questions' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-xl">Banco de Questões & Simulados Rápidos</h2>
                <p className={`text-sm ${textMuted}`}>
                  Cadastre questões comentadas por disciplina e gere simulados rápidos para treinar.
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => startQuickQuiz(10)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white text-xs sm:text-sm font-medium rounded-xl hover:bg-emerald-700 transition"
                >
                  <Zap className="w-4 h-4" />
                  Simulado Rápido (até 10q)
                </button>
                <button
                  onClick={() => setShowNewQuestionForm(!showNewQuestionForm)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 text-white text-xs sm:text-sm font-medium rounded-xl hover:bg-indigo-700 transition"
                >
                  <Plus className="w-4 h-4" />
                  Nova Questão
                </button>
              </div>
            </div>

            {quickQuiz && (
              <div className={`p-5 rounded-2xl border shadow-sm space-y-4 ${bgCard}`}>
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-lg">Simulado Rápido ({quickQuiz.questions.length} questões)</h3>
                  <button onClick={() => setQuickQuiz(null)} className="text-xs text-rose-500 font-medium">Fechar</button>
                </div>
                {quickQuiz.questions.map((q, idx) => {
                  const chosen = quickQuiz.answers[q.id];
                  return (
                    <div key={q.id} className={`p-4 rounded-xl border space-y-2 ${borderSub}`}>
                      <p className="text-xs font-bold text-indigo-500">{idx + 1}. {q.discipline} • {q.topic}</p>
                      <p className="text-sm font-medium">{q.statement}</p>
                      <div className="space-y-1.5 pt-1">
                        {['A', 'B', 'C', 'D'].map((opt) => (
                          <button
                            key={opt}
                            onClick={() =>
                              setQuickQuiz((prev) => ({ ...prev, answers: { ...prev.answers, [q.id]: opt } }))
                            }
                            className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition ${
                              chosen === opt ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40' : borderSub
                            }`}
                          >
                            <strong>{opt})</strong> {q.options[opt]}
                          </button>
                        ))}
                      </div>
                      {quickQuiz.finished && (
                        <p className={`text-xs font-semibold pt-1 ${chosen === q.correct ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {chosen === q.correct ? '✓ Correta!' : `✗ Errada. Gabarito: ${q.correct}.`} {q.comment}
                        </p>
                      )}
                    </div>
                  );
                })}
                {!quickQuiz.finished && (
                  <button
                    onClick={() => {
                      setQuickQuiz((prev) => ({ ...prev, finished: true }));
                      registerActivity(1);
                    }}
                    className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700"
                  >
                    Ver Resultado do Simulado Rápido
                  </button>
                )}
              </div>
            )}

            {showNewQuestionForm && (
              <form onSubmit={handleAddQuestion} className={`p-5 rounded-2xl border shadow-sm space-y-3 ${bgCard}`}>
                <h3 className="font-semibold">Cadastrar Nova Questão</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={newQuestionForm.discipline}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, discipline: e.target.value })}
                    className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                  >
                    {disciplines.map((d) => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Assunto"
                    value={newQuestionForm.topic}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, topic: e.target.value })}
                    className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                  />
                  <select
                    value={newQuestionForm.correct}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, correct: e.target.value })}
                    className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                  >
                    <option value="A">Gabarito: A</option>
                    <option value="B">Gabarito: B</option>
                    <option value="C">Gabarito: C</option>
                    <option value="D">Gabarito: D</option>
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="Enunciado da questão..."
                  value={newQuestionForm.statement}
                  onChange={(e) => setNewQuestionForm({ ...newQuestionForm, statement: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {['A', 'B', 'C', 'D'].map((opt) => (
                    <input
                      key={opt}
                      type="text"
                      placeholder={`Alternativa ${opt}`}
                      value={newQuestionForm[opt]}
                      onChange={(e) => setNewQuestionForm({ ...newQuestionForm, [opt]: e.target.value })}
                      className={`px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                    />
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Comentário / Fundamentação legal (opcional)"
                  value={newQuestionForm.comment}
                  onChange={(e) => setNewQuestionForm({ ...newQuestionForm, comment: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`}
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowNewQuestionForm(false)} className={`px-4 py-2 rounded-xl text-sm border ${borderSub}`}>Cancelar</button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700">Salvar Questão</button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {questionBank.map((q) => {
                const chosen = quizAnswers[q.id];
                return (
                  <div key={q.id} className={`p-5 rounded-2xl border shadow-sm space-y-3 ${bgCard}`}>
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {q.discipline} • {q.topic}
                      </span>
                      <button
                        onClick={() => setQuestionBank((prev) => prev.filter((item) => item.id !== q.id))}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-medium">{q.statement}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {['A', 'B', 'C', 'D'].map((opt) => {
                        const isChosen = chosen === opt;
                        const isCorrect = opt === q.correct;
                        let style = borderSub;
                        if (chosen) {
                          if (isCorrect) style = 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30';
                          else if (isChosen) style = 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30';
                        }
                        return (
                          <button
                            key={opt}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                            className={`text-left px-3 py-2 rounded-xl border text-xs transition ${style}`}
                          >
                            <strong>{opt})</strong> {q.options[opt]}
                          </button>
                        );
                      })}
                    </div>
                    {chosen && (
                      <p className={`text-xs font-medium ${chosen === q.correct ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {chosen === q.correct ? '✓ Resposta correta!' : `✗ Incorreta. Gabarito: ${q.correct}.`} {q.comment}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= HISTORY ================= */}
        {activeTab === 'history' && (
          <div className={`p-5 rounded-2xl border shadow-sm ${bgCard}`}>
            <h2 className="font-bold text-xl mb-4">Histórico de Desempenho</h2>
            {attempts.length === 0 ? (
              <p className={`text-sm ${textMuted}`}>Nenhuma tentativa registrada ainda.</p>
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
                        <td className="py-3 px-4 font-semibold text-emerald-600">{a.correct}/{a.total} ({a.percent}%)</td>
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

export default App;
