// app.js
import { db, onSnapshot, objetosQuery, addObjeto, updateObjeto, auth, authReady } from "./firebase-config.js";
import { normalizeText, normalizeList } from "./text-utils.js";
import { openEditor } from "./editor.js";
// Removed example-only imports (getDoc, setDoc)

// ---- Utilidades de texto (compartidas)
const normalize = normalizeText;

// ---- Carga tesauro reducido (array de grupos) y construye índice token -> set(tokens del grupo)
let SYN_INDEX = new Map();
function buildSynIndex(data) {
  const idx = new Map();
  // data puede ser: Array<Array<string>> o { token: string[] }
  if (Array.isArray(data)) {
    for (const group of data) {
      // Normaliza grupo a tokens de una sola palabra
      const tokenSet = new Set();
      for (const entry of group || []) {
        const norm = normalizeText(String(entry || ""));
        // Separar por comas, espacios y guiones; dividir términos compuestos en palabras
        const parts = norm.replace(/,/g, " ").split(/[\s-]+/).filter(Boolean);
        parts.forEach((p) => tokenSet.add(p));
      }
      const arr = Array.from(tokenSet);
      for (const t of arr) {
        const others = arr.filter((x) => x !== t);
        const set = idx.get(t) || new Set();
        others.forEach((o) => set.add(o));
        idx.set(t, set);
      }
    }
  } else if (data && typeof data === 'object') {
    for (const [k, list] of Object.entries(data)) {
      const key = normalizeText(k);
      const tokenSet = new Set([key]);
      for (const entry of list || []) {
        const norm = normalizeText(String(entry || ""));
        norm.replace(/,/g, " ").split(/[\s-]+/).filter(Boolean).forEach((p) => tokenSet.add(p));
      }
      const arr = Array.from(tokenSet);
      for (const t of arr) {
        const others = arr.filter((x) => x !== t);
        const set = idx.get(t) || new Set();
        others.forEach((o) => set.add(o));
        idx.set(t, set);
      }
    }
  }
  return idx;
}
(async () => {
  try {
    const res = await fetch("./data/synonyms-es.min.norm.reduc.json");
  const raw = await res.json();
  SYN_INDEX = buildSynIndex(raw);
  // Re-render por si ya había una búsqueda escrita
  try { renderResults(); } catch (e) {}
  } catch (e) {
    console.warn("No se pudo cargar el tesauro:", e);
  }
})();

// Expande una consulta multi-palabra: une todos los sinónimos de cada término en un set de tokens
function expandTokensFromQuery(query) {
  const baseTokens = (normalizeText(query).trim().split(/\s+/).filter(Boolean));
  const all = new Set();
  for (const t of baseTokens) {
    all.add(t);
  const syns = SYN_INDEX.get(t);
  if (syns && syns.size) syns.forEach((tok) => all.add(tok));
  }
  return { tokens: Array.from(all), baseTokens };
}

// ---- Estado local de objetos
const state = {
  objetos: [], // { id, nombre, aliases[], ubicacion, areaId, updatedAt }
};

// Suscripción live (funciona offline con cache; sincroniza al reconectar)
// Espera a estar autenticado (y miembro) antes de subscribirse
authReady.then(() => {
  onSnapshot(objetosQuery(), (snap) => {
    state.objetos = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderResults();
  });
});

// ---- UI: Búsqueda con sinónimos
const $q = document.getElementById("q");
const $form = document.getElementById("search-form");
const $results = document.getElementById("results");
const $hint = document.getElementById("synonyms-hint");
// Elementos para ocultar/mostrar al buscar
const $hero = document.querySelector('.hero');
const $zonaBadge = document.getElementById('zona-nombre');
const $btnBackTop = document.getElementById('btn-back');

$form.addEventListener("submit", (e) => {
  e.preventDefault();
  renderResults();
});

function renderResults() {
  const term = ($q?.value || "").trim();
  if (!term) {
    // Sin término de búsqueda, no mostramos lista en la página principal
    $results.innerHTML = "";
  // Siempre oculta la ventanita de palabras coincidentes
  if ($hint) { $hint.innerHTML = ""; $hint.style.display = 'none'; }
  // Mostrar la imagen/mapa de nuevo
  if ($hero) $hero.style.display = "";
  if ($zonaBadge) $zonaBadge.style.display = "";
  // Quitar modo "home" del botón superior
  if ($btnBackTop) { $btnBackTop.onclick = null; $btnBackTop.removeAttribute('data-home'); }
    return;
  }
  const { tokens: expanded } = expandTokensFromQuery(term);

  const needle = new Set(expanded);
  const rows = state.objetos.filter((o) => {
    // tokens del nombre
    const nombreNorm = o.nombreNorm || normalizeText(o.nombre || "");
    const nombreTokens = nombreNorm.split(/[\s-]+/).filter(Boolean);
    if (nombreTokens.some((tok) => needle.has(tok))) return true;
    // tokens de aliases
    const aliasesBase = (o.aliasesNorm && o.aliasesNorm.length ? o.aliasesNorm : (o.aliases || []).map((a) => normalizeText(a)));
    for (const a of aliasesBase) {
      const toks = String(a).split(/[\s-]+/).filter(Boolean);
      if (toks.some((tok) => needle.has(tok))) return true;
    }
    return false;
  });

  // Oculta siempre la ventanita de palabras coincidentes
  if ($hint) { $hint.innerHTML = ""; $hint.style.display = 'none'; }

  // Oculta la imagen/mapa mientras hay una búsqueda activa
  if ($hero) $hero.style.display = 'none';
  if ($zonaBadge) $zonaBadge.style.display = 'none';
  // Muestra botón para volver a inicio (#Casa) aunque no haya historial
  if ($btnBackTop && !$btnBackTop.getAttribute('data-home')) {
    $btnBackTop.hidden = false;
    $btnBackTop.setAttribute('data-home', '1');
    $btnBackTop.onclick = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation(); // evita handler de mapas.js
      // Ir a Casa
      location.hash = '#Casa';
      // Notificar a mapas.js para que pinte Casa
      try { window.dispatchEvent(new PopStateEvent('popstate')); } catch {}
  // Forzar recarga de áreas
  try { window.reloadMapAreas?.(); } catch {}
      // Limpiar búsqueda y restaurar imagen
      if ($q) $q.value = '';
      if ($hero) $hero.style.display = '';
      if ($zonaBadge) $zonaBadge.style.display = '';
      $results.innerHTML = '';
      if ($hint) { $hint.innerHTML = ''; $hint.style.display = 'none'; }
  // Quita el modo home para que el botón vuelva a su función normal
  $btnBackTop.removeAttribute('data-home');
  $btnBackTop.onclick = null;
    };
  }

// Reestablece UI cuando volvemos a #Casa por cualquier medio (hashchange/back)
function resetHomeUiIfCasa() {
  const isCasa = (location.hash || '#Casa') === '#Casa';
  if (!isCasa) return;
  if ($q) $q.value = '';
  if ($hero) $hero.style.display = '';
  if ($zonaBadge) $zonaBadge.style.display = '';
  if ($results) $results.innerHTML = '';
  if ($hint) { $hint.innerHTML = ''; $hint.style.display = 'none'; }
  if ($btnBackTop) { $btnBackTop.removeAttribute('data-home'); $btnBackTop.onclick = null; }
  try { window.reloadMapAreas?.(); } catch {}
}
window.addEventListener('hashchange', resetHomeUiIfCasa);
window.addEventListener('popstate', resetHomeUiIfCasa);

  // Orden alfabético consistente
  rows.sort((a, b) => {
    const an = (a.nombre || "").trim();
    const bn = (b.nombre || "").trim();
    if (!an && !bn) return 0;
    if (!an) return 1;
    if (!bn) return -1;
    return an.localeCompare(bn, "es", { sensitivity: "base" });
  });

  $results.innerHTML = "";
  for (const o of rows) {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${o.nombre || "(sin nombre)"}</strong>
      <button data-edit="${o.id}">Editar</button>
    `;
    $results.appendChild(li);
  }
}

// ---- Mapa de imagen: click en áreas → mostrar info y filtrar
const $map = document.getElementById("mapa");
const $areaInfo = document.getElementById("area-info");
if ($map) $map.addEventListener(
  "click",
  (e) => {
    const t = e.target;
    if (t.tagName.toLowerCase() === "area") {
      e.preventDefault();
      const areaId = t.dataset.areaId;
      const objs = state.objetos.filter((o) => (o.areaId || "") === areaId);
  $areaInfo.innerHTML = `
      <h3>Área: ${areaId}</h3>
      ${
        objs.length
          ? objs
              .map(
                (o) => `
            <div class="row">
              <strong>${o.nombre}</strong>
            </div>
          `
              )
              .join("")
          : "<em>No hay objetos asociados aún.</em>"
      }
    `;
      // También enfoca el buscador por el nombre del área
      $q.value = areaId;
      renderResults();
    }
  },
  true
);

// ---- Form de alta/edición
const $objForm = document.getElementById("obj-form");
const $objId = document.getElementById("obj-id");
const $objNombre = document.getElementById("obj-nombre");
const $objAliases = document.getElementById("obj-aliases");
const $objUbicacion = document.getElementById("obj-ubicacion");
const $objAreaId = document.getElementById("obj-areaId");
const $btnNuevo = document.getElementById("btn-nuevo");

if ($results) $results.addEventListener("click", (e) => {
  const id = e.target?.dataset?.edit;
  if (!id) return;
  const o = state.objetos.find((x) => x.id === id);
  if (!o) return;
  openEditor(o, { onSave: renderResults });
});

if ($btnNuevo) $btnNuevo.addEventListener("click", () => {
  $objId.value = "";
  $objNombre.value = "";
  $objAliases.value = "";
  $objUbicacion.value = "";
  $objAreaId.value = "";
});

if ($objForm) $objForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    nombre: $objNombre.value.trim(),
    aliases: $objAliases.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    ubicacion: $objUbicacion.value.trim(),
    areaId: $objAreaId.value.trim(),
  };

  try {
    if ($objId.value) {
      await updateObjeto($objId.value, payload);
    } else {
      await addObjeto(payload);
    }
    // No necesitamos conexión: Firestore hará cola y sincronizará luego
    if (typeof $btnNuevo?.click === 'function') $btnNuevo.click();
    renderResults();
    alert("Guardado (offline-capable). Se sincronizará si no hay conexión.");
  } catch (err) {
    console.error(err);
    alert("Error guardando el objeto.");
  }
});





