import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL="https://xfstjyfmhdihxaeqgyqh.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_uIYLylQJCfr111e9075uEg_oSFbw1pN";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
