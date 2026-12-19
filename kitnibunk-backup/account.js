// Optional login. The publishable key is meant to be public; Row Level Security lets each user read and write only their own row.
const SUPABASE_URL = "https://cwlntjuwifnhtckqqgkx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_pWB8_UuoGCQVQOmT9PGpaQ_JhuH-akh";
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;
const authError = (e) =>
  /rate limit/i.test(e.message) ? "Abhi bahut saare signup emails gaye hain. Thodi der (karib 1 ghanta) baad try karo."
  : /not confirmed/i.test(e.message) ? "Pehle email confirm karo: inbox mein link dabao."
  : /invalid login/i.test(e.message) ? "Email ya password galat hai."
  : /already registered/i.test(e.message) ? "Is email se account pehle se hai. Login karo."
  : /different from the old/i.test(e.message) ? "Naya password purane se alag hona chahiye."
  : e.message;
