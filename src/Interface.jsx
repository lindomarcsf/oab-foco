import React from 'react';
import { House, BookOpen, Target, Shield, ExternalLink, ArrowUp, ArrowDown } from 'lucide-react';

// [grupo, ícone, [[id da aba, nome]]]
const GROUPS = [
  ['Hoje', House, [['home', 'Painel']]],
  ['Estudar', BookOpen, [['disc', 'Disciplinas'], ['week', 'Cronograma'], ['law', 'Leis oficiais']]],
  ['Praticar', Target, [['quest', 'Questões'], ['exams', 'Provas'], ['rev', 'Revisão']]],
  ['Admin', Shield, [['admin', 'Administração']]],
];
const mapTab = (tab) => (['errors', 'hist', 'cards'].includes(tab) ? 'rev' : tab);
const groupOf = (tab) => {
  const id = mapTab(tab);
  return GROUPS.find((g) => g[2].some((i) => i[0] === id)) || GROUPS[0];
};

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
.app .seg button{padding:.6rem .2rem;font-weight:600;color:var(--mut);border-bottom:2px solid transparent;white-space:nowrap}
.app .seg button[aria-current]{color:var(--ink);border-color:var(--acc)}
`;

export function Nav({ tab, go, admin, pending }) {
  const cur = mapTab(tab);
  const groups = GROUPS.filter((g) => admin || g[0] !== 'Admin');
  return (<>
    <style>{STYLE}</style>
    <aside className="side hidden md:flex flex-col gap-4 w-56 shrink-0 h-screen sticky top-0 overflow-y-auto border-r p-3">
      <h1 className="text-xl font-bold acc px-3 pt-2">OAB Foco</h1>
      {groups.map(([name, Icon, items]) => (
        <div key={name}>
          <p className="mut flex items-center gap-2 px-3 pb-1 text-xs"><Icon size={14} />{name}</p>
          {items.map(([id, label]) => (
            <button key={id} onClick={() => go(id)} aria-current={cur === id ? 'page' : undefined} className="item block w-full text-left px-3 py-2 text-sm">
              {label}{id === 'rev' && pending > 0 && ` (${pending})`}
            </button>
          ))}
        </div>
      ))}
    </aside>
    <nav className="side md:hidden fixed bottom-0 inset-x-0 z-20 flex border-t p-1">
      {groups.map(([name, Icon, items]) => (
        <button key={name} onClick={() => go(items[0][0])} aria-current={groupOf(cur)?.[0] === name ? 'page' : undefined} className="item flex-1 flex flex-col items-center gap-1 py-2 text-xs">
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
  const cur = mapTab(tab);
  const [name, , items] = groupOf(cur);
  return (<>
    <h2 className="text-2xl font-bold">{name}</h2>
    {items.length > 1 && <div className="seg flex gap-5 text-sm overflow-x-auto">
      {items.map(([id, label]) => <button key={id} onClick={() => go(id)} aria-current={cur === id ? 'page' : undefined}>{label}</button>)}
    </div>}
    {cur === 'law' && <section className="card space-y-2"><p className="mut text-sm">Textos no site do Planalto.</p>
      <div className="flex flex-wrap gap-2">{LAWS.map(([n, u]) => <Link key={n} href={P + u}>{n}</Link>)}</div></section>}
    {cur === 'exams' && <div><Link href="https://oab.fgv.br">Provas e gabaritos oficiais (FGV)</Link></div>}
  </>);
}

const move = (list, i, step) => { const l = [...list]; [l[i], l[i + step]] = [l[i + step], l[i]]; return l; };
const Arrows = ({ i, total, onMove, name }) => (
  <span className="flex gap-1 shrink-0">
    <button type="button" className="btn" aria-label={`Subir ${name}`} disabled={i === 0} onClick={() => onMove(-1)}><ArrowUp size={14} /></button>
    <button type="button" className="btn" aria-label={`Descer ${name}`} disabled={i === total - 1} onClick={() => onMove(1)}><ArrowDown size={14} /></button>
  </span>
);

export function AdminPlus({ db, setDb, reminders }) {
  const put = (key, id, patch) => setDb((p) => ({ ...p, [key]: p[key].map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const saveReminders = (e) => {
    e.preventDefault();
    const days = [...new FormData(e.target).values()].map(Number).sort((a, b) => a - b);
    if (new Set(days).size < 3) return window.alert('Use três prazos diferentes.');
    setDb((p) => ({ ...p, law: { ...p.law, reminders: days } }));
    window.alert('Lembretes salvos.');
  };
  const Edit = ({ value, onSave, label }) => <input key={value} aria-label={label} className="inp" defaultValue={value} onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== value) onSave(v); }} />;

  return (<>
    <form className="card space-y-2" onSubmit={saveReminders}>
      <h3 className="font-bold">Lembretes de revisão (dias após marcar Teoria)</h3>
      <div className="flex flex-wrap gap-2" key={reminders.join()}>
        {reminders.map((d, i) => <input key={i} name={`r${i}`} aria-label={`${i + 1}º lembrete`} type="number" min={1} max={365} required defaultValue={d} className="inp" style={{ width: 90 }} />)}
        <button className="btn pri">Salvar</button>
      </div>
    </form>
    <section className="card space-y-2"><h3 className="font-bold">Organizar disciplinas e assuntos</h3>
      {db.disciplines.map((d, i) => (
        <div key={d.id} className="flex items-start gap-2 border-t pt-2" style={{ borderColor: 'var(--line)' }}>
          <details className="flex-1 min-w-0"><summary className="cursor-pointer text-sm py-2">{d.name}</summary>
            <div className="space-y-2 py-2">
              <Edit label="Nome da disciplina" value={d.name} onSave={(name) => put('disciplines', d.id, { name })} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!d.highWeight} onChange={(e) => put('disciplines', d.id, { highWeight: e.target.checked })} />Alta incidência</label>
              {d.topics.map((t, j) => (
                <div key={t.id} className="flex gap-2">
                  <Edit label="Assunto" value={t.title} onSave={(title) => put('disciplines', d.id, { topics: d.topics.map((x) => (x.id === t.id ? { ...x, title } : x)) })} />
                  <Arrows i={j} total={d.topics.length} name={t.title} onMove={(s) => put('disciplines', d.id, { topics: move(d.topics, j, s) })} />
                </div>
              ))}
            </div>
          </details>
          <Arrows i={i} total={db.disciplines.length} name={d.name} onMove={(s) => setDb((p) => ({ ...p, disciplines: move(p.disciplines, i, s) }))} />
        </div>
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
