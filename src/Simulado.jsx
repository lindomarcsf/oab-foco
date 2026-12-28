import React, { useState } from 'react';
import { Zap, Loader2 } from 'lucide-react';
import { supabase } from './supabaseClient';

const shuffle = (l) => [...l].sort(() => Math.random() - 0.5);

export function Simulado({ disciplines, onAnswer, onFinish }) {
  const [only, setOnly] = useState('');
  const [quiz, setQuiz] = useState(null); // { list, i, hits, chosen }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    setLoading(true); setError(''); setQuiz(null);
    const all = disciplines.filter((d) => !only || d.id === only).flatMap((d) => d.topics.map((t) => ({ discipline: d.name, topic: t.title })));
    const topics = Array.from({ length: all.length ? 10 : 0 }, (_, i) => (i % all.length === 0 ? shuffle(all) : null)).reduce((acc, s) => acc.concat(s || []), []).slice(0, 10);
    const { data, error: fail } = await supabase.functions.invoke('gerar-questoes', { body: { topics } });
    setLoading(false);
    if (fail || !data?.questions?.length) return setError('Não foi possível gerar o simulado. Tente novamente.');
    setQuiz({ list: data.questions, i: 0, hits: 0, chosen: null });
  };

  const q = quiz?.list[quiz.i];
  const pick = (o) => {
    if (quiz.chosen) return;
    setQuiz({ ...quiz, chosen: o, hits: quiz.hits + (o === q.correct) });
    onAnswer(q, o, quiz.i + 1);
  };
  const next = () => {
    if (quiz.i + 1 === quiz.list.length) onFinish();
    setQuiz({ ...quiz, i: quiz.i + 1, chosen: null });
  };

  return (<>
    <div className="card flex flex-wrap gap-2">
      <select aria-label="Disciplina" className="inp" style={{ flex: '1 1 12rem', width: 'auto' }} value={only} onChange={(e) => setOnly(e.target.value)}>
        <option value="">Todas as disciplinas</option>
        {disciplines.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <button className="btn pri" disabled={loading} onClick={generate}>{loading ? <Loader2 size={15} className="animate-spin" /> : <Zap size={15} />}{loading ? 'Gerando' : 'Novo simulado'}</button>
    </div>
    {error && <p className="card bad text-sm">{error}</p>}
    {q && <div className="card space-y-3">
      <p className="mut text-xs">Questão {quiz.i + 1} de {quiz.list.length}. {q.discipline}, {q.topic}</p>
      <p>{q.statement}</p>
      <div className="grid gap-2">
        {Object.entries(q.options).map(([o, text]) => (
          <button key={o} onClick={() => pick(o)} className="btn text-left" style={{ justifyContent: 'flex-start', borderWidth: 2, borderColor: quiz.chosen && o === q.correct ? 'var(--ok)' : quiz.chosen === o ? 'var(--bad)' : undefined }}><b>{o}</b>{text}</button>
        ))}
      </div>
      {quiz.chosen && <>
        <p className={`text-sm ${quiz.chosen === q.correct ? 'ok' : 'bad'}`}><b>{quiz.chosen === q.correct ? 'Correta!' : `Gabarito: ${q.correct}.`}</b> {q.comment}</p>
        <button className="btn pri" onClick={next}>{quiz.i + 1 === quiz.list.length ? 'Ver resultado' : 'Próxima questão'}</button>
      </>}
    </div>}
    {quiz && !q && <p className="card font-bold">Você acertou {quiz.hits} de {quiz.list.length}.</p>}
    <p className="mut text-xs">Questões geradas por IA podem conter erros. Confira o fundamento na lei.</p>
  </>);
}
