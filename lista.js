// lista.js
import { onSnapshot } from "./firebase-config.js";
import { objetosPorAreaId, addObjeto, updateObjeto } from "./firebase-config.js";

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
  // 1) Intentar con query string
  const p = new URLSearchParams(location.search);
  let id = parseInt(p.get("id"), 10);
  let code = p.get("code") || "";
  if (!Number.isFinite(id)) {
    // 2) Fallback a hash en formato #<id>/<code>
    const h = (location.hash || "").replace(/^#/, "");
    const [hid, hcode] = h.split("/");
    const hidNum = parseInt(hid, 10);
    if (Number.isFinite(hidNum)) {
      id = hidNum;
      code = decodeURIComponent(hcode || "");
    }
  }
  return { id: Number.isFinite(id) ? id : 0, code };
}

let { id: AREA_ID, code: AREA_CODE } = parseIdFromUrl();

// Texto para cabecera a partir del code si existe
function areaHeaderText(areaId, areaCode) {
  if (areaCode) return `Objetos en la ${areaCode}`;
  return `Objetos en la zona ${areaId}`;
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

const $objForm = document.getElementById("obj-form");
const $objId = document.getElementById("obj-id");
const $objNombre = document.getElementById("obj-nombre");
const $objAliases = document.getElementById("obj-aliases");
const $objUbicacion = document.getElementById("obj-ubicacion");
const $objAreaId = document.getElementById("obj-areaId");
const $btnNuevo = document.getElementById("btn-nuevo");

// Fijar cabecera/labels de zona
function renderZoneHeader() {
  $objAreaId.value = String(AREA_ID);
  const pretty = AREA_CODE ? AREA_CODE.replace(/_/g, " ") : "";
  const titleText = AREA_CODE
    ? `Lista de objetos ${pretty}`
    : `Lista de objetos zona ${AREA_ID}`;
  // Título del documento (para pestaña/navegador y previsualizaciones)
  document.title = titleText;
  // H1
  $titulo.textContent = titleText;
  // Línea de zona
  $zonaLabel.textContent = titleText;
}
renderZoneHeader();

// ---- Suscripción a Firestore por areaId (reactiva)
let unsubscribe = null;
function subscribe(areaId) {
  if (unsubscribe) unsubscribe();
  unsubscribe = onSnapshot(objetosPorAreaId(String(areaId)), (snap) => {
    state.objetos = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderResults();
  });
}
subscribe(AREA_ID);

// Reaccionar a cambios de hash: lista.html#<id>/<code>
window.addEventListener("hashchange", () => {
  const parsed = parseIdFromUrl();
  AREA_ID = parsed.id;
  AREA_CODE = parsed.code;
  renderZoneHeader();
  subscribe(AREA_ID);
});

$form.addEventListener("submit", (e) => {
  e.preventDefault();
  renderResults();
});

function renderResults() {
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
  for (const o of rows) {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${o.nombre || "(sin nombre)"}</strong>
      <div><small>Ubicación:</small> ${o.ubicacion || "-"}</div>
      <div><small>Área:</small> ${o.areaId || "-"}</div>
      <button data-edit="${o.id}">Editar</button>
    `;
    $results.appendChild(li);
  }
}

$results.addEventListener("click", (e) => {
  const id = e.target?.dataset?.edit;
  if (!id) return;
  const o = state.objetos.find((x) => x.id === id);
  if (!o) return;
  $objId.value = o.id;
  $objNombre.value = o.nombre || "";
  $objAliases.value = (o.aliases || []).join(", ");
  $objUbicacion.value = o.ubicacion || "";
  $objAreaId.value = o.areaId || String(AREA_ID);
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
});

$btnNuevo.addEventListener("click", () => {
  $objId.value = "";
  $objNombre.value = "";
  $objAliases.value = "";
  $objUbicacion.value = "";
  $objAreaId.value = String(AREA_ID);
});

$objForm.addEventListener("submit", async (e) => {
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
    $btnNuevo.click();
    renderResults();
    alert("Guardado. Se sincronizará si no hay conexión.");
  } catch (err) {
    console.error(err);
    alert("Error guardando el objeto.");
  }
});
