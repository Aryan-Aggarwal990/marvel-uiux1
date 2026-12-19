// Add your pictures to the photos/ folder, then list them here.
// Photos added after logging in are saved in Supabase and shown too.
const photos = [
  { file: "photo1.jpg", caption: "Caption 1" },
  { file: "photo2.jpg", caption: "Caption 2" },
  { file: "photo3.jpg", caption: "Caption 3" },
];

const BUCKET = "luckychatora-photos";
const TABLE = "luckychatora_photos";
const sb =
  SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    : null;

const $ = (id) => document.getElementById(id);
const gallery = $("gallery");
let user = null;

function addFigure(src, caption, onDelete) {
  const figure = document.createElement("figure");
  const img = document.createElement("img");
  img.src = src;
  img.alt = caption;
  img.loading = "lazy";
  const cap = document.createElement("figcaption");
  cap.textContent = caption;
  figure.append(img, cap);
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

function say(text) {
  $("account-msg").textContent = text;
}

async function renderGallery() {
  gallery.replaceChildren();
  if (sb) {
    const { data, error } = await sb.from(TABLE).select("*").order("created_at", { ascending: false });
    if (error) say("Could not load saved photos: " + error.message);
    for (const row of data || []) {
      const url = sb.storage.from(BUCKET).getPublicUrl(row.path).data.publicUrl;
      const mine = user && user.id === row.user_id;
      addFigure(url, row.caption, mine ? () => deletePhoto(row) : null);
    }
  }
  photos.forEach(({ file, caption }) => addFigure("photos/" + file, caption));
}

async function deletePhoto(row) {
  if (!confirm("Delete this photo?")) return;
  const { error } = await sb.from(TABLE).delete().eq("id", row.id);
  if (error) return say("Delete failed: " + error.message);
  await sb.storage.from(BUCKET).remove([row.path]);
  renderGallery();
}

function showAuth() {
  $("login-form").hidden = !!user;
  $("signed-in").hidden = !user;
  $("user-email").textContent = user ? user.email : "";
  $("account-link").textContent = user ? "Account" : "Login";
}

if (sb) {
  $("account").hidden = false;
  $("account-link").hidden = false;

  const credentials = () => ({ email: $("email").value.trim(), password: $("password").value });

  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithPassword(credentials());
    say(error ? "Login failed: " + error.message : "");
  });

  $("signup-btn").addEventListener("click", async () => {
    if (!$("login-form").reportValidity()) return;
    // Send the confirmation link back to this site, not the project's default Site URL.
    const { data, error } = await sb.auth.signUp({
      ...credentials(),
      options: { emailRedirectTo: location.origin + location.pathname },
    });
    if (error) say("Sign up failed: " + error.message);
    else if (!data.session) say("Check your email to confirm your account, then log in.");
  });

  $("logout-btn").addEventListener("click", () => sb.auth.signOut());

  $("upload-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const file = $("photo-file").files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return say("Photo must be under 5 MB.");
    say("Uploading…");
    const path = `${user.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    const up = await sb.storage.from(BUCKET).upload(path, file);
    if (up.error) return say("Upload failed: " + up.error.message);
    const { error } = await sb.from(TABLE).insert({ path, caption: $("photo-caption").value.trim() });
    if (error) {
      await sb.storage.from(BUCKET).remove([path]); // don't leave an orphaned file
      return say("Saving failed: " + error.message);
    }
    e.target.reset();
    say("Photo saved.");
    renderGallery();
  });

  sb.auth.onAuthStateChange((_event, session) => {
    user = session ? session.user : null;
    showAuth();
    setTimeout(renderGallery); // Supabase calls inside this callback can deadlock
  });
} else {
  renderGallery();
}

document.getElementById("year").textContent = new Date().getFullYear();
