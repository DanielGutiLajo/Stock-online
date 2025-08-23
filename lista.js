// lista.js
import { onSnapshot, authReady } from "./firebase-config.js";
import { objetosPorAreaId, addObjeto, deleteObjeto } from "./firebase-config.js";
import { openEditor } from "./editor.js";
import { nombreRutas } from "./mapas.js";
import { normalizeText } from "./text-utils.js";

// Sin buscador en lista: no se usa thesaurus ni normalización aquí

// ---- Parseo de id
function parseIdFromUrl() {
  const h = (location.hash || "").replace(/^#/, "");
  const id = parseInt(h, 10);

  const isFinal = location.pathname.includes("/lista");

  return { id, isFinal };
}

let { id: AREA_ID, isFinal } = parseIdFromUrl();
let AREA_CODE = (nombreRutas[AREA_ID] || `Zona ${AREA_ID}`).replace(/_/g, " ");
// Texto para cabecera a partir del code si existe
function areaHeaderText(areaId) {
  return `Objetos en ${AREA_CODE}`;
}

// ---- Estado local
const state = { objetos: [] };

// ---- Elementos
const $titulo = document.getElementById("titulo");
const $zonaLabel = document.getElementById("zona-label");
const $results = document.getElementById("results");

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
  if ($titulo) $titulo.style.display = isFinal ? "" : "none";

  // Diagnóstico: comprobar estilos computados para detectar overrides de CSS
  const g = (el) => (el ? getComputedStyle(el).display : "<null>");
  const displays = {
    titulo: g($titulo),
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
  AREA_CODE = (nombreRutas[AREA_ID] || `Zona ${AREA_ID}`).replace(/_/g, " ");
  renderZoneHeader();
  updateVisibility();
  authReady.then(() => subscribe(AREA_ID));
});

function renderResults() {
  if (!isFinal) {
    // Asegura limpiar la lista cuando no es zona final
    $results.innerHTML = "";
    return;
  }
  // Sin buscador: mostrar todos los objetos de la zona
  const rows = [...state.objetos];

  // Orden alfabético por nombre (insensible a mayúsculas/acentos). Sin nombre al final.
  const cmp = (a, b) => {
    const an = (a.nombre || "").trim();
    const bn = (b.nombre || "").trim();
    if (!an && !bn) return 0;
    if (!an) return 1;
    if (!bn) return -1;
    return an.localeCompare(bn, "es", { sensitivity: "base" });
  };
  rows.sort(cmp);

  $results.innerHTML = "";
  const zonaDefault = zonaPretty();
  for (const o of rows) {
    const li = document.createElement("li");
    const nombre = o.nombre || "(sin nombre)";
    li.innerHTML = `
      <strong>${nombre}</strong>
      <button data-edit="${o.id}">Editar</button>
      <button data-del="${o.id}">Eliminar</button>
    `;
    $results.appendChild(li);
  }

  // Delegación para botón Editar
  $results.onclick = async (e) => {
    const idEdit = e.target?.dataset?.edit;
    if (idEdit) {
      const obj = state.objetos.find((x) => x.id === idEdit);
      if (!obj) return;
      openEditor(obj, { onSave: () => {/* Al guardar, onSnapshot actualizará la lista */} });
      return;
    }
    const idDel = e.target?.dataset?.del;
    if (idDel) {
      const obj = state.objetos.find((x) => x.id === idDel);
      if (!obj) return;
      const ok = confirm(`¿Eliminar "${obj.nombre || "(sin nombre)"}"? Esta acción no se puede deshacer.`);
      if (!ok) return;
      try {
        await deleteObjeto(idDel);
      } catch (err) {
        console.error(err);
        alert("No se pudo eliminar el objeto.");
      }
    }
  };
}

// Se suprime la edición/alta global

// Añadir a la zona actual (solo nombre)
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
