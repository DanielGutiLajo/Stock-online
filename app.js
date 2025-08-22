// app.js
import { db, onSnapshot, objetosQuery, addObjeto, updateObjeto, auth, authReady, doc, serverTimestamp } from "./firebase-config.js";
import { getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// ---- Utilidades de texto
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // sin acentos
    .replace(/[^a-z0-9ñáéíóúü\s-]/gi, " "); // limpia símbolos

// ---- Carga tesauro (mapa palabra -> [sinónimos])
let THESAURUS = {};
(async () => {
  try {
    const res = await fetch("./data/synonyms-es.min.json");
    THESAURUS = await res.json(); // { "sofa": ["divan", ...], ... }
  } catch (e) {
    console.warn("No se pudo cargar el tesauro:", e);
  }
})();

// Devuelve conjunto de términos equivalentes (palabra + sinónimos)
function expandTerms(term) {
  const t = normalize(term).trim();
  const syns = new Set([t]);
  const direct = THESAURUS[t] || [];
  direct.forEach((x) => syns.add(normalize(x)));

  // Búsqueda inversa simple: si aparece como sinónimo en otras entradas
  for (const [k, arr] of Object.entries(THESAURUS)) {
    if (normalize(k) === t || (arr || []).some((s) => normalize(s) === t)) {
      syns.add(normalize(k));
      (arr || []).forEach((s) => syns.add(normalize(s)));
    }
  }
  return Array.from(syns);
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

$form.addEventListener("submit", (e) => {
  e.preventDefault();
  renderResults();
});

function renderResults() {
  const term = ($q?.value || "").trim();
  if (!term) {
    // Sin término de búsqueda, no mostramos lista en la página principal
    $results.innerHTML = "";
    $hint.textContent = "";
    return;
  }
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
      <div><small>Sinónimos:</small> ${(o.aliases || []).join(", ") || "-"}</div>
      <button data-edit="${o.id}">Editar</button>
    `;
    $results.appendChild(li);
  }
}

// ---- Mapa de imagen: click en áreas → mostrar info y filtrar
const $map = document.getElementById("mapa");
const $areaInfo = document.getElementById("area-info");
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
              <div><small>Ubicación:</small> ${o.ubicacion || "-"}</div>
              <div><small>Sinónimos:</small> ${(o.aliases || []).join(", ") || "-"}</div>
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

$results.addEventListener("click", (e) => {
  const id = e.target?.dataset?.edit;
  if (!id) return;
  const o = state.objetos.find((x) => x.id === id);
  if (!o) return;
  $objId.value = o.id;
  $objNombre.value = o.nombre || "";
  $objAliases.value = (o.aliases || []).join(", ");
  $objUbicacion.value = o.ubicacion || "";
  $objAreaId.value = o.areaId || "";
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
});

$btnNuevo.addEventListener("click", () => {
  $objId.value = "";
  $objNombre.value = "";
  $objAliases.value = "";
  $objUbicacion.value = "";
  $objAreaId.value = "";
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
    // No necesitamos conexión: Firestore hará cola y sincronizará luego
    $btnNuevo.click(); // limpiar
    renderResults();
    alert("Guardado (offline-capable). Se sincronizará si no hay conexión.");
  } catch (err) {
    console.error(err);
    alert("Error guardando el objeto.");
  }
});

// ================== Ejemplos integrados (auth + Firestore) ==================
// main.js fusionado: autenticación anónima + lecturas/escrituras de ejemplo
(async () => {
  // Espera a que haya usuario anónimo listo
  const user = await authReady;
  console.log("UID anónimo:", user.uid);

  // ==== Ejemplo 1: Documento de configuración ====
  const cfgRef = doc(db, "config", "global");

  // Suscripción en vivo
  onSnapshot(cfgRef, (snap) => {
    console.log("config/global:", snap.exists() ? snap.data() : "(no existe)");
  });

  // Escritura (puede fallar con PERMISSION_DENIED según reglas)
  try {
    await setDoc(cfgRef, { updatedAt: serverTimestamp() }, { merge: true });
  } catch (e) {
    console.error("No pude escribir config/global:", e);
  }

  // Lectura puntual
  try {
    const snap = await getDoc(cfgRef);
    if (snap.exists()) console.log("Lectura puntual:", snap.data());
  } catch (e) {
    console.error("No pude leer config/global:", e);
  }

  // ==== Ejemplo 2: Colección 'objetos' ====
  // Alta de ejemplo (adaptado al esquema: 'nombre' en lugar de 'name')
  try {
    const nuevo = await addObjeto({ nombre: "Brújula", areaId: "A1" });
    console.log("Objeto creado:", nuevo.id);
  } catch (e) {
    console.error("No pude crear objeto:", e);
  }

  // Suscripción a la lista (ordenada por updatedAt desc)
  const q = objetosQuery();
  onSnapshot(q, (qs) => {
    const lista = qs.docs.map((d) => ({ id: d.id, ...d.data() }));
    console.table(lista);
  });

  // Update de ejemplo (deja comentado hasta tener un ID válido)
  // try { await updateObjeto("ID_EXISTENTE", { nombre: "Brújula PRO" }); } catch (e) { console.error(e); }
})();
