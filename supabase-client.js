import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';

const SUPABASE_URL = 'https://hssynorpylrszmpogkpq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_OR-RemY78POwyxGms2BoGQ_FMM5KaMI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
