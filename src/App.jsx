import { supabase } from './supabaseClient'
// ID único do seu perfil de estudos (todos os dispositivos com esse link usam o mesmo progresso)
const STATE_ID = 'meu-estudo-oab';

// Carregar do Supabase quando o app abrir
useEffect(() => {
  async function carregarDaNuvem() {
    const { data, error } = await supabase
      .from('oab_state')
      .select('data')
      .eq('id', STATE_ID)
      .single();

    if (data && data.data) {
      if (data.data.disciplines) setDisciplines(data.data.disciplines);
      if (data.data.exams) setExams(data.data.exams);
      if (data.data.attempts) setAttempts(data.data.attempts);
    }
  }
  carregarDaNuvem();
}, []);

// Salvar automaticamente no Supabase sempre que mudar disciplinas, provas ou histórico
useEffect(() => {
  async function salvarNaNuvem() {
    await supabase
      .from('oab_state')
      .upsert({
        id: STATE_ID,
        data: { disciplines, exams, attempts },
        updated_at: new Date().toISOString()
      });
  }
  const timer = setTimeout(salvarNaNuvem, 800); // espera 0.8s após o último clique para salvar
  return () => clearTimeout(timer);
}, [disciplines, exams, attempts]);
