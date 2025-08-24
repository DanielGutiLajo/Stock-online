// lista.js: Renderer compartido + lógica de página de zona

import { onSnapshot, authReady } from "./firebase-config.js";
import { objetosPorAreaId, addObjeto, deleteObjeto } from "./firebase-config.js";
import { openEditor } from "./editor.js";
import { nombreRutas } from "./mapas.js";

/**
 * Renderiza una lista de objetos con acciones Editar/Eliminar.
 * rows: Array<{ id, nombre }>
 * onEdit(id): void | Promise
 * onDelete(id): void | Promise
 */
export function renderObjetosList($ul, rows, { onEdit, onDelete, getLocation } = {}) {
  if (!$ul) return;
  $ul.innerHTML = rows
    .map((o) => {
      const nombre = o?.nombre || "(sin nombre)";
      const loc = typeof getLocation === "function" ? getLocation(o) || "" : "";
      const ubic = loc ? `<span class="ubicacion">ubicación: ${loc}</span>` : "";
      return `
      <li>
        <strong>${nombre}${ubic ? " · " + ubic : ""}</strong>
        <div class="actions">
          <button data-del="${o.id}">Eliminar</button>
          <button data-edit="${o.id}">Editar</button>
        </div>
      </li>
    `;
    })
    .join("");

  $ul.onclick = async (e) => {
    const idEdit = e.target?.dataset?.edit;
    if (idEdit && typeof onEdit === "function") {
      await onEdit(idEdit);
      return;
    }
    const idDel = e.target?.dataset?.del;
    if (idDel && typeof onDelete === "function") {
      await onDelete(idDel);
    }
  };
}

// ----- Lógica de página lista.html (solo si existen sus elementos) -----
(function bootstrapListaPage() {
  const $titulo = document.getElementById("titulo");
  const $zonaLabel = document.getElementById("zona-label");
  const $results = document.getElementById("results");
  const $addForm = document.getElementById("add-form");
  const $addNombre = document.getElementById("add-nombre");
  if (!$titulo || !$results) return; // no es lista.html

  // Parseo directo del hash y bandera de si es zona final
  let AREA_ID = parseInt((location.hash || "").replace(/^#/, ""), 10);
  let isFinal = location.pathname.includes("/lista");
  let AREA_CODE = (nombreRutas[AREA_ID] || `Zona ${AREA_ID}`).replace(/_/g, " ");

  function renderZoneHeader() {
    if (isFinal) {
      const zoneTitle = AREA_CODE;
      $titulo.textContent = zoneTitle;
      if ($zonaLabel) $zonaLabel.textContent = "Lista de objetos";
    } else {
      const titleText = `Selecciona una zona final`;
      $titulo.textContent = titleText;
      if ($zonaLabel) $zonaLabel.textContent = "";
    }
  }
  function updateVisibility() {
  const $quickSection = $addForm ? $addForm.closest("section") : null;
    const $resultsSection = $results ? $results.closest("section") : null;
    if ($quickSection) $quickSection.style.display = isFinal ? "" : "none";
    if ($resultsSection) $resultsSection.style.display = isFinal ? "" : "none";
    if ($zonaLabel) $zonaLabel.style.display = isFinal ? "" : "none";
    if ($titulo) $titulo.style.display = isFinal ? "" : "none";
  }
  renderZoneHeader();
  updateVisibility();

  function zonaPretty() {
    return (AREA_CODE ? AREA_CODE.replace(/_/g, " ") : `Zona ${AREA_ID}`).trim();
  }

  const state = { objetos: [] };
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
      state.objetos = [];
      renderResults();
      return;
    }
    unsubscribe = onSnapshot(objetosPorAreaId(String(areaId)), (snap) => {
      rowsById = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      pushRender();
    });
  }
  authReady.then(() => subscribe(AREA_ID));

  window.addEventListener("hashchange", () => {
    AREA_ID = parseInt((location.hash || "").replace(/^#/, ""), 10);
    AREA_CODE = (nombreRutas[AREA_ID] || `Zona ${AREA_ID}`).replace(/_/g, " ");
    isFinal = location.pathname.includes("/lista");
    renderZoneHeader();
    updateVisibility();
    authReady.then(() => subscribe(AREA_ID));
  });

  function renderResults() {
    if (!isFinal) {
      $results.innerHTML = "";
      return;
    }
    const rows = [...state.objetos];
    rows.sort((a, b) => {
      const an = (a.nombre || "").trim();
      const bn = (b.nombre || "").trim();
      if (!an && !bn) return 0;
      if (!an) return 1;
      if (!bn) return -1;
      return an.localeCompare(bn, "es", { sensitivity: "base" });
    });
    const areaNombre = zonaPretty();
    renderObjetosList($results, rows, {
      onEdit: async (id) => {
        const obj = state.objetos.find((x) => x.id === id);
        if (!obj) return;
        openEditor(obj, { onSave: () => {} });
      },
      onDelete: async (id) => {
        const obj = state.objetos.find((x) => x.id === id);
        if (!obj) return;
        const ok = confirm(`¿Eliminar "${obj.nombre || "(sin nombre)"}"? Esta acción no se puede deshacer.`);
        if (!ok) return;
        try {
          await deleteObjeto(id);
        } catch (err) {
          console.error(err);
          alert("No se pudo eliminar el objeto.");
        }
      },
      getLocation: () => areaNombre,
    });
  }

  if ($addForm) {
    $addForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nombre = ($addNombre.value || "").trim();
      if (!nombre || !isFinal) return;
      try {
        await addObjeto({ nombre, areaId: String(AREA_ID) });
        $addNombre.value = "";
        alert("Añadido a la zona actual.");
      } catch (err) {
        console.error(err);
        alert("Error añadiendo el objeto.");
      }
    });
  }
})();
