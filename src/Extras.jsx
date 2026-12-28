import React, { useState, useEffect, useRef } from 'react';
import { Bell, Trash2 } from 'lucide-react';
import { supabase } from './supabaseClient';

const PROG = ['theory', 'questions', 'reviews'];
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

// Separa conteúdo global (só o admin grava) de dados pessoais
function split(db) {
  const progress = {};
  const disciplines = db.disciplines.map((d) => ({ ...d, topics: d.topics.map(({ theory, questions, reviews, ...t }) => { if (theory || questions || reviews) progress[t.id] = { theory, questions, reviews }; return t; }) }));
  const { exams, questionBank, articles, notices, attempts, errorNotebook, schedule, studyStats, law } = db;
  return [{ disciplines, exams, questionBank, articles, notices }, { progress, attempts, errorNotebook, schedule, studyStats, law }];
}
const merge = (base, content, mine) => {
  const all = { ...base, ...content, ...mine };
  all.disciplines = all.disciplines.map((d) => ({ ...d, topics: d.topics.map((t) => ({ ...t, ...Object.fromEntries(PROG.map((k) => [k, mine?.progress?.[t.id]?.[k] ?? (k === 'reviews' ? null : false)])) })) }));
  delete all.progress;
  return all;
};

export function useCloud(user, admin, db, setDb, base) {
  const [sync, setSync] = useState('loading');
  const [loaded, setLoaded] = useState(false);
  const last = useRef(null);
  const key = `oab_foco_${user.id}`;
  useEffect(() => { (async () => {
    try {
      const [c, u] = await Promise.all([
        supabase.from('oab_content').select('data').eq('id', 'global').maybeSingle(),
        supabase.from('oab_user').select('data').eq('user_id', user.id).maybeSingle()]);
      if (c.error || u.error) throw c.error || u.error;
      let content = c.data?.data, mine = u.data?.data;
      if (admin && (!content || !mine)) { // migra os dados antigos no 1º acesso do admin
        const old = await supabase.from('oab_state').select('data').eq('id', 'meu-estudo-oab').maybeSingle();
        if (old.error) throw old.error;
        if (old.data?.data) { const [oc, om] = split({ ...base, ...old.data.data }); content ||= oc; mine ||= om; }
      }
      const all = merge(base, content, mine);
      const [sc, sm] = split(all);
      last.current = [c.data ? JSON.stringify(sc) : '', u.data ? JSON.stringify(sm) : ''];
      setDb(all);
    } catch (e) { console.error(e); const cache = read(key); if (cache) setDb(cache); setSync('error'); }
    setLoaded(true);
  })(); }, []);
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(key, JSON.stringify(db));
    if (!last.current) return; // leitura falhou: não sobrescreve a nuvem
    const [c, m] = split(db).map((x) => JSON.stringify(x));
    const jobs = [];
    if (admin && c !== last.current[0]) jobs.push([0, c, 'oab_content', { id: 'global' }]);
    if (m !== last.current[1]) jobs.push([1, m, 'oab_user', { user_id: user.id }]);
    if (!jobs.length) return setSync('saved');
    setSync('saving');
    const t = setTimeout(async () => {
      let ok = true;
      for (const [i, json, table, id] of jobs) {
        const { error } = await supabase.from(table).upsert({ ...id, data: JSON.parse(json), updated_at: new Date().toISOString() });
        if (error) ok = false; else last.current[i] = json;
      }
      setSync(ok ? 'saved' : 'error');
    }, 800);
    return () => clearTimeout(t);
  }, [db, loaded]);
  return { sync, loaded };
}

export function Gate({ css, children }) {
  const [session, setSession] = useState();
  const [profile, setProfile] = useState();
  const [mode, setMode] = useState('in');
  const [msg, setMsg] = useState('');
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((ev, s) => { setSession(s); if (ev === 'PASSWORD_RECOVERY') setMode('new'); });
    return () => data.subscription.unsubscribe();
  }, []);
  const id = session?.user.id;
  useEffect(() => { setProfile(undefined); if (id) supabase.from('profiles').select('*').eq('id', id).single().then(({ data }) => setProfile(data)); }, [id]);
  if (session && profile && !profile.blocked && mode !== 'new') return <React.Fragment key={id}>{children(session.user, profile)}</React.Fragment>;
  const submit = async (e) => {
    e.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(e.target));
    const a = supabase.auth;
    const { error } = mode === 'in' ? await a.signInWithPassword({ email, password }) : mode === 'up' ? await a.signUp({ email, password })
      : mode === 'reset' ? await a.resetPasswordForEmail(email, { redirectTo: window.location.origin }) : await a.updateUser({ password });
    setMsg(error ? error.message : mode === 'up' ? 'Confira seu e-mail para confirmar a conta.' : mode === 'reset' ? 'Link enviado ao seu e-mail.' : '');
    if (!error && mode === 'new') setMode('in');
  };
  const wait = session === undefined || (session && profile === undefined && mode !== 'new');
  return (
    <div className="app min-h-screen grid place-items-center p-4"><style>{css}</style>
      {wait ? <p>Carregando…</p> : session && mode !== 'new' ? <div className="card text-center space-y-3"><p>{profile ? 'Sua conta está bloqueada.' : 'Perfil não encontrado.'}</p><button className="btn" onClick={() => supabase.auth.signOut()}>Sair</button></div> : (
        <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
          <h1 className="text-2xl font-bold acc">OAB Foco</h1>
          {mode !== 'new' && <input name="email" type="email" required autoComplete="email" placeholder="E-mail" className="inp" />}
          {mode !== 'reset' && <input name="password" type="password" required minLength={6} placeholder={mode === 'new' ? 'Nova senha' : 'Senha'} className="inp" />}
          <button className="btn pri w-full">{{ in: 'Entrar', up: 'Criar conta', reset: 'Recuperar senha', new: 'Salvar senha' }[mode]}</button>
          {msg && <p role="status" className="text-sm">{msg}</p>}
          <div className="flex justify-between text-xs mut"><button type="button" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>{mode === 'in' ? 'Criar conta' : 'Já tenho conta'}</button><button type="button" onClick={() => setMode('reset')}>Esqueci a senha</button></div>
        </form>)}
    </div>
  );
}

export function Notices({ uid, items }) {
  const [open, setOpen] = useState(false);
  const [perm, setPerm] = useState(window.Notification?.permission);
  useEffect(() => { navigator.serviceWorker?.register('/sw.js'); }, []);
  useEffect(() => {
    if (perm !== 'granted') return;
    const fire = async () => {
      const key = `oab_sent_${uid}`, day = new Date().toDateString(), sent = read(key) || {};
      for (const text of items) if (sent[text] !== day) {
        const reg = await navigator.serviceWorker?.getRegistration();
        reg ? reg.showNotification('OAB Foco', { body: text }) : new Notification('OAB Foco', { body: text });
        sent[text] = day;
      }
      localStorage.setItem(key, JSON.stringify(sent));
    };
    fire(); const i = setInterval(fire, 18e5); return () => clearInterval(i);
  }, [perm, items.join()]);
  return (
    <div className="relative">
      <button className="btn" aria-label={`Notificações (${items.length})`} onClick={() => setOpen(!open)}><Bell size={15} />{items.length || ''}</button>
      {open && <div className="card absolute right-0 mt-2 w-64 z-30 space-y-2 text-sm shadow-lg">
        {items.length ? items.map((t) => <p key={t}>{t}</p>) : <p className="mut">Nada pendente.</p>}
        {perm === 'default' && <button className="btn pri w-full" onClick={() => Notification.requestPermission().then(setPerm)}>Ativar no aparelho</button>}
      </div>}
    </div>
  );
}

export function Chart({ attempts }) {
  const list = [...attempts].reverse();
  if (list.length < 2) return <p className="card mut text-sm">O gráfico de evolução aparece a partir de 2 simulados.</p>;
  const x = (i) => 30 + (i * 560) / (list.length - 1), y = (p) => 170 - p * 1.6;
  return (
    <figure className="card"><figcaption className="font-bold text-sm">Evolução (% de acertos)</figcaption>
      <svg viewBox="0 0 600 185" className="w-full">
        {[0, 50, 100].map((p) => <g key={p}><line x1="30" x2="590" y1={y(p)} y2={y(p)} stroke="var(--line)" strokeDasharray={p === 50 ? '5' : undefined} /><text x="0" y={y(p) + 4} fontSize="11" fill="var(--mut)">{p}</text></g>)}
        <polyline fill="none" stroke="var(--acc)" strokeWidth="3" points={list.map((a, i) => `${x(i)},${y(a.percent)}`).join(' ')} />
        {list.map((a, i) => <circle key={a.id} cx={x(i)} cy={y(a.percent)} r="5" fill="var(--acc)"><title>{`${a.date}: ${a.percent}%`}</title></circle>)}
      </svg>
    </figure>
  );
}

export function Flashcards({ errors, onDone }) {
  const [n, setN] = useState(0);
  const [back, setBack] = useState(false);
  const list = errors.filter((e) => e.status === 'pending');
  if (!list.length) return <p className="card mut text-center text-sm">Nenhum cartão pendente.</p>;
  const e = list[n % list.length];
  const go = () => { setBack(false); setN(n + 1); };
  return (
    <div className="max-w-md mx-auto space-y-3">
      <button className="card w-full min-h-[16rem] space-y-3" onClick={() => setBack(!back)}>
        <small className="mut">{e.discipline}, questão {e.questionNumber}</small>
        {back ? <><p className="font-bold">{e.article || 'Sem artigo anotado'}</p><p>{e.reason || 'Sem explicação anotada.'}</p><p className="ok text-sm">Gabarito: {e.official}</p></>
          : <p className="text-lg">{e.doubt || `Por que a resposta era ${e.official}, e não ${e.marked}?`}</p>}
        <small className="acc block">Toque para virar</small>
      </button>
      <div className="grid grid-cols-2 gap-2"><button className="btn" onClick={go}>Rever depois</button><button className="btn pri" onClick={() => { onDone(e.id); setBack(false); }}>Já sei</button></div>
    </div>
  );
}

export function VadeMecum({ admin, articles, law = {}, names, setArticles, setLaw }) {
  const patch = (id, p) => setLaw((l = {}) => ({ ...l, [id]: { ...l[id], ...p } }));
  const add = (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); setArticles((l) => [...l, { id: `art-${Date.now()}`, text: '', ...v }]); e.target.reset(); };
  return (<>
    {admin && <form onSubmit={add} className="card grid sm:grid-cols-3 gap-2"><select name="discipline" className="inp">{names.map((n) => <option key={n}>{n}</option>)}</select><input name="title" required className="inp" placeholder="Ex.: Art. 133 da CF/88" /><button className="btn pri">Adicionar artigo</button></form>}
    {articles.map((a) => {
      const mine = law[a.id] || {}, text = mine.text ?? a.text, marks = mine.marks || [];
      const re = marks.length ? new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g') : null;
      return (
        <details key={a.id} className="card">
          <summary className="cursor-pointer font-semibold text-sm">{mine.read && '✓ '}{a.title} <span className="mut font-normal">{a.discipline}</span></summary>
          <div className="space-y-2 pt-3">
            {text && <p className="whitespace-pre-wrap text-sm leading-relaxed">{re ? text.split(re).map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s)) : text}</p>}
            <textarea className="inp" rows={3} placeholder="Cole aqui o texto oficial do artigo" value={text} onChange={(e) => (admin ? setArticles((l) => l.map((x) => (x.id === a.id ? { ...x, text: e.target.value } : x))) : patch(a.id, { text: e.target.value }))} />
            <div className="flex flex-wrap gap-2">
              <button className="btn" onMouseDown={(e) => e.preventDefault()} onClick={() => { const s = window.getSelection().toString().trim(); if (s) patch(a.id, { marks: [...marks, s] }); }}>Destacar seleção</button>
              <button className="btn" onClick={() => patch(a.id, { marks: [] })}>Limpar destaques</button>
              <button className={`btn ${mine.read ? 'pri' : ''}`} onClick={() => patch(a.id, { read: !mine.read })}>Li este artigo</button>
              {admin && <button className="btn bad" aria-label="Excluir artigo" onClick={() => window.confirm('Excluir artigo?') && setArticles((l) => l.filter((x) => x.id !== a.id))}><Trash2 size={14} /></button>}
            </div>
          </div>
        </details>
      );
    })}
  </>);
}

export function Admin({ me, notices, setNotices }) {
  const [users, setUsers] = useState([]);
  const load = () => supabase.from('profiles').select('*').order('email').then(({ data }) => setUsers(data || []));
  useEffect(() => { load(); }, []);
  const change = async (id, p) => { const { error } = await supabase.from('profiles').update(p).eq('id', id); if (error) alert(error.message); load(); };
  const wipe = async (u) => {
    if (!window.confirm(`Apagar o histórico de ${u.email}?`)) return;
    const { data } = await supabase.from('oab_user').select('data').eq('user_id', u.id).maybeSingle();
    if (data) { const { error } = await supabase.from('oab_user').update({ data: { ...data.data, attempts: [] } }).eq('user_id', u.id); alert(error ? error.message : 'Histórico apagado'); }
  };
  return (<>
    <form className="card flex gap-2" onSubmit={(e) => { e.preventDefault(); const text = new FormData(e.target).get('text').trim(); if (text) setNotices((l) => [{ id: Date.now(), text }, ...l]); e.target.reset(); }}><input name="text" required className="inp" placeholder="Aviso para todos os alunos" /><button className="btn pri">Publicar</button></form>
    {notices.map((n) => <div key={n.id} className="card flex justify-between text-sm">{n.text}<button aria-label="Excluir aviso" onClick={() => setNotices((l) => l.filter((x) => x.id !== n.id))}><Trash2 size={14} /></button></div>)}
    <h3 className="font-bold">Usuários ({users.length})</h3>
    {users.map((u) => (
      <div key={u.id} className="card flex flex-wrap items-center gap-2 text-sm"><span className="flex-1">{u.email} <span className="mut">{u.role === 'admin' ? 'administrador' : 'aluno'}{u.blocked && ', bloqueado'}</span></span>
        {u.id !== me && <><button className="btn" onClick={() => change(u.id, { role: u.role === 'admin' ? 'user' : 'admin' })}>{u.role === 'admin' ? 'Remover admin' : 'Tornar admin'}</button><button className="btn" onClick={() => change(u.id, { blocked: !u.blocked })}>{u.blocked ? 'Desbloquear' : 'Bloquear'}</button></>}
        <button className="btn bad" onClick={() => wipe(u)}>Apagar histórico</button></div>
    ))}
  </>);
}
