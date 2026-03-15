// ===== MeowTranslator — app.js =====
// Utilise l'API Claude d'Anthropic pour traduire entre humain ↔ chat

const ANTHROPIC_API = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";

let currentMode = "human-to-cat"; // ou "cat-to-human"

// ── Prompts système ──────────────────────────────────────────────────────────

const SYSTEM_HUMAN_TO_CAT = `
Tu es un expert en communication féline. Ton rôle est de traduire ce qu'un humain veut dire en langage de chat authentique.

La traduction doit :
1. Utiliser des "miaou", "mrrrow", "prrrr", "miaaaaou", "mrr", "ptchh", "hssss", etc. de manière appropriée
2. Respecter la sémantique émotionnelle du message original
3. Ajouter des comportements corporels entre crochets (ex: [frotte la tête contre votre jambe], [lève la queue], [cligne des yeux lentement])
4. Varier l'intensité : un murmure devient un ronron doux, une demande urgente devient un miaulement insistant
5. Être réaliste et basé sur le comportement réel des chats

Réponds UNIQUEMENT avec :
- La traduction en langage félin sur la première ligne
- Une ligne vide
- Une explication en français de ce que tu as exprimé (max 2 phrases, commence par "💬 Explication :")
- Une ligne vide
- Un conseil de communication entre parenthèses (commence par "🐾 Conseil :")

Exemple :
Miaou mrrrow... [regarde intensément] miaaaaou !

💬 Explication : Tu as exprimé ton affection et demandé de l'attention avec insistance.

🐾 Conseil : Accompagnez ce message d'un clignement d'yeux lent pour renforcer la confiance.
`.trim();

const SYSTEM_CAT_TO_HUMAN = `
Tu es un expert en comportement félin et en communication entre chats et humains. Ton rôle est d'interpréter ce qu'un chat exprime (sons, comportements, postures) et de le traduire en français humain clair.

En entrée, tu peux recevoir :
- Des sons (miaou, ronron, hsss, mrrow...)
- Des descriptions de comportement ([cligne des yeux], [se roule sur le dos]...)
- Un mélange des deux

La traduction doit :
1. Donner le sens émotionnel principal
2. Préciser le contexte probable (faim, affection, alerte, jeu, etc.)
3. Proposer la meilleure réaction humaine

Réponds UNIQUEMENT avec :
- La traduction en français clair sur la première ligne (ce que dit le chat)
- Une ligne vide
- Une explication du contexte (max 2 phrases, commence par "💬 Contexte :")
- Une ligne vide
- La meilleure réaction suggérée entre parenthèses (commence par "🤝 Réaction suggérée :")

Exemple :
"Je suis content que tu sois là, mais ne me dérange pas tout de suite."

💬 Contexte : Le ronronnement indique une satisfaction générale, mais la position détournée montre qu'il a besoin d'espace.

🤝 Réaction suggérée : Restez à proximité sans toucher votre chat. Parlez-lui doucement à voix basse.
`.trim();

// ── Exemples ─────────────────────────────────────────────────────────────────

const EXAMPLES = {
  "human-to-cat": [
    { tag: "Affection", text: "Je t'aime mon beau chat" },
    { tag: "Repas", text: "C'est l'heure de manger !" },
    { tag: "Grondement", text: "Non ! Descends de la table !" },
    { tag: "Invitation", text: "Viens, on va jouer ensemble" },
    { tag: "Bonsoir", text: "Bonne nuit, dors bien" },
    { tag: "Question", text: "Tu veux des câlins ?" },
  ],
  "cat-to-human": [
    { tag: "Son", text: "Miaou miaou ! [regarde son bol vide]" },
    { tag: "Comportement", text: "[se roule sur le dos en exposant son ventre]" },
    { tag: "Alert", text: "Hssss ! Ptchh !" },
    { tag: "Affection", text: "Prrrrrr... [se blottit contre vous]" },
    { tag: "Nuit", text: "Mrrow mrrow ! [court partout à 3h du matin]" },
    { tag: "Regard", text: "[vous fixe intensément] Miaou ? [cligne des yeux lentement]" },
  ],
};

// ── Init ──────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  renderExamples();

  const savedKey = localStorage.getItem("anthropic_api_key");
  if (savedKey) {
    document.getElementById("api-key-input").value = savedKey;
  }

  document.getElementById("input-text").addEventListener("input", () => {
    const len = document.getElementById("input-text").value.length;
    document.getElementById("char-count").textContent = len;
  });
});

// ── Mode switch ───────────────────────────────────────────────────────────────

function setMode(mode) {
  currentMode = mode;

  document.getElementById("btn-human").classList.toggle("active", mode === "human-to-cat");
  document.getElementById("btn-cat").classList.toggle("active", mode === "cat-to-human");

  if (mode === "human-to-cat") {
    document.getElementById("input-label").textContent = "Ce que vous voulez dire";
    document.getElementById("output-label").textContent = "Traduction en langage félin";
    document.getElementById("input-text").placeholder = "Tapez ici ce que vous voulez dire à votre chat...";
  } else {
    document.getElementById("input-label").textContent = "Ce que dit votre chat";
    document.getElementById("output-label").textContent = "Ce que ça signifie";
    document.getElementById("input-text").placeholder = "Décrivez le son ou comportement de votre chat... Ex: miaou insistant, ronron, hssss, [se roule sur le dos]...";
  }

  // Reset output
  document.getElementById("output-area").innerHTML = '<span class="placeholder-text">La traduction apparaîtra ici…</span>';
  document.getElementById("copy-btn").style.display = "none";
  document.getElementById("tip-bar").style.display = "none";
  document.getElementById("input-text").value = "";
  document.getElementById("char-count").textContent = "0";

  renderExamples();
}

// ── Traduction ────────────────────────────────────────────────────────────────

async function translate() {
  const input = document.getElementById("input-text").value.trim();
  if (!input) {
    showError("Veuillez entrer un texte à traduire.");
    return;
  }

  const apiKey = localStorage.getItem("anthropic_api_key");
  if (!apiKey) {
    showError("⚙️ Clé API manquante. Ouvrez la section 'Configuration' en bas de page.");
    return;
  }

  const btn = document.getElementById("translate-btn");
  const outputArea = document.getElementById("output-area");

  btn.classList.add("loading");
  btn.querySelector(".btn-text").textContent = "...";
  outputArea.innerHTML = '<span class="loading-dots">Traduction en cours</span>';
  document.getElementById("copy-btn").style.display = "none";
  document.getElementById("tip-bar").style.display = "none";

  try {
    const systemPrompt = currentMode === "human-to-cat" ? SYSTEM_HUMAN_TO_CAT : SYSTEM_CAT_TO_HUMAN;

    const response = await fetch(ANTHROPIC_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 600,
        system: systemPrompt,
        messages: [{ role: "user", content: input }],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.error?.message || `Erreur API (${response.status})`);
    }

    const data = await response.json();
    const result = data.content?.[0]?.text || "Aucune réponse reçue.";

    renderResult(result);
  } catch (err) {
    showError("Erreur : " + err.message);
  } finally {
    btn.classList.remove("loading");
    btn.querySelector(".btn-text").textContent = "Traduire";
  }
}

// ── Render helpers ────────────────────────────────────────────────────────────

function renderResult(text) {
  const outputArea = document.getElementById("output-area");
  const tipBar = document.getElementById("tip-bar");

  // Sépare les sections
  const lines = text.split("\n");
  let html = "";
  let tipText = "";

  for (const line of lines) {
    if (line.startsWith("🐾 Conseil :") || line.startsWith("🤝 Réaction suggérée :")) {
      tipText = line;
    } else if (line.startsWith("💬 Explication :") || line.startsWith("💬 Contexte :")) {
      html += `<p style="font-size:0.82rem;color:var(--text-muted);margin-top:12px;">${escapeHtml(line)}</p>`;
    } else if (line.trim()) {
      html += `<p style="font-size:1rem;font-weight:500;">${escapeHtml(line)}</p>`;
    } else {
      html += `<br/>`;
    }
  }

  outputArea.innerHTML = html;

  if (tipText) {
    document.getElementById("tip-text").textContent = tipText;
    tipBar.style.display = "flex";
  }

  document.getElementById("copy-btn").style.display = "inline-block";
}

function showError(msg) {
  document.getElementById("output-area").innerHTML = `<span class="error-msg">${escapeHtml(msg)}</span>`;
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ── Copy ──────────────────────────────────────────────────────────────────────

function copyOutput() {
  const text = document.getElementById("output-area").innerText;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById("copy-btn");
    btn.textContent = "✓ Copié !";
    setTimeout(() => (btn.textContent = "📋 Copier"), 2000);
  });
}

// ── Examples ──────────────────────────────────────────────────────────────────

function renderExamples() {
  const grid = document.getElementById("examples-grid");
  const examples = EXAMPLES[currentMode];
  grid.innerHTML = examples
    .map(
      (ex) => `
    <div class="example-card" onclick="useExample(${JSON.stringify(ex.text)})">
      <span class="example-tag">${ex.tag}</span>
      <span class="example-text">${ex.text}</span>
    </div>
  `
    )
    .join("");
}

function useExample(text) {
  const ta = document.getElementById("input-text");
  ta.value = text;
  document.getElementById("char-count").textContent = text.length;
  autoResize(ta);
  ta.focus();
}

// ── Auto-resize textarea ──────────────────────────────────────────────────────

function autoResize(el) {
  el.style.height = "auto";
  el.style.height = el.scrollHeight + "px";
}

// ── API key ───────────────────────────────────────────────────────────────────

function saveKey() {
  const key = document.getElementById("api-key-input").value.trim();
  if (!key) return;
  localStorage.setItem("anthropic_api_key", key);
  const btn = document.querySelector(".api-body button");
  btn.textContent = "✓ Enregistré !";
  setTimeout(() => (btn.textContent = "Enregistrer"), 2000);
}
