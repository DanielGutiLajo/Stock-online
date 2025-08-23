// editor.js: simple shared modal editor for objetos
import { updateObjeto, addObjeto } from "./firebase-config.js";

function ensureModal() {
  let modal = document.getElementById("edit-modal");
  if (modal) return modal;
  modal = document.createElement("div");
  modal.id = "edit-modal";
  modal.innerHTML = `
    <div class="modal-backdrop" data-close></div>
    <div class="modal">
      <header class="modal-header">
        <h3 id="edit-title">Editar objeto</h3>
      </header>
      <form id="edit-form" class="modal-body">
        <input type="hidden" id="edit-id" />
        <label>Nombre
          <input id="edit-nombre" required />
        </label>
        <label>Área
          <input id="edit-areaId" placeholder="id o código de área" />
        </label>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" data-close>Volver</button>
          <button type="submit">Guardar</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  // Close handlers
  modal.addEventListener("click", (e) => {
    if (e.target.matches('[data-close]')) hideModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideModal();
  });
  return modal;
}

function hideModal() {
  const m = document.getElementById("edit-modal");
  if (m) m.classList.remove("open");
}

export function openEditor(obj = {}, opts = {}) {
  const modal = ensureModal();
  // Reset listeners by cloning the form before wiring inputs
  const $formOld = modal.querySelector('#edit-form');
  const $form = $formOld.cloneNode(true);
  $formOld.replaceWith($form);

  // Re-query inputs from the new form
  const $id = $form.querySelector('#edit-id');
  const $nombre = $form.querySelector('#edit-nombre');
  const $area = $form.querySelector('#edit-areaId');

  // Populate
  $id.value = obj.id || "";
  $nombre.value = obj.nombre || "";
  $area.value = obj.areaId || "";

  // Submit handler
  const onSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      nombre: $nombre.value.trim(),
      areaId: $area.value.trim(),
    };
    try {
      if ($id.value) await updateObjeto($id.value, payload);
      else await addObjeto(payload);
      hideModal();
      if (typeof opts.onSave === 'function') opts.onSave(payload);
    } catch (err) {
      console.error('Error guardando', err);
      alert('No se pudo guardar el objeto.');
    }
  };

  $form.addEventListener('submit', onSubmit);

  // Open
  modal.classList.add("open");
}

// Minimal styles injected if not in CSS
(() => {
  const id = 'modal-styles-injected';
  if (document.getElementById(id)) return;
  const s = document.createElement('style');
  s.id = id;
  s.textContent = `
  #edit-modal { position: fixed; inset: 0; display: none; z-index: 9999; }
  #edit-modal.open { display: block; }
  #edit-modal .modal-backdrop { position: absolute; inset:0; background: rgba(0,0,0,0.4); z-index: -1; }
  #edit-modal .modal { position: absolute; left:50%; top: 10%; transform: translateX(-50%); width: min(560px, 92%);
    background: #fff; border-radius: 12px; box-shadow: 0 20px 60px rgba(0,0,0,0.25); overflow: hidden; }
  #edit-modal .modal-header { display:flex; align-items:center; justify-content:space-between; padding: 0.9rem 1rem; border-bottom: 1px solid #e5e7eb; }
  #edit-modal .modal-close { border: 1px solid #d1d5db; background: #fff; border-radius: 8px; padding: 0.3rem 0.6rem; cursor: pointer; }
  #edit-modal .modal-body { display:flex; flex-direction:column; gap: 0.7rem; padding: 1rem; }
  #edit-modal label { display:flex; flex-direction:column; gap:0.3rem; font-weight:600; }
  #edit-modal input { padding: 0.6rem 0.7rem; border:1px solid #d1d5db; border-radius: 8px; }
  #edit-modal .modal-actions { display:flex; justify-content:flex-end; gap:0.6rem; margin-top: 0.4rem; }
  `;
  document.head.appendChild(s);
})();
