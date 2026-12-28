import { createClient } from '@supabase/supabase-js';

// URL e chave publishable são públicas. A proteção dos dados vem das regras RLS (supabase.sql).
export const supabase = createClient(
  'https://awhslvgibhkkprbyxqwy.supabase.co',
  'sb_publishable_bTO6DVyk74SRJyy-b7GrVg_6VD4dtgM'
);
