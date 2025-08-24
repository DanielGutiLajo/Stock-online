// app.js
import { onSnapshot, objetosQuery, deleteObjeto, authReady } from "./firebase-config.js";
import { normalizeText } from "./text-utils.js";
import { openEditor } from "./editor.js";
import { renderObjetosList } from "./lista.js";
import { nombreRutas } from "./mapas.js";

// ---- Carga tesauro reducido (array de grupos) y construye índice token -> set(tokens del grupo)
let SYN_INDEX = new Map();
// Construye un índice de sinónimos a partir de un array de grupos: Array<Array<string>>
function buildSynIndex(data) {
  const idx = new Map();
  if (!Array.isArray(data)) return idx;
  for (const group of data) {
    // Normaliza grupo a tokens de una sola palabra
    const tokenSet = new Set();
    for (const entry of group || []) {
      const norm = normalizeText(String(entry || ""));
      // Separar por comas, espacios y guiones; dividir términos compuestos en palabras
      const parts = norm
        .replace(/,/g, " ")
        .split(/[\s-]+/)
        .filter(Boolean);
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
  return idx;
}
(async () => {
  try {
    const res = await fetch("./data/synonyms-es.min.norm.reduc.json");
    const raw = await res.json();
    SYN_INDEX = buildSynIndex(raw);
    // Re-render por si ya había una búsqueda escrita
    try {
      renderResults();
    } catch (e) {}
  } catch (e) {
    console.warn("No se pudo cargar el tesauro:", e);
  }
})();

// Expande una consulta multi-palabra: une todos los sinónimos de cada término en un set de tokens
function expandTokensFromQuery(query) {
  const baseTokens = normalizeText(query).trim().split(/\s+/).filter(Boolean);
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
  objetos: [], // { id, nombre, areaId, updatedAt }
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
// Elementos para ocultar/mostrar al buscar
const $hero = document.querySelector(".hero");
const $zonaBadge = document.getElementById("zona-nombre");
const $btnBackTop = document.getElementById("btn-back");
const $panel = document.querySelector(".panel");

$form.addEventListener("submit", (e) => {
  e.preventDefault();
  renderResults();
});

function renderResults() {
  const term = ($q?.value || "").trim();
  if (!term) {
    // Sin término de búsqueda, no mostramos lista en la página principal
    $results.innerHTML = "";
    // Limpia el encabezado de búsqueda
    try {
      const elAI = document.getElementById("area-info");
      if (elAI) elAI.textContent = "";
    } catch {}
    
    // Mostrar la imagen/mapa de nuevo
    if ($hero) $hero.style.display = "";
    if ($zonaBadge) $zonaBadge.style.display = "";
    // Quitar modo "home" del botón superior
    if ($btnBackTop) {
      $btnBackTop.onclick = null;
      $btnBackTop.removeAttribute("data-home");
    }
    // Ocultar el panel inferior (barra blanca)
    if ($panel) $panel.style.display = "none";
    return;
  }
  const { tokens: expanded } = expandTokensFromQuery(term);
  // Muestra encabezado con el término de búsqueda
  try {
    const elAI = document.getElementById("area-info");
    if (elAI) elAI.textContent = `Busqueda: ${term}`;
  } catch {}

  const needle = new Set(expanded);
  const rows = state.objetos.filter((o) => {
    // tokens del nombre
    const nombreNorm = o.nombreNorm || normalizeText(o.nombre || "");
    const nombreTokens = nombreNorm.split(/[\s-]+/).filter(Boolean);
    return nombreTokens.some((tok) => needle.has(tok));
  });

  

  // Oculta la imagen/mapa mientras hay una búsqueda activa
  if ($hero) $hero.style.display = "none";
  if ($zonaBadge) $zonaBadge.style.display = "none";
  // Muestra botón para volver a inicio (#Casa) aunque no haya historial
  if ($btnBackTop && !$btnBackTop.getAttribute("data-home")) {
    $btnBackTop.hidden = false;
    $btnBackTop.setAttribute("data-home", "1");
    $btnBackTop.onclick = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation(); // evita handler de mapas.js
      // Ir a Casa
      location.hash = "#Casa";
      // Notificar a mapas.js para que pinte Casa
      try {
        window.dispatchEvent(new PopStateEvent("popstate"));
      } catch {}
      // Forzar recarga de áreas
      try {
        window.reloadMapAreas?.();
      } catch {}
      // Limpiar búsqueda y restaurar imagen
      if ($q) $q.value = "";
      if ($hero) $hero.style.display = "";
      if ($zonaBadge) $zonaBadge.style.display = "";
      $results.innerHTML = "";
      
      // Quita el modo home para que el botón vuelva a su función normal
      $btnBackTop.removeAttribute("data-home");
      $btnBackTop.onclick = null;
    };
  }

  // Orden alfabético consistente
  rows.sort((a, b) => {
    const an = (a.nombre || "").trim();
    const bn = (b.nombre || "").trim();
    if (!an && !bn) return 0;
    if (!an) return 1;
    if (!bn) return -1;
    return an.localeCompare(bn, "es", { sensitivity: "base" });
  });

  renderObjetosList($results, rows, {
    onEdit: async (id) => {
      const o = state.objetos.find((x) => x.id === id);
      if (!o) return;
      openEditor(o, { onSave: renderResults });
    },
    onDelete: async (id) => {
      const o = state.objetos.find((x) => x.id === id);
      if (!o) return;
      const ok = confirm(`¿Eliminar "${o.nombre || "(sin nombre)"}"? Esta acción no se puede deshacer.`);
      if (!ok) return;
      try {
        await deleteObjeto(id);
        renderResults();
      } catch (err) {
        console.error(err);
        alert("No se pudo eliminar el objeto.");
      }
    },
    getLocation: (o) => {
      const code = o?.areaId ? nombreRutas[o.areaId] || `Zona ${o.areaId}` : "";
      return code ? code.replace(/_/g, " ") : "";
    },
  });

  // Mostrar u ocultar el panel en función de si hay resultados
  if ($panel) $panel.style.display = rows.length > 0 ? "" : "none";
}

// Reestablece UI cuando volvemos a #Casa por cualquier medio (hashchange/back)
function resetHomeUiIfCasa() {
  const isCasa = (location.hash || "#Casa") === "#Casa";
  if (!isCasa) return;
  if ($q) $q.value = "";
  if ($hero) $hero.style.display = "";
  if ($zonaBadge) $zonaBadge.style.display = "";
  if ($results) $results.innerHTML = "";
  try {
    const elAI = document.getElementById("area-info");
    if (elAI) elAI.textContent = "";
  } catch {}
  
  if ($btnBackTop) {
    $btnBackTop.removeAttribute("data-home");
    $btnBackTop.onclick = null;
  }
  if ($panel) $panel.style.display = "none";
  try {
    window.reloadMapAreas?.();
  } catch {}
}
window.addEventListener("hashchange", resetHomeUiIfCasa);
window.addEventListener("popstate", resetHomeUiIfCasa);

// Estado inicial: ocultar panel si no hay búsqueda activa
if ($panel) $panel.style.display = "none";

// ---- Mapa de imagen: click en áreas → mostrar info y filtrar
const $map = document.getElementById("mapa");
const $areaInfo = document.getElementById("area-info");
if ($map)
  $map.addEventListener(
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
