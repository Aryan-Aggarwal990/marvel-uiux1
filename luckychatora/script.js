// Optional: pictures you put in the photos/ folder yourself, e.g. { file: "beach.jpg", caption: "Goa trip" }.
// Photos uploaded after logging in are saved in Supabase and shown automatically.
const photos = [];

const BUCKET = "luckychatora-photos";
const TABLE = "luckychatora_photos";
const sb =
  SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    : null;

const $ = (id) => document.getElementById(id);
const gallery = $("gallery");
const loginDialog = $("login-dialog");
const viewer = $("viewer");
let user = null;

function say(el, text, isError = false) {
  el.textContent = text;
  el.classList.toggle("error", isError);
}

function friendly(error) {
  if (/rate limit/i.test(error.message)) return "Too many sign-up emails were sent recently. Please try again in about an hour.";
  if (/not confirmed/i.test(error.message)) return "Please confirm your email first — check your inbox for the link.";
  return error.message;
}

// Profile photo: show an initial instead of a broken image until photos/profile.jpg exists.
const avatar = $("avatar");
function avatarFallback() {
  const div = document.createElement("div");
  div.className = "avatar avatar-fallback";
  div.textContent = "L";
  div.setAttribute("aria-hidden", "true");
  avatar.replaceWith(div);
}
if (avatar.complete && !avatar.naturalWidth) avatarFallback();
else avatar.addEventListener("error", avatarFallback);

// Close any dialog via its [data-close] buttons or by clicking the dark backdrop.
for (const dialog of [loginDialog, viewer]) {
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
  });
}

function openViewer(src, caption) {
  $("viewer-img").src = src;
  $("viewer-img").alt = caption || "Photo";
  $("viewer-cap").textContent = caption;
  viewer.showModal();
}

function addFigure(src, caption, onDelete, onBroken) {
  const figure = document.createElement("figure");
  const open = document.createElement("button");
  open.type = "button";
  open.className = "open";
  open.setAttribute("aria-label", "View photo" + (caption ? ": " + caption : ""));
  const img = document.createElement("img");
  img.src = src;
  img.alt = caption;
  img.loading = "lazy";
  if (onBroken) img.addEventListener("error", () => onBroken(figure));
  open.append(img);
  open.addEventListener("click", () => openViewer(src, caption));
  const cap = document.createElement("figcaption");
  cap.textContent = caption;
  figure.append(open, cap);
  if (onDelete) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "delete";
    btn.textContent = "Delete";
    btn.addEventListener("click", onDelete);
    figure.append(btn);
  }
  gallery.append(figure);
}

function updateEmpty() {
  const none = gallery.children.length === 0;
  $("empty").hidden = !none;
  $("empty").textContent = user ? "No photos yet — add your first one above." : "No photos yet.";
}

async function renderGallery() {
  const rows = [];
  if (sb) {
    const { data, error } = await sb.from(TABLE).select("*").order("created_at", { ascending: false });
    if (error) say($("upload-msg"), "Could not load saved photos: " + error.message, true);
    rows.push(...(data || []));
  }
  gallery.replaceChildren();
  for (const row of rows) {
    const url = sb.storage.from(BUCKET).getPublicUrl(row.path).data.publicUrl;
    const mine = user && user.id === row.user_id;
    addFigure(url, row.caption, mine ? () => deletePhoto(row) : null);
  }
  // A listed file that isn't in photos/ is dropped instead of showing a broken image.
  photos.forEach(({ file, caption }) =>
    addFigure("photos/" + file, caption, null, (fig) => {
      fig.remove();
      updateEmpty();
    }),
  );
  updateEmpty();
}

async function deletePhoto(row) {
  if (!confirm("Delete this photo?")) return;
  const { error } = await sb.from(TABLE).delete().eq("id", row.id);
  if (error) return say($("upload-msg"), "Delete failed: " + error.message, true);
  await sb.storage.from(BUCKET).remove([row.path]);
  renderGallery();
}

function showAuth() {
  $("auth-btn").textContent = user ? "Log out" : "Login";
  $("uploader").hidden = !user;
  $("user-email").textContent = user ? user.email : "";
}

if (sb) {
  $("auth-btn").hidden = false;
  $("auth-btn").addEventListener("click", () => {
    if (user) sb.auth.signOut();
    else {
      say($("login-msg"), "");
      loginDialog.showModal();
    }
  });

  const credentials = () => ({ email: $("email").value.trim(), password: $("password").value });

  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    say($("login-msg"), "Logging in…");
    const { error } = await sb.auth.signInWithPassword(credentials());
    if (error) return say($("login-msg"), friendly(error), true);
    loginDialog.close();
    e.target.reset();
  });

  $("signup-btn").addEventListener("click", async () => {
    if (!$("login-form").reportValidity()) return;
    say($("login-msg"), "Creating your account…");
    // Send the confirmation link back to this site, not the project's default Site URL.
    const { data, error } = await sb.auth.signUp({
      ...credentials(),
      options: { emailRedirectTo: location.origin + location.pathname },
    });
    if (error) return say($("login-msg"), friendly(error), true);
    if (data.session) loginDialog.close();
    else say($("login-msg"), "Almost done — check your email and click the link to confirm, then log in.");
  });

  $("upload-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("upload-msg");
    const file = $("photo-file").files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return say(msg, "Photo must be under 5 MB.", true);
    $("upload-btn").disabled = true;
    say(msg, "Uploading…");
    try {
      const path = `${user.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
      const up = await sb.storage.from(BUCKET).upload(path, file);
      if (up.error) return say(msg, "Upload failed: " + up.error.message, true);
      const { error } = await sb.from(TABLE).insert({ path, caption: $("photo-caption").value.trim() });
      if (error) {
        await sb.storage.from(BUCKET).remove([path]); // don't leave an orphaned file
        return say(msg, "Saving failed: " + error.message, true);
      }
      e.target.reset();
      say(msg, "Photo saved.");
      renderGallery();
    } finally {
      $("upload-btn").disabled = false;
    }
  });

  sb.auth.onAuthStateChange((_event, session) => {
    user = session ? session.user : null;
    showAuth();
    setTimeout(renderGallery); // Supabase calls inside this callback can deadlock
  });
} else {
  renderGallery();
}

$("year").textContent = new Date().getFullYear();
