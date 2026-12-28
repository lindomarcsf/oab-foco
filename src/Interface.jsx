import React from 'react';
import { House, BookOpen, Target, RotateCcw, Scale, Shield, ExternalLink, Download, Upload, Plus } from 'lucide-react';

// [grupo, ícone, [[id da aba, nome]]]
const GROUPS = [
  ['Hoje', House, [['home', 'Painel']]],
  ['Estudar', BookOpen, [['disc', 'Disciplinas'], ['week', 'Cronograma']]],
  ['Praticar', Target, [['quest', 'Questões'], ['exams', 'Provas'], ['cards', 'Flashcards']]],
  ['Revisar', RotateCcw, [['errors', 'Erros'], ['hist', 'Desempenho']]],
  ['Leis', Scale, [['law', 'Vade Mecum']]],
  ['Admin', Shield, [['admin', 'Administração']]],
];
const groupOf = (tab) => GROUPS.find((g) => g[2].some((i) => i[0] === tab));

const STYLE = `
.app{--bg:#f3f4f7;--acc:#243f8f;--line:#dfe2e9}
.app.dark{--bg:#0f131c;--acc:#9db2ff;--line:#293044}
.app .card{border-radius:10px}
.app .btn{min-height:38px}
.app main{padding-top:.5rem}
.app .side{background:var(--card);border-color:var(--line)}
.app .item{border-radius:8px;color:var(--mut);font-weight:600}
.app .item[aria-current]{background:var(--acc);color:var(--on)}
.app .seg{border-bottom:1px solid var(--line)}
.app .seg button{padding:.6rem .2rem;font-weight:600;color:var(--mut);border-bottom:2px solid transparent}
.app .seg button[aria-current]{color:var(--ink);border-color:var(--acc)}
`;

export function Nav({ tab, go, admin, pending }) {
  const groups = GROUPS.filter((g) => admin || g[0] !== 'Admin');
  return (<>
    <style>{STYLE}</style>
    <aside className="side hidden md:flex flex-col gap-4 w-56 shrink-0 h-screen sticky top-0 overflow-y-auto border-r p-3">
      <h1 className="text-xl font-bold acc px-3 pt-2">OAB Foco</h1>
      {groups.map(([name, Icon, items]) => (
        <div key={name}>
          <p className="mut flex items-center gap-2 px-3 pb-1 text-xs"><Icon size={14} />{name}</p>
          {items.map(([id, label]) => (
            <button key={id} onClick={() => go(id)} aria-current={tab === id ? 'page' : undefined} className="item block w-full text-left px-3 py-2 text-sm">
              {label}{id === 'errors' && pending > 0 && ` (${pending})`}
            </button>
          ))}
        </div>
      ))}
    </aside>
    <nav className="side md:hidden fixed bottom-0 inset-x-0 z-20 flex border-t p-1">
      {groups.map(([name, Icon, items]) => (
        <button key={name} onClick={() => go(items[0][0])} aria-current={groupOf(tab)?.[0] === name ? 'page' : undefined} className="item flex-1 flex flex-col items-center gap-1 py-2 text-xs">
          <Icon size={20} />{name}
        </button>
      ))}
    </nav>
  </>);
}

const P = 'https://www.planalto.gov.br/ccivil_03/';
const LAWS = [
  ['Constituição Federal', 'constituicao/constituicao.htm'], ['Estatuto da OAB', 'leis/l8906.htm'],
  ['Código Civil', 'leis/2002/l10406compilada.htm'], ['CPC', '_ato2015-2018/2015/lei/l13105.htm'],
  ['Código Penal', 'decreto-lei/del2848compilado.htm'], ['CPP', 'decreto-lei/del3689compilado.htm'],
  ['CLT', 'decreto-lei/del5452compilado.htm'], ['CTN', 'leis/l5172compilado.htm'],
  ['CDC', 'leis/l8078compilado.htm'], ['ECA', 'leis/l8069.htm'], ['Lei de Licitações', '_ato2019-2022/2021/lei/l14133.htm'],
];
const Link = ({ href, children }) => <a className="btn" href={href} target="_blank" rel="noreferrer">{children}<ExternalLink size={13} /></a>;

export function SubNav({ tab, go }) {
  const [name, , items] = groupOf(tab);
  return (<>
    <h2 className="text-2xl font-bold">{name}</h2>
    {items.length > 1 && <div className="seg flex gap-5 text-sm overflow-x-auto">
      {items.map(([id, label]) => <button key={id} onClick={() => go(id)} aria-current={tab === id ? 'page' : undefined}>{label}</button>)}
    </div>}
    {tab === 'law' && <section className="card space-y-2"><h3 className="font-bold">Leis oficiais (Planalto)</h3>
      <div className="flex flex-wrap gap-2">{LAWS.map(([n, u]) => <Link key={n} href={P + u}>{n}</Link>)}</div></section>}
    {tab === 'exams' && <div><Link href="https://oab.fgv.br">Provas e gabaritos oficiais (FGV)</Link></div>}
  </>);
}

// Questões autorais: [disciplina, enunciado, alternativas, gabarito, fundamento]
const SEED = [
  ['Ética Profissional', 'A pretensão à punibilidade das infrações disciplinares prescreve, em regra, em:', ['2 anos', '3 anos', '5 anos', '10 anos'], 'C', 'Art. 43 da Lei 8.906/94.'],
  ['Direito Constitucional', 'Para conhecer informações sobre si em banco de dados público, após recusa, cabe:', ['Habeas data', 'Habeas corpus', 'Ação popular', 'Mandado de injunção'], 'A', 'Art. 5º, LXXII, CF.'],
  ['Direito Civil', 'Quando a lei não fixa prazo menor, a prescrição ocorre em:', ['3 anos', '10 anos', '5 anos', '20 anos'], 'B', 'Art. 205 do CC.'],
  ['Processo Civil', 'O prazo para interpor apelação é de:', ['5 dias úteis', '8 dias úteis', '10 dias úteis', '15 dias úteis'], 'D', 'Art. 1.003, § 5º, CPC.'],
  ['Direito Penal', 'São penalmente inimputáveis os menores de:', ['16 anos', '18 anos', '21 anos', '14 anos'], 'B', 'Art. 27 do CP.'],
  ['Processo Penal', 'Em crime não hediondo, a prisão temporária dura:', ['5 dias, prorrogáveis por mais 5', '10 dias, sem prorrogação', '30 dias, prorrogáveis por mais 30', '15 dias, prorrogáveis por mais 15'], 'A', 'Art. 2º da Lei 7.960/89.'],
  ['Direito do Trabalho', 'Os créditos trabalhistas prescrevem em:', ['2 anos, até 1 após a extinção', '3 anos, até 2 após a extinção', '5 anos, até 2 após a extinção', '10 anos, até 5 após a extinção'], 'C', 'Art. 7º, XXIX, CF.'],
  ['Processo do Trabalho', 'O prazo do recurso ordinário trabalhista é de:', ['5 dias', '15 dias', '10 dias', '8 dias'], 'D', 'Art. 895 da CLT.'],
  ['Direito Administrativo', 'NÃO é modalidade de licitação na Lei 14.133/21:', ['Pregão', 'Tomada de preços', 'Leilão', 'Diálogo competitivo'], 'B', 'Art. 28 da Lei 14.133/21.'],
  ['Direito Tributário', 'É exceção ao princípio da anterioridade:', ['IPTU', 'IPVA', 'Imposto de Importação', 'ITBI'], 'C', 'Art. 150, § 1º, CF.'],
  ['Direito do Consumidor', 'Na compra fora do estabelecimento, o prazo de arrependimento é de:', ['7 dias', '15 dias', '30 dias', '90 dias'], 'A', 'Art. 49 do CDC.'],
  ['Estatuto da Criança e do Adolescente', 'Para o ECA, criança é a pessoa com até:', ['10 anos incompletos', '14 anos incompletos', '16 anos incompletos', '12 anos incompletos'], 'D', 'Art. 2º do ECA.'],
];

export function AdminPlus({ db, setDb }) {
  const put = (key, id, patch) => setDb((p) => ({ ...p, [key]: p[key].map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const load = () => setDb((p) => ({ ...p, questionBank: [...p.questionBank, ...SEED
    .map(([discipline, statement, o, correct, comment], i) => ({ id: `seed-${i}`, discipline, topic: 'Geral', statement, options: { A: o[0], B: o[1], C: o[2], D: o[3] }, correct, comment }))
    .filter((q) => !p.questionBank.some((x) => x.id === q.id))] }));
  const backup = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }));
    a.download = 'oab-foco-backup.json';
    a.click();
  };
  const restore = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.disciplines)) throw new Error();
      if (window.confirm('Substituir os dados atuais pelo backup?')) setDb((p) => ({ ...p, ...data }));
    } catch { window.alert('Arquivo de backup inválido.'); }
  };
  const Edit = ({ value, onSave, label }) => <input key={value} aria-label={label} className="inp" defaultValue={value} onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== value) onSave(v); }} />;

  return (<>
    <section className="card flex flex-wrap gap-2">
      <button className="btn pri" onClick={backup}><Download size={15} />Baixar backup</button>
      <label className="btn"><Upload size={15} />Restaurar backup<input type="file" accept=".json" hidden onChange={restore} /></label>
      <button className="btn" onClick={load}><Plus size={15} />Carregar 12 questões</button>
    </section>
    <section className="card space-y-2"><h3 className="font-bold">Editar disciplinas e assuntos</h3>
      {db.disciplines.map((d) => (
        <details key={d.id}><summary className="cursor-pointer text-sm py-1">{d.name}</summary>
          <div className="space-y-2 py-2">
            <Edit label="Nome da disciplina" value={d.name} onSave={(name) => put('disciplines', d.id, { name })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!d.highWeight} onChange={(e) => put('disciplines', d.id, { highWeight: e.target.checked })} />Alta incidência</label>
            {d.topics.map((t) => <Edit key={t.id} label="Assunto" value={t.title} onSave={(title) => put('disciplines', d.id, { topics: d.topics.map((x) => (x.id === t.id ? { ...x, title } : x)) })} />)}
          </div>
        </details>
      ))}
    </section>
    {db.exams.length > 0 && <section className="card space-y-2"><h3 className="font-bold">Corrigir provas</h3>
      {db.exams.map((x) => (
        <div key={x.id} className="grid sm:grid-cols-2 gap-2">
          <Edit label="Nome da prova" value={x.title} onSave={(title) => put('exams', x.id, { title })} />
          <Edit label="Gabarito" value={x.answerKey.join('')} onSave={(v) => {
            const answerKey = v.toUpperCase().replace(/[^ABCD]/g, '').split('');
            if (answerKey.length === x.totalQuestions) put('exams', x.id, { answerKey });
            else window.alert(`São necessárias ${x.totalQuestions} letras.`);
          }} />
        </div>
      ))}
    </section>}
  </>);
}
