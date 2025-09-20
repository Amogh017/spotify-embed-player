let IFrameAPIRef = null;
let EmbedController = null;

// Quick-pick presets (edit as you like)
const QUICK_PICKS = [
  { label: "Today’s Top Hits", uri: "spotify:playlist:37i9dQZF1DXcBWIGoYBM5M" },
  { label: "RapCaviar",        uri: "spotify:playlist:37i9dQZF1DX0XUsuxWHRQd" },
  { label: "lofi beats",       uri: "spotify:playlist:1A5xM5wS6vYHqQf8V4p7bS" },
  { label: "Deep Focus",       uri: "spotify:playlist:37i9dQZF1DWZeKCadgRdKQ" },
  { label: "Peaceful Piano",   uri: "spotify:playlist:37i9dQZF1DX4sWSpwq3LiO" },
  { label: "Coding Mode",      uri: "spotify:playlist:4lhyg6i9zXQwM1rR7xJZat" }
];

const $ = (s)=>document.querySelector(s);
const $chips = $("#chips");
const $input = $("#spotifyUrl");
const $theme = $("#theme");
const $height = $("#height");
const $loadBtn = $("#loadBtn");
const $toggleBtn = $("#toggleBtn");
const $mount = $("#embed-iframe");

// Render quick pick chips
function renderChips(activeUri){
  $chips.innerHTML = QUICK_PICKS.map(p => `
    <button class="chip ${p.uri===activeUri ? "active":""}" data-uri="${p.uri}">${escapeHtml(p.label)}</button>
  `).join("");
  $chips.querySelectorAll(".chip").forEach(btn=>{
    btn.onclick = () => {
      markActive(btn);
      loadUri(btn.dataset.uri);
    };
  });
}
function markActive(btn){
  $chips.querySelectorAll(".chip").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active");
}

// Spotify iFrame API ready
window.onSpotifyIframeApiReady = (IFrameAPI) => {
  IFrameAPIRef = IFrameAPI;
  createController({ uri: QUICK_PICKS[0].uri });
  renderChips(QUICK_PICKS[0].uri);

  $loadBtn.addEventListener("click", () => {
    const val = $input.value.trim();
    const uri = toSpotifyUri(val);
    if (!uri) return flash("Paste a valid Spotify URL (open.spotify.com/...) or spotify:URI");
    loadUri(uri);
  });

  // No fake spinner here; just toggle play/pause
  $toggleBtn.addEventListener("click", () => {
    if (!EmbedController) return;
    EmbedController.togglePlay();
  });

  $theme.addEventListener("change", rebuild);
  $height.addEventListener("change", rebuild);
};

function createController({ uri }){
  $mount.innerHTML = "";
  IFrameAPIRef.createController(
    $mount,
    { uri, theme: $theme.value || "dark", width: "100%", height: String($height.value || "232") },
    (controller) => {
      EmbedController = controller;
      $toggleBtn.disabled = false;
    }
  );
}

function loadUri(uri){
  if (!EmbedController) return createController({ uri });
  EmbedController.loadUri(uri);
}

function rebuild(){
  createController({ uri: currentUriOrDefault() });
}

function currentUriOrDefault(){
  const uri = toSpotifyUri($input.value.trim());
  return uri || QUICK_PICKS[0].uri;
}

// Helpers
function toSpotifyUri(input){
  if (!input) return null;
  if (input.startsWith("spotify:")) return input;
  try{
    const u = new URL(input);
    if (!/open\.spotify\.com$/i.test(u.hostname)) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const type = parts[0];                 // track|playlist|album|artist|show|episode
    const id = parts[1].split("?")[0];
    return `spotify:${type}:${id}`;
  }catch{ return null; }
}
function flash(msg){
  const n = document.createElement("div");
  n.className = "toast"; n.textContent = msg;
  document.body.appendChild(n); setTimeout(()=>n.classList.add("show"),10);
  setTimeout(()=>{ n.classList.remove("show"); n.remove(); }, 2200);
}
function escapeHtml(s){
  return String(s??"").replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// Tiny toast styles
const style = document.createElement("style");
style.textContent = `
.toast{
  position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%) translateY(8px);
  background: rgba(15,17,23,.96); color: #e9eef5; border: 1px solid #262b37;
  padding: 10px 14px; border-radius: 12px; opacity: 0; transition: all .2s ease; z-index: 50;
}
.toast.show{ opacity:1; transform: translateX(-50%) translateY(0); }
`;
document.head.appendChild(style);
