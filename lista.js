// lista.js
import { onSnapshot, authReady } from "./firebase-config.js";
import { objetosPorAreaId, addObjeto, updateObjeto } from "./firebase-config.js";
import { nombreRutas } from "./mapas.js";

// ---- Utilidades de texto (copiadas de app.js para independencia)
const normalize = (s) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñáéíóúü\s-]/gi, " ");

let THESAURUS = {};
(async () => {
  try {
    const res = await fetch("./data/synonyms-es.min.json");
    THESAURUS = await res.json();
  } catch {}
})();

function expandTerms(term) {
  const t = normalize(term).trim();
  const syns = new Set([t]);
  const direct = THESAURUS[t] || [];
  direct.forEach((x) => syns.add(normalize(x)));
  for (const [k, arr] of Object.entries(THESAURUS)) {
    if (normalize(k) === t || (arr || []).some((s) => normalize(s) === t)) {
      syns.add(normalize(k));
      (arr || []).forEach((s) => syns.add(normalize(s)));
    }
  }
  return Array.from(syns);
}

// ---- Parseo de id
function parseIdFromUrl() {
  const h = (location.hash || "").replace(/^#/, "");
  const id = parseInt(h, 10);

  const isFinal = location.pathname.includes("/lista");

  return { id, isFinal };
}

let { id: AREA_ID, isFinal } = parseIdFromUrl();
let AREA_CODE = nombreRutas[AREA_ID].replace(/_/g, " ");
// Texto para cabecera a partir del code si existe
function areaHeaderText(areaId) {
  return `Objetos en ${AREA_CODE}`;
}

// ---- Estado local
const state = { objetos: [] };

// ---- Elementos
const $titulo = document.getElementById("titulo");
const $zonaLabel = document.getElementById("zona-label");
const $q = document.getElementById("q");
const $form = document.getElementById("search-form");
const $results = document.getElementById("results");
const $hint = document.getElementById("synonyms-hint");

// Quick add
const $quickForm = document.getElementById("quick-form");
const $quickNombre = document.getElementById("quick-nombre");

// Se elimina el formulario de añadir/editar global: solo quick-add en la zona actual

// Secciones para mostrar/ocultar según sea zona final (numérica) o intermedia (solo código)
const $quickSection = $quickForm ? $quickForm.closest("section") : null;
const $resultsSection = $results ? $results.closest("section") : null;

// Fijar cabecera/labels de zona
function renderZoneHeader() {
  const titleText = isFinal ? `Lista de objetos ${AREA_CODE}` : `Selecciona una zona final`;
  // Título del documento (para pestaña/navegador y previsualizaciones)
  document.title = titleText;
  // H1
  $titulo.textContent = titleText;
  // Línea de zona
  $zonaLabel.textContent = titleText;
}
renderZoneHeader();

function updateVisibility() {
  if ($quickSection) $quickSection.style.display = isFinal ? "" : "none";
  if ($resultsSection) $resultsSection.style.display = isFinal ? "" : "none";
  if ($zonaLabel) $zonaLabel.style.display = isFinal ? "" : "none";
  if ($form) $form.style.display = isFinal ? "" : "none";
  if ($hint) $hint.style.display = isFinal ? "" : "none";
  if ($titulo) $titulo.style.display = isFinal ? "" : "none";

  // Diagnóstico: comprobar estilos computados para detectar overrides de CSS
  const g = (el) => (el ? getComputedStyle(el).display : "<null>");
  const displays = {
    titulo: g($titulo),
    form: g($form),
    zonaLabel: g($zonaLabel),
    quickSection: g($quickSection),
    resultsSection: g($resultsSection),
  };
  // Pista adicional si alguna sección sigue visible en intermedia
  if (!isFinal) {
    const visibles = Object.entries(displays)
      .filter(([, v]) => v !== "none")
      .map(([k]) => k);
    if (visibles.length) {
      console.warn("[lista] CSS override? Elementos visibles en zona intermedia:", visibles);
    }
  }
}
updateVisibility();

// Nombre legible de la zona actual (para mostrar en "Ubicación" si no hay una específica)
function zonaPretty() {
  return (AREA_CODE ? AREA_CODE.replace(/_/g, " ") : `Zona ${AREA_ID}`).trim();
}

// ---- Suscripción a Firestore por areaId (reactiva)
let unsubscribe = null;
let rowsById = [];

function pushRender() {
  state.objetos = [...rowsById];
  renderResults();
}

function subscribe(areaId) {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }

  rowsById = [];

  if (!isFinal) {
    // Zona intermedia: no suscribirse ni mostrar lista
    state.objetos = [];
    renderResults();
    return;
  }

  // Solo suscripción por ID numérico (zona final)
  unsubscribe = onSnapshot(objetosPorAreaId(String(areaId)), (snap) => {
    rowsById = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    pushRender();
  });
}
authReady.then(() => subscribe(AREA_ID));

// Reaccionar a cambios de hash: lista.html#<id>/<code>
window.addEventListener("hashchange", () => {
  const parsed = parseIdFromUrl();
  AREA_ID = parsed.id;
  AREA_CODE = parsed.code;
  renderZoneHeader();
  updateVisibility();
  authReady.then(() => subscribe(AREA_ID));
});

$form.addEventListener("submit", (e) => {
  e.preventDefault();
  renderResults();
});

function renderResults() {
  if (!isFinal) {
    // Asegura limpiar la lista cuando no es zona final
    $results.innerHTML = "";
    $hint.textContent = "";
    return;
  }
  const term = $q.value || "";
  const expanded = expandTerms(term);
  $hint.textContent = expanded.length > 1 ? `Incluyendo sinónimos: ${expanded.filter((t) => t !== normalize(term)).join(", ")}` : "";

  const needle = new Set(expanded);
  const rows = state.objetos.filter((o) => {
    const hayNombre = needle.has(normalize(o.nombre || ""));
    const hayAlias = (o.aliases || []).some((a) => needle.has(normalize(a)));
    return term ? hayNombre || hayAlias : true;
  });

  $results.innerHTML = "";
  const zonaDefault = zonaPretty();
  for (const o of rows) {
    const li = document.createElement("li");
    const nombre = o.nombre || "(sin nombre)";
    const ubicacionVisible = o.ubicacion && o.ubicacion.trim() ? o.ubicacion : zonaDefault;
    li.innerHTML = `
      <strong>${nombre}</strong>
      <div><small>Ubicación:</small> ${ubicacionVisible}</div>
      <button data-edit="${o.id}">Editar</button>
    `;
    $results.appendChild(li);
  }
}

// Se suprime la edición/alta global

// Añadir rápido a la zona actual (solo nombre)
if ($quickForm) {
  $quickForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre = ($quickNombre.value || "").trim();
    if (!nombre || !isFinal) return;
    try {
      await addObjeto({ nombre, aliases: [], ubicacion: "", areaId: String(AREA_ID) });
      $quickNombre.value = "";
      alert("Añadido a la zona actual.");
    } catch (err) {
      console.error(err);
      alert("Error añadiendo el objeto.");
    }
  });
}
