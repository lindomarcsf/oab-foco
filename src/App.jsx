import React, { useState, useEffect } from 'react';
import { BookOpen, Calendar, FileText, AlertCircle, HelpCircle, Moon, Sun, Trash2, Plus, Flame, Play, Pause, RotateCcw, ChevronDown, Check, Cloud, CloudOff, Loader2, Search, ArrowLeft, Layers, LogOut, CheckCircle2, ArrowRight, Shuffle, ChevronLeft, ChevronRight, BarChart3, Clock, X } from 'lucide-react';
import { supabase } from './supabaseClient';
import { useCloud, Gate, Notices, Chart, Flashcards, Admin } from './Extras';
import { Nav, SubNav, AdminPlus } from './Interface';

const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const ABCD = ['A', 'B', 'C', 'D'];
const DEMO = ['exame-40', 'exame-39'];

const RANGES = [['Ética Profissional',1,8],['Filosofia do Direito',9,10],['Direito Constitucional',11,16],['Direitos Humanos',17,18],['Direito Eleitoral',19,20],['Direito Financeiro',21,22],['Direito Tributário',23,27],['Direito Administrativo',28,32],['Direito Ambiental',33,34],['Direito Civil',35,40],['Estatuto da Criança e do Adolescente',41,42],['Direito do Consumidor',43,44],['Direito Empresarial',45,48],['Processo Civil',49,54],['Direito Penal',55,60],['Processo Penal',61,66],['Direito do Trabalho',67,71],['Processo do Trabalho',72,76],['Direito Previdenciário',77,80]].map(([discipline, start, end]) => ({ discipline, start, end }));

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

// [disciplina, assunto, enunciado, A, B, C, D, correta, comentário]
const RAW_QS = [
  ['Ética Profissional','Prerrogativas','Segundo o Estatuto da Advocacia (Lei 8.906/94), o advogado tem direito de comunicar-se com clientes presos:','Somente com autorização judicial.','Apenas se não forem incomunicáveis.','Mesmo sem procuração e ainda que incomunicáveis.','Apenas em horário comercial.','C','Art. 7º, III, Lei 8.906/94.'],
  ['Ética Profissional','Prerrogativas','A prisão em flagrante do advogado, por motivo ligado ao exercício da profissão, exige:','Presença de representante da OAB.','Autorização do STF.','Voto da maioria da Seccional.','Aval do juiz de 2º grau.','A','Art. 7º, § 3º, Lei 8.906/94.'],
  ['Ética Profissional','Incompatibilidades','A atividade de magistrado gera em relação à advocacia:','Impedimento parcial.','Incompatibilidade total.','Nenhuma restrição.','Restrição apenas no próprio tribunal.','B','Art. 28, II, Lei 8.906/94.'],
  ['Ética Profissional','Honorários','Salvo estipulação em contrário, os honorários contratados são pagos:','Tudo no início.','Metade no início e metade no final.','1/3 no início, 1/3 até a decisão de 1º grau e 1/3 no final.','Apenas após o trânsito em julgado.','C','Art. 22, § 3º, Lei 8.906/94.'],
  ['Ética Profissional','Sanções','A retenção abusiva de autos recebidos com vista sujeita o advogado à sanção de:','Censura.','Suspensão.','Exclusão.','Multa isolada.','B','Art. 34, XXII, c/c art. 37, I, EOAB.'],
  ['Ética Profissional','Mandato','A renúncia ao mandato obriga o advogado a continuar representando o cliente pelos próximos:','5 dias.','10 dias.','15 dias.','30 dias.','B','Art. 5º, § 3º, Lei 8.906/94.'],
  ['Ética Profissional','Publicidade','Na publicidade da advocacia, segundo o Código de Ética, é permitido:','Divulgar valores de consulta.','Fazer propaganda em rádio e TV.','Usar informação discreta e sóbria.','Garantir êxito na causa.','C','Art. 39, CED/OAB.'],
  ['Direito Constitucional','Remédios','Para proteger direito líquido e certo não amparado por HC ou HD, contra autoridade pública, cabe:','Ação Popular.','Mandado de Segurança.','Mandado de Injunção.','Ação Civil Pública.','B','Art. 5º, LXIX, CF/88.'],
  ['Direito Constitucional','Direitos Fundamentais','Em caso de iminente perigo público, a autoridade competente pode usar propriedade particular, assegurada indenização:','Prévia em dinheiro.','Prévia em títulos.','Ulterior, se houver dano.','Apenas se houver desapropriação.','C','Art. 5º, XXV, CF/88.'],
  ['Direito Constitucional','Controle','A ADI (Ação Direta de Inconstitucionalidade) é julgada originariamente pelo:','STJ.','STF.','CNJ.','Congresso Nacional.','B','Art. 102, I, a, CF/88.'],
  ['Direito Constitucional','Nacionalidade','São brasileiros natos os nascidos no estrangeiro de pai ou mãe brasileira, desde que:','Tenham mais de 21 anos.','Qualquer deles esteja a serviço do Brasil.','Resida no país por 5 anos.','Sejam registrados em cartório privado.','B','Art. 12, I, b, CF/88.'],
  ['Direito Constitucional','Direitos Políticos','A idade mínima de elegibilidade para o cargo de Presidente da República é:','21 anos.','30 anos.','35 anos.','40 anos.','C','Art. 14, § 3º, VI, a, CF/88.'],
  ['Direito Administrativo','Licitações','Na Lei 14.133/2021, a modalidade obrigatória para bens e serviços comuns é:','Concorrência.','Diálogo competitivo.','Pregão.','Leilão.','C','Art. 29, Lei 14.133/2021.'],
  ['Direito Administrativo','Atos','São atributos clássicos do ato administrativo (PATI):','Prescrição, autotutela, tipicidade e imperatividade.','Presunção de legitimidade, autoexecutoriedade, tipicidade e imperatividade.','Publicidade, eficiência, moralidade e legalidade.','Probidade, autonomia, tutela e isonomia.','B','Doutrina majoritária (PATI).'],
  ['Direito Administrativo','Responsabilidade','A responsabilidade civil do Estado por atos comissivos de seus agentes é, em regra:','Subjetiva.','Objetiva (risco administrativo).','Objetiva (risco integral).','Inexistente sem culpa grave.','B','Art. 37, § 6º, CF/88.'],
  ['Direito Administrativo','Poderes','O poder de aplicar sanções a servidores públicos que cometam infrações decorre do poder:','De polícia.','Regulamentar.','Disciplinar.','Discricionário.','C','Poder disciplinar da Administração.'],
  ['Direito Administrativo','Improbidade','Segundo a Lei 8.429/92 (com a Lei 14.230/21), a improbidade administrativa exige:','Culpa simples.','Dolo específico.','Dolo ou culpa grave.','Responsabilidade objetiva.','B','Art. 1º, § 2º, Lei 8.429/92.'],
  ['Direito Civil','Parte Geral','A personalidade civil da pessoa humana começa, segundo o Código Civil:','Da concepção.','Do nascimento com vida.','Do registro civil.','Ao completar 16 anos.','B','Art. 2º, CC.'],
  ['Direito Civil','Prescrição','Não havendo regra específica em lei, o prazo geral de prescrição no Código Civil é de:','3 anos.','5 anos.','10 anos.','20 anos.','C','Art. 205, CC.'],
  ['Direito Civil','Obrigações','Na solidariedade passiva, o credor tem direito a exigir a dívida:','Apenas a cota de cada devedor.','De um ou de alguns dos devedores, parcial ou totalmente.','Somente do devedor mais antigo.','Apenas por ordem judicial.','B','Art. 275, CC.'],
  ['Direito Civil','Defeitos','O negócio jurídico celebrado com dolo, coação ou erro essencial é considerado:','Nulo de pleno direito.','Inexistente.','Anulável.','Ineficaz perante terceiros.','C','Art. 171, II, CC.'],
  ['Direito Civil','Responsabilidade','Aquele que, por ação ou omissão voluntária, causar dano a outrem comete:','Ato ilícito.','Exercício regular de direito.','Estado de necessidade.','Caso fortuito.','A','Art. 186, CC.'],
  ['Processo Civil','Prazos','No CPC/2015, os prazos processuais contam-se apenas em:','Dias corridos.','Dias úteis.','Horas corridas.','Semanas cheias.','B','Art. 219, CPC.'],
  ['Processo Civil','Tutela','A tutela de urgência exige elementos que evidenciem a probabilidade do direito e o:','Trânsito em julgado.','Perigo de dano ou risco ao resultado útil do processo.','Depósito integral do valor.','Concordância do réu.','B','Art. 300, CPC.'],
  ['Processo Civil','Recursos','O prazo para interpor apelação, agravo de instrumento e recurso especial é de:','5 dias úteis.','10 dias úteis.','15 dias úteis.','30 dias úteis.','C','Art. 1.003, § 5º, CPC.'],
  ['Processo Civil','Embargos','O prazo para opor embargos de declaração no CPC é de:','5 dias úteis.','10 dias úteis.','15 dias úteis.','2 dias úteis.','A','Art. 1.023, CPC.'],
  ['Direito Penal','Teoria do Crime','Não há crime quando o agente pratica o fato em:','Culpa consciente.','Legítima defesa.','Arrependimento posterior.','Tentativa imperfeita.','B','Art. 23, II, CP.'],
  ['Direito Penal','Penas','No Brasil, o tempo máximo de cumprimento das penas privativas de liberdade é de:','20 anos.','30 anos.','40 anos.','50 anos.','C','Art. 75, CP (Pacote Anticrime).'],
  ['Direito Penal','Crimes','Subtrair coisa móvel alheia mediante grave ameaça ou violência caracteriza:','Furto.','Roubo.','Estelionato.','Apropriação indébita.','B','Art. 157, CP.'],
  ['Direito Penal','Prescrição','Antes de transitar em julgado a sentença final, se a pena máxima for superior a 12 anos, prescreve em:','12 anos.','16 anos.','20 anos.','25 anos.','C','Art. 109, I, CP.'],
  ['Processo Penal','Inquérito','O inquérito policial, segundo o CPP, deve terminar em regra no prazo de quantos dias estando o indiciado preso?','5 dias.','10 dias.','15 dias.','30 dias.','B','Art. 10, CPP.'],
  ['Processo Penal','Ação Penal','O prazo decadencial para o ofendido oferecer queixa ou representação, em regra, é de:','30 dias.','3 meses.','6 meses.','1 ano.','C','Art. 38, CPP.'],
  ['Processo Penal','Prisão','A prisão em flagrante deve ser convertida ou relaxada pelo juiz na audiência de custódia em até:','12 horas.','24 horas.','48 horas.','72 horas.','B','Art. 310, CPP.'],
  ['Processo Penal','Recursos','Das decisões do juiz singular que pronunciarem o réu no procedimento do júri cabe:','Apelação.','Recurso em Sentido Estrito (RESE).','Agravo de instrumento.','Carta testemunhável.','B','Art. 581, IV, CPP.'],
  ['Direito do Trabalho','Jornada','A duração normal do trabalho, salvo casos especiais, não excederá:','6h diárias e 36h semanais.','8h diárias e 44h semanais.','8h diárias e 48h semanais.','10h diárias e 44h semanais.','B','Art. 7º, XIII, CF/88.'],
  ['Direito do Trabalho','Férias','Após cada período de 12 meses de vigência do contrato, com até 5 faltas injustificadas, o empregado tem direito a:','15 dias de férias.','20 dias de férias.','24 dias de férias.','30 dias de férias.','D','Art. 130, I, CLT.'],
  ['Direito do Trabalho','Prescrição','A prescrição trabalhista é de 5 anos durante o contrato, até o limite de quantos anos após a extinção?','1 ano.','2 anos.','3 anos.','5 anos.','B','Art. 7º, XXIX, CF/88.'],
  ['Processo do Trabalho','Ritos','O procedimento sumaríssimo na Justiça do Trabalho aplica-se a dissídios cujo valor não exceda:','20 salários mínimos.','40 salários mínimos.','60 salários mínimos.','100 salários mínimos.','B','Art. 852-A, CLT.'],
  ['Processo do Trabalho','Recursos','O prazo para interpor Recurso Ordinário trabalhista é de:','5 dias úteis.','8 dias úteis.','10 dias úteis.','15 dias úteis.','B','Art. 895, CLT.'],
  ['Direito Tributário','Princípios','O princípio que proíbe cobrar tributo no mesmo exercício financeiro em que foi publicada a lei é a:','Anterioridade nonagesimal.','Anterioridade anual.','Irretroatividade.','Legalidade.','B','Art. 150, III, b, CF/88.'],
  ['Direito Tributário','Crédito','O pagamento e a compensação são modalidades de:','Suspensão do crédito.','Exclusão do crédito.','Extinção do crédito.','Isenção do crédito.','C','Art. 156, CTN.'],
  ['Direito Empresarial','Sociedades','Na sociedade limitada, a responsabilidade de cada sócio é restrita ao valor de suas quotas, mas todos respondem solidariamente pela:','Dívida fiscal pessoal.','Integralização do capital social.','Dívida trabalhista de outros sócios.','Lucro futuro.','B','Art. 1.052, CC.'],
  ['Direito do Consumidor','Prazos','O direito de reclamar por vícios aparentes de produtos duráveis caduca em:','30 dias.','60 dias.','90 dias.','5 anos.','C','Art. 26, II, CDC.'],
  ['Estatuto da Criança e do Adolescente','Ato Infracional','O prazo máximo de internação socioeducativa do adolescente não pode exceder:','1 ano.','2 anos.','3 anos.','5 anos.','C','Art. 121, § 3º, ECA.'],
  ['Direitos Humanos','Sistema','A Corte Interamericana de Direitos Humanos tem sua sede localizada em:','Washington (EUA).','San José (Costa Rica).','Genebra (Suíça).','Brasília (Brasil).','B','Pacto de San José da Costa Rica.'],
  ['Direito Ambiental','Princípios','O princípio que exige que o poluidor arque com os custos da prevenção e reparação ambiental é o do:','Usuário-recebedor.','Poluidor-pagador.','Desenvolvimento absoluto.','Precaução inversa.','B','Art. 225, § 3º, CF/88.'],
  ['Filosofia do Direito','Teorias','A Teoria Pura do Direito, baseada na norma fundamental hipotética, foi elaborada por:','Miguel Reale.','Hans Kelsen.','Herbert Hart.','Ronald Dworkin.','B','Hans Kelsen, Teoria Pura do Direito.'],
  ['Direito Previdenciário','RGPS','O salário-maternidade, a aposentadoria e o auxílio por incapacidade temporária pertencem ao:','RJU.','RGPS.','Sistema S.','FGTS.','B','Lei 8.213/91.'],
  ['Direito Financeiro','Orçamento','As três leis orçamentárias previstas na CF/88 são:','LDO, LRF e PPA.','PPA, LDO e LOA.','LOA, LRF e LC.','PPA, LRF e Decreto.','B','Art. 165, CF/88.'],
  ['Direito Eleitoral','Ações','A ação que visa impugnar mandato eletivo obtido com abuso de poder econômico, corrupção ou fraude é a:','AIJE.','AIME.','RCED.','ADI.','B','Art. 14, § 10, CF/88.']
];

const BUILTIN_QS = RAW_QS.map(([discipline, topic, statement, A, B, C, D, correct, comment], i) => ({
  id: `qb-${i + 1}`, discipline, topic, statement, options: { A, B, C, D }, correct, comment
}));

const iso = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return d.toLocaleDateString('sv-SE'); };
const br = (s) => (s ? s.split('-').reverse().join('/') : '-');
const uid = (p) => `${p}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const progress = (topics) => pct(topics.reduce((n, t) => n + !!t.theory + !!t.questions, 0), topics.length * 2);
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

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
  questionBank: BUILTIN_QS,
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

function TimerModal() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('18000'); // '18000' | '1500' | 'custom'
  const [customMin, setCustomMin] = useState(45);
  const [left, setLeft] = useState(18000);
  const [end, setEnd] = useState(null);

  useEffect(() => {
    if (!end) return;
    const i = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (!s) setEnd(null);
    }, 250);
    return () => clearInterval(i);
  }, [end]);

  const applyMode = (m) => {
    setEnd(null);
    setMode(m);
    if (m === 'custom') setLeft(Math.max(1, +customMin || 1) * 60);
    else setLeft(+m);
  };

  const applyCustom = () => {
    setEnd(null);
    setLeft(Math.max(1, +customMin || 1) * 60);
  };

  const time = [left / 3600, (left % 3600) / 60, left % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
  const urgent = mode === '18000' && left <= 3600;

  return (
    <>
      <button
        type="button"
        className={`btn ${end ? 'pri' : ''}`}
        onClick={() => setOpen(true)}
        aria-label="Abrir cronômetro"
        title="Abrir cronômetro"
      >
        <Clock size={15} />
        <b className={`tabular-nums ${!end && urgent ? 'bad' : ''}`}>{time}</b>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,.45)' }}
          onClick={() => setOpen(false)}
        >
          <div className="card w-full max-w-xs space-y-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2"><Clock size={16} className="acc" />Cronômetro</h3>
              <button type="button" className="mut p-1" aria-label="Fechar" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>

            <div className="text-center py-2">
              <b className={`text-4xl tabular-nums ${urgent ? 'bad' : ''}`}>{time}</b>
              <p className="mut text-xs mt-1">{end ? 'Em andamento' : left === 0 ? 'Tempo esgotado!' : 'Pausado'}</p>
            </div>

            <div className="space-y-2">
              <select aria-label="Tipo de cronômetro" className="inp" value={mode} onChange={(e) => applyMode(e.target.value)}>
                <option value="18000">Prova (5h)</option>
                <option value="1500">Foco (25m)</option>
                <option value="custom">Personalizar</option>
              </select>

              {mode === 'custom' && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={600}
                    aria-label="Minutos personalizados"
                    className="inp text-center"
                    value={customMin}
                    onChange={(e) => setCustomMin(e.target.value)}
                  />
                  <span className="mut text-xs shrink-0">min</span>
                  <button type="button" className="btn" onClick={applyCustom}>OK</button>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                className="btn pri flex-1"
                onClick={() => setEnd(end || !left ? null : Date.now() + left * 1000)}
              >
                {end ? <><Pause size={14} />Pausar</> : <><Play size={14} />Iniciar</>}
              </button>
              <button type="button" className="btn" aria-label="Zerar" onClick={() => applyMode(mode)}>
                <RotateCcw size={14} />Zerar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function QuestionCard({ q, chosen, reveal, onPick, onDelete }) {
  return (
    <div className="card space-y-3">
      <div className="flex justify-between items-start gap-2">
        <small className="acc font-semibold">{q.discipline}{q.topic ? ` • ${q.topic}` : ''}</small>
        {onDelete && <Del onClick={onDelete} label="Excluir questão" />}
      </div>
      <p className="text-sm leading-relaxed">{q.statement}</p>
      <div className="grid gap-2">
        {ABCD.map((o) => {
          const isOk = o === q.correct, isPick = o === chosen;
          const borderColor = reveal && isOk ? 'var(--ok)' : reveal && isPick && !isOk ? 'var(--bad)' : isPick ? 'var(--acc)' : 'var(--line)';
          return (
            <button key={o} disabled={reveal} onClick={() => onPick(o)} className="btn text-left w-full" style={{ justifyContent: 'flex-start', borderColor, borderWidth: (reveal && isOk) || isPick ? 2 : 1, opacity: reveal && !isOk && !isPick ? 0.65 : 1 }}>
              <b className="shrink-0">{o})</b><span className="font-normal">{q.options[o]}</span>
            </button>
          );
        })}
      </div>
      {reveal && (
        <div className={`text-xs rounded-lg p-3 space-y-1 ${chosen === q.correct ? 'ok' : 'bad'}`} style={{ background: 'var(--bg)' }}>
          <p className="font-bold">{chosen === q.correct ? 'Correta!' : `Errou — Gabarito: ${q.correct}.`}</p>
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
  const [open, setOpen] = useState(null);
  const [query, setQuery] = useState('');
  const [exam, setExam] = useState(null);
  const [form, setForm] = useState(false);
  const [filter, setFilter] = useState('Todos');
  const [toast, setToast] = useState('');

  // Sessão de prova na aba Questões
  const [qDisc, setQDisc] = useState('Todas');
  const [qMode, setQMode] = useState('setup'); // 'setup' | 'running' | 'done'
  const [qSession, setQSession] = useState([]);
  const [qSessionTitle, setQSessionTitle] = useState('');
  const [qIdx, setQIdx] = useState(0);
  const [qAnswers, setQAnswers] = useState({});
  const [qResult, setQResult] = useState(null);
  const [showNewQ, setShowNewQ] = useState(false);

  // Sub-aba unificada de Revisão (Erros, Desempenho e Flashcards)
  const [revSub, setRevSub] = useState('errors'); // 'errors' | 'hist' | 'cards'

  const { disciplines, exams, attempts, errorNotebook: errors, schedule, studyStats: st } = db;
  const bankMap = new Map([...BUILTIN_QS, ...(db.questionBank || [])].map((q) => [q.id, q]));
  const questionBank = [...bankMap.values()];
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
  const streak = st.lastStudyDate >= iso(-1) ? st.streak : 0;
  const pending = errors.filter((e) => e.status === 'pending').length;
  const todayName = DAYS[(new Date().getDay() + 6) % 7];
  const todayItems = schedule[todayName] || [];
  const plan = todayItems.filter((i) => !i.done).length;
  const alerts = [due.length && `${due.length} revisão(ões) para hoje`, plan && `${plan} item(ns) no cronograma de hoje`, pending && `${pending} flashcard(s) pendente(s)`, ...db.notices.map((n) => n.text)].filter(Boolean);

  const bestScore = attempts.length ? Math.max(...attempts.map((a) => a.correct)) : 0;
  const avgScore = attempts.length ? Math.round(attempts.reduce((n, a) => n + a.correct, 0) / attempts.length) : 0;
  const editalPct = progress(topics);

  const patchTopic = (did, tid, fn) => set('disciplines', (l) => l.map((d) => (d.id === did ? { ...d, topics: d.topics.map((t) => (t.id === tid ? fn(t) : t)) } : d)));
  const check = (d, t, field) => {
    const v = !t[field];
    patchTopic(d.id, t.id, (x) => ({ ...x, [field]: v, ...(field === 'theory' && { reviews: v ? Object.fromEntries(Object.entries(STAGES).map(([k, n]) => [k, { date: iso(n), done: false }])) : null }) }));
    if (v) { activity(); setToast(field === 'theory' ? `Revisões agendadas: ${reminders.join(', ')} dias` : 'Questões concluídas'); }
  };

  const startQuiz = (count, label) => {
    const pool = questionBank.filter((q) => qDisc === 'Todas' || q.discipline === qDisc);
    if (!pool.length) return setToast('Nenhuma questão nessa disciplina.');
    const chosen = shuffle(pool).slice(0, count || pool.length);
    setQSession(chosen);
    setQSessionTitle(`${label}${qDisc !== 'Todas' ? ` • ${qDisc}` : ''} (${chosen.length}q)`);
    setQAnswers({});
    setQIdx(0);
    setQResult(null);
    setQMode('running');
  };

  const finishQuiz = () => {
    const total = qSession.length;
    const unanswered = total - Object.keys(qAnswers).length;
    if (unanswered > 0 && !window.confirm(`Há ${unanswered} questão(ões) sem resposta. Finalizar mesmo assim?`)) return;

    let correct = 0, wrong = 0, blank = 0;
    const wrongs = [];
    qSession.forEach((q, idx) => {
      const m = qAnswers[q.id];
      if (!m) blank++;
      else if (m === q.correct) correct++;
      else {
        wrong++;
        wrongs.push({
          id: `${uid('err')}-${idx}`,
          examTitle: qSessionTitle,
          questionNumber: idx + 1,
          discipline: q.discipline,
          marked: m,
          official: q.correct,
          doubt: q.statement,
          article: q.comment || '',
          reason: '',
          status: 'pending',
          date: br(iso())
        });
      }
    });

    const attempt = {
      id: uid('att'),
      examId: 'quiz-' + Date.now(),
      examTitle: qSessionTitle,
      date: br(iso()),
      total,
      correct,
      wrong,
      blank,
      percent: pct(correct, total),
      passed: correct >= Math.ceil(total / 2)
    };

    set('attempts', (l) => [attempt, ...l]);
    if (wrongs.length) set('errorNotebook', (l) => [...wrongs, ...l]);
    setQResult(attempt);
    setQMode('done');
    activity(2);
    setToast(wrongs.length ? `Finalizada! ${wrongs.length} erro(s) enviados para Revisão e Flashcards.` : 'Prova finalizada!');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    const wrongs = details.filter((d) => d.status === 'wrong').map((d) => ({ id: `${uid('err')}-${d.number}`, examTitle: current.title, questionNumber: d.number, discipline: d.discipline, marked: d.marked, official: d.official, doubt: `${current.title} - Questão ${d.number} (${d.discipline})`, reason: '', article: '', status: 'pending', date: br(iso()) }));
    const by = {};
    details.forEach((d) => { const b = (by[d.discipline] ||= { name: d.discipline, total: 0, correct: 0 }); b.total++; if (d.status === 'correct') b.correct++; });
    set('attempts', (l) => [attempt, ...l]);
    if (wrongs.length) set('errorNotebook', (l) => [...wrongs, ...l]);
    setExam({ ...exam, result: { ...attempt, details, by: Object.values(by).sort((a, b) => a.correct / a.total - b.correct / b.total) } });
    activity(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRev = (sub = 'errors') => { setRevSub(sub); setTab('rev'); };
  const isRevTab = tab === 'rev' || tab === 'errors' || tab === 'hist' || tab === 'cards';
  const activeRevSub = tab === 'errors' || tab === 'hist' || tab === 'cards' ? tab : revSub;

  const SyncIcon = sync === 'saved' ? Cloud : sync === 'error' ? CloudOff : Loader2;

  return (
    <div className={`app min-h-screen md:flex ${dark ? 'dark' : ''}`}>
      <style>{CSS}</style>
      <Nav tab={tab} go={(t) => { if (t === 'errors' || t === 'hist' || t === 'cards') openRev(t); else setTab(t); }} admin={admin} pending={pending} />

      <div className="flex-1 min-w-0 pb-24 md:pb-8">
        <header className="flex items-center justify-between gap-3 px-4 py-3 max-w-5xl mx-auto">
          <TimerModal />
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 font-bold text-sm" title="Dias seguidos"><Flame size={16} className="text-orange-500" />{streak}</span>
            <span className="mut flex items-center gap-1 text-xs" role="status"><SyncIcon size={15} className={sync === 'saving' || sync === 'loading' ? 'animate-spin' : ''} />{{ saved: 'Sincronizado', error: 'Salvo só neste aparelho', saving: 'Salvando', loading: 'Carregando' }[sync]}</span>
            {loaded && <Notices uid={user.id} items={alerts} />}
            <button className="btn" aria-label="Sair" title="Sair" onClick={() => supabase.auth.signOut()}><LogOut size={15} /></button>
            <button className="btn" aria-label="Alternar tema" onClick={() => setDark(!dark)}>{dark ? <Sun size={15} /> : <Moon size={15} />}</button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 space-y-4">
          <SubNav tab={tab} go={(t) => { if (t === 'errors' || t === 'hist' || t === 'cards') openRev(t); else setTab(t); }} />
          {!loaded ? <Empty>Carregando seus estudos…</Empty> : <>

          {/* ===================== PAINEL (HOME) ===================== */}
          {tab === 'home' && <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-xl font-bold">Painel de Estudos</h2><p className="mut text-xs">{todayName}, {br(iso())} • {questionBank.length} questões no banco</p></div>
              <div className="flex flex-wrap gap-2">
                <button className="btn pri" onClick={() => { setTab('quest'); setQMode('setup'); }}><HelpCircle size={15} />Fazer Prova</button>
                <button className="btn" onClick={() => openRev('cards')}><Layers size={15} />Flashcards ({pending})</button>
                <button className="btn" onClick={() => openRev('hist')}><BarChart3 size={15} />Desempenho</button>
              </div>
            </div>

            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="card space-y-2">
                <p className="mut text-xs font-semibold flex justify-between">EDITAL <BookOpen size={14} className="acc" /></p>
                <p className="text-3xl font-bold acc tabular-nums">{editalPct}%</p>
                <Bar v={editalPct} />
              </div>
              <div className="card space-y-1">
                <p className="mut text-xs font-semibold flex justify-between">REVISÕES HOJE <RotateCcw size={14} className="acc" /></p>
                <p className="text-3xl font-bold tabular-nums">{due.length}</p>
                <p className="mut text-xs">{due.length ? 'Aguardando revisão' : 'Tudo em dia!'}</p>
              </div>
              <button className="card space-y-1 text-left" onClick={() => openRev('hist')}>
                <p className="mut text-xs font-semibold flex justify-between">SIMULADOS <CheckCircle2 size={14} className={bestScore >= 40 ? 'ok' : 'bad'} /></p>
                <p className="text-3xl font-bold tabular-nums">{bestScore}<span className="mut text-sm font-normal"> pts</span></p>
                <p className="mut text-xs">Média: <b>{avgScore}</b> • {attempts.length} prova(s)</p>
              </button>
              <button className="card space-y-1 text-left" onClick={() => openRev('errors')}>
                <p className="mut text-xs font-semibold flex justify-between">CADERNO <AlertCircle size={14} className="text-orange-500" /></p>
                <p className="text-3xl font-bold tabular-nums">{pending}</p>
                <p className="acc text-xs font-semibold flex items-center gap-1">Revisar erros <ArrowRight size={12} /></p>
              </button>
            </section>

            <div className="grid md:grid-cols-2 gap-3">
              <section className="card space-y-3">
                <div className="flex justify-between"><h3 className="font-bold flex items-center gap-2"><Calendar size={16} className="acc" />Cronograma de {todayName}</h3><button className="acc text-xs font-semibold" onClick={() => setTab('week')}>Ver semana</button></div>
                {!todayItems.length ? <p className="mut text-sm py-3">Nenhuma matéria agendada para hoje.</p> : (
                  <div className="space-y-2">{todayItems.map((i) => (
                    <label key={i.id} className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer text-sm ${i.done ? 'line-through mut' : ''}`} style={{ borderColor: 'var(--line)' }}>
                      <input type="checkbox" checked={i.done} onChange={() => { set('schedule', (s) => ({ ...s, [todayName]: s[todayName].map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)) })); if (!i.done) activity(); }} />
                      <span className="flex-1 font-medium">{i.discipline}</span><span className="mut text-xs">{i.period}</span>
                    </label>
                  ))}</div>
                )}
              </section>
              <section className="card space-y-3">
                <div className="flex justify-between"><h3 className="font-bold flex items-center gap-2"><RotateCcw size={16} className="acc" />Revisões de hoje ({due.length})</h3><span className="mut text-xs">{reminders.join('/')}d</span></div>
                {!due.length ? <p className="mut text-sm py-3">Marque “Teoria” em um assunto para agendar revisões.</p> : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">{due.map(({ d, t, s }) => (
                    <div key={t.id + s} className="flex items-center justify-between gap-3 border-t pt-2 first:border-t-0 first:pt-0" style={{ borderColor: 'var(--line)' }}>
                      <p className="text-sm"><b>{t.title}</b><br /><span className="mut text-xs">{d.name} • {STAGES[s]}d • {br(t.reviews[s].date)}</span></p>
                      <button className="btn shrink-0" onClick={() => { patchTopic(d.id, t.id, (x) => ({ ...x, reviews: { ...x.reviews, [s]: { ...x.reviews[s], done: true } } })); activity(); setToast('Revisão concluída'); }}><Check size={14} />Revisei</button>
                    </div>
                  ))}</div>
                )}
              </section>
            </div>

            <section className="card grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
              <h3 className="font-bold sm:col-span-2 lg:col-span-3 flex items-center gap-2"><Flame size={16} className="text-orange-500" />Alta Incidência</h3>
              {disciplines.filter((d) => d.highWeight).map((d) => (
                <button key={d.id} className="text-left space-y-1" onClick={() => { setTab('disc'); setOpen(d.id); setQuery(''); }}>
                  <span className="flex justify-between text-sm"><span>{d.name}</span><span className="mut font-semibold">{progress(d.topics)}%</span></span><Bar v={progress(d.topics)} />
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
                    <span className="flex justify-between gap-2 text-sm font-semibold"><span>{d.name}{d.highWeight && <Flame size={13} className="inline ml-1 text-orange-500" />}</span><span className="mut">{progress(d.topics)}% <ChevronDown size={15} className={`inline transition-transform ${open === d.id ? 'rotate-180' : ''}`} /></span></span><Bar v={progress(d.topics)} />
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

          {/* ===================== SIMULADOS (CARTÃO-RESPOSTA) ===================== */}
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
                <p className="mut text-sm">{exam.result.wrong} erradas (enviadas para Revisão e Flashcards) e {exam.result.blank} em branco.</p>
                <div className="flex gap-2">
                  <button className="btn pri" onClick={() => openRev('errors')}>Ver Erros</button>
                  <button className="btn" onClick={() => openRev('hist')}>Ver Desempenho</button>
                </div>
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

          {/* ===================== QUESTÕES (MODOS DE PROVA) ===================== */}
          {tab === 'quest' && <div className="space-y-4">
            {qMode === 'setup' && (
              <>
                <section className="card space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold">Montar Prova de Questões</h2>
                      <p className="mut text-xs">O gabarito só é revelado ao finalizar. Erros vão direto para Revisão e Flashcards.</p>
                    </div>
                    <button className="btn" onClick={() => setShowNewQ(!showNewQ)}><Plus size={15} />Nova questão</button>
                  </div>

                  <label className="block space-y-1 max-w-xs">
                    <span className="mut text-xs font-semibold">Filtrar disciplina</span>
                    <select className="inp" value={qDisc} onChange={(e) => setQDisc(e.target.value)}>
                      <option value="Todas">Todas as disciplinas ({questionBank.length})</option>
                      {names.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </label>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {[[10, 'Prova Rápida', 'Ideal para aquecer'], [20, 'Prova Média', 'Treino equilibrado'], [40, 'Prova Longa', 'Resistência e foco'], [0, 'Prova Completa', 'Todas do filtro']].map(([n, title, desc]) => (
                      <button key={title} className="card text-left space-y-1 hover:border-blue-500 transition-colors" onClick={() => startQuiz(n, title)}>
                        <b className="acc text-sm">{title}</b>
                        <p className="text-2xl font-bold tabular-nums">{n || questionBank.filter((q) => qDisc === 'Todas' || q.discipline === qDisc).length}</p>
                        <p className="mut text-xs">{desc}</p>
                      </button>
                    ))}
                  </div>
                </section>

                {showNewQ && (
                  <form className="card grid sm:grid-cols-2 gap-3" onSubmit={submit((v, f) => {
                    const nova = { id: uid('qb'), discipline: v.discipline, topic: v.topic.trim(), statement: v.statement.trim(), options: { A: v.A.trim(), B: v.B.trim(), C: v.C.trim(), D: v.D.trim() }, correct: v.correct, comment: v.comment.trim() };
                    set('questionBank', (l) => [nova, ...l]);
                    f.reset(); setShowNewQ(false); setToast('Questão adicionada ao banco!');
                  })}>
                    <h3 className="font-bold sm:col-span-2">Cadastrar nova questão</h3>
                    <Select name="discipline" options={names} /><input name="topic" className="inp" placeholder="Assunto" />
                    <textarea name="statement" required rows={3} className="inp sm:col-span-2" placeholder="Enunciado da questão..." />
                    <input name="A" required className="inp" placeholder="Alternativa A" /><input name="B" required className="inp" placeholder="Alternativa B" />
                    <input name="C" required className="inp" placeholder="Alternativa C" /><input name="D" required className="inp" placeholder="Alternativa D" />
                    <Select name="correct" options={ABCD} /><input name="comment" className="inp" placeholder="Artigo / Comentário" />
                    <button type="submit" className="btn pri sm:col-span-2">Salvar questão</button>
                  </form>
                )}
              </>
            )}

            {qMode === 'running' && qSession[qIdx] && (
              <>
                <div className="card flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <b className="text-sm">{qSessionTitle}</b>
                    <p className="mut text-xs">Respondidas: {Object.keys(qAnswers).length} de {qSession.length}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn" onClick={() => setQMode('setup')}>Cancelar</button>
                    <button className="btn pri" onClick={finishQuiz}>Finalizar prova</button>
                  </div>
                  <div className="w-full"><Bar v={pct(qIdx + 1, qSession.length)} /></div>
                </div>

                <QuestionCard
                  q={qSession[qIdx]}
                  chosen={qAnswers[qSession[qIdx].id]}
                  reveal={false}
                  onPick={(opt) => setQAnswers((p) => ({ ...p, [qSession[qIdx].id]: opt }))}
                />

                <div className="flex justify-between gap-2">
                  <button className="btn" disabled={qIdx === 0} onClick={() => setQIdx((i) => Math.max(0, i - 1))}><ChevronLeft size={16} />Anterior</button>
                  <button className="btn pri" onClick={() => (qIdx >= qSession.length - 1 ? finishQuiz() : setQIdx((i) => i + 1))}>
                    {qIdx >= qSession.length - 1 ? 'Finalizar prova' : 'Próxima'}{qIdx < qSession.length - 1 && <ChevronRight size={16} />}
                  </button>
                </div>
              </>
            )}

            {qMode === 'done' && qResult && (
              <div className="space-y-4">
                <section className="card space-y-3">
                  <h3 className={`text-2xl font-bold ${qResult.passed ? 'ok' : 'bad'}`}>
                    {qResult.correct}/{qResult.total} ({qResult.percent}%) — {qResult.passed ? 'Aprovado' : 'Abaixo da meta'}
                  </h3>
                  <p className="mut text-sm">{qResult.wrong} erradas (enviadas para Revisão e Flashcards) e {qResult.blank} em branco.</p>
                  <div className="flex flex-wrap gap-2">
                    <button className="btn pri" onClick={() => openRev('errors')}>Ir para Revisão (Erros & Desempenho)</button>
                    <button className="btn" onClick={() => openRev('cards')}>Estudar Flashcards</button>
                    <button className="btn" onClick={() => setQMode('setup')}><Shuffle size={14} />Nova prova</button>
                  </div>
                </section>

                <div className="space-y-3">
                  {qSession.map((q) => (
                    <QuestionCard key={q.id} q={q} chosen={qAnswers[q.id]} reveal={true} onPick={() => {}} />
                  ))}
                </div>
              </div>
            )}
          </div>}

          {/* ===================== REVISÃO UNIFICADA (ERROS, DESEMPENHO, FLASHCARDS) ===================== */}
          {isRevTab && <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[['errors', `Erros (${pending})`], ['hist', `Desempenho (${attempts.length})`], ['cards', `Flashcards (${pending})`]].map(([k, label]) => (
                <button key={k} className={`btn ${activeRevSub === k ? 'pri' : ''}`} onClick={() => openRev(k)}>{label}</button>
              ))}
            </div>

            {activeRevSub === 'errors' && <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  {['Todos', 'Pendentes', 'Revisados'].map((f) => (
                    <button key={f} className={`btn ${filter === f ? 'pri' : ''}`} onClick={() => setFilter(f)}>{f}</button>
                  ))}
                </div>
                {errors.length > 0 && (
                  <button
                    className="btn bad"
                    onClick={() => window.confirm('Excluir todos os erros do caderno?') && set('errorNotebook', () => [])}
                  >
                    <Trash2 size={14} />Excluir todos
                  </button>
                )}
              </div>

              {(() => {
                const list = errors.filter((e) => filter === 'Todos' || (e.status === 'pending') === (filter === 'Pendentes'));
                const toggleStatus = (id) => set('errorNotebook', (l) => l.map((e) => (e.id === id ? { ...e, status: e.status === 'pending' ? 'reviewed' : 'pending' } : e)));
                return !list.length ? <Empty>Nada aqui. Finalize uma prova em Questões ou Simulados para preencher automaticamente.</Empty> : (
                  <div className="grid md:grid-cols-2 gap-3">{list.map((e) => (
                    <section key={e.id} className="card space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <b className="text-sm acc">{e.discipline}</b>
                            <p className="mut text-xs">{e.examTitle} • Q{e.questionNumber} • {e.date}</p>
                          </div>
                          <Del label="Excluir erro" onClick={() => set('errorNotebook', (l) => l.filter((x) => x.id !== e.id))} />
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-center text-xs">
                          <div className="rounded-lg p-2 border" style={{ borderColor: 'var(--bad)', background: 'var(--bg)' }}>
                            <span className="mut block">Você marcou</span>
                            <b className="text-base bad">{e.marked}</b>
                          </div>
                          <div className="rounded-lg p-2 border" style={{ borderColor: 'var(--ok)', background: 'var(--bg)' }}>
                            <span className="mut block">Gabarito certo</span>
                            <b className="text-base ok">{e.official}</b>
                          </div>
                        </div>

                        {e.doubt && <p className="text-sm leading-relaxed">{e.doubt}</p>}
                        {e.article && <p className="mut text-xs rounded-lg p-2" style={{ background: 'var(--bg)' }}><b>Base:</b> {e.article}</p>}
                      </div>

                      <button className={`btn w-full ${e.status === 'pending' ? '' : 'ok'}`} onClick={() => toggleStatus(e.id)}>
                        <Check size={14} />{e.status === 'pending' ? 'Marcar como revisado' : 'Revisado'}
                      </button>
                    </section>
                  ))}</div>
                );
              })()}
            </>}

            {activeRevSub === 'hist' && (!attempts.length ? <Empty>Finalize uma prova em Questões ou Simulados para gerar seu gráfico de desempenho.</Empty> : (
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

            {activeRevSub === 'cards' && <Flashcards errors={errors} onDone={(id) => { set('errorNotebook', (l) => l.map((e) => (e.id === id ? { ...e, status: 'reviewed' } : e))); activity(); }} />}
          </div>}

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
export { Root as App };
