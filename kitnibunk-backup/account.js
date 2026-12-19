// Optional login. The publishable key is meant to be public; Row Level Security lets each user read and write only their own row.
const SUPABASE_URL = "https://cwlntjuwifnhtckqqgkx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_pWB8_UuoGCQVQOmT9PGpaQ_JhuH-akh";
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;
const authError = (e) =>
  /rate limit/i.test(e.message) ? "Abhi bahut saare emails ja chuke hain (free limit ~2 per ghanta). Karib 1 ghanta baad try karo."
  : /after (\d+) seconds?/i.test(e.message) ? `Thoda ruko: ${e.message.match(/after (\d+) seconds?/i)[1]} second baad dobara try karo.`
  : /error sending/i.test(e.message) ? "Email bhejne mein dikkat aayi (Supabase email service). Thodi der baad try karo."
  : /expired|invalid.*(link|token|otp)/i.test(e.message) ? "Yeh link expire ho gaya ya pehle use ho chuka hai. Naya reset link mangao."
  : /not confirmed/i.test(e.message) ? "Pehle email confirm karo: inbox mein link dabao."
  : /invalid login/i.test(e.message) ? "Email ya password galat hai."
  : /already registered/i.test(e.message) ? "Is email se account pehle se hai. Login karo."
  : /different from the old/i.test(e.message) ? "Naya password purane se alag hona chahiye."
  : e.message;
