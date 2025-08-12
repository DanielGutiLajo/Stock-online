const baseW = 1000;
// const baseH = 439;
// ----- Configura aquí tus vistas y rectángulos (coords en tamaño base) -----
const VISTAS = {
  Casa: {
    img: "img/casa.webp",
    rects: [
      // Rectángulo: [x1,y1,x2,y2], destino, texto accesible
      { rect: [7, 437, 88, 336], goto: "0", alt: "Garaje" },
      { rect: [40, 311, 323, 71], goto: "Habitacion", alt: "Habitacion" },
      { rect: [128, 380, 566, 334], goto: "Pasillo", alt: "Pasillo" },
      { rect: [370, 311, 566, 71], goto: "Baño", alt: "Baño" },
      { rect: [582, 380, 715, 71], goto: "Cocina", alt: "Cocina" },
      { rect: [715, 380, 948, 71], goto: "Salon", alt: "Salón" },
    ],
  },
  Habitacion: {
    img: "img/Habitacion/Habitacion.webp",
    rects: [
      { rect: [375, 270, 549, 10], goto: "Habitacion_Cama", alt: "Habitacion_Cama" },
      { rect: [332, 58, 377, 10], goto: "Habitacion_Mesillas", alt: "Habitacion_Mesillas" },
      { rect: [550, 58, 595, 10], goto: "Habitacion_Mesillas", alt: "Habitacion_Mesillas" },
      { rect: [617, 431, 673, 10], goto: "Habitacion_Armario", alt: "Habitacion_Armario" },
      { rect: [366, 432, 548, 383], goto: "Habitacion_Mueble", alt: "Habitacion_Mueble" },
      { rect: [288, 431, 618, 10], goto: "1", alt: "Habitacion_Resto" },
    ],
  },
  Habitacion_Cama: {
    img: "img/Habitacion/Habitacion_Cama.webp",
    rects: [
      { rect: [342, 0, 452, 110], goto: "2", alt: "Habitacion_Cama_11" },
      { rect: [452, 0, 562, 110], goto: "3", alt: "Habitacion_Cama_12" },
      { rect: [562, 0, 672, 110], goto: "4", alt: "Habitacion_Cama_13" },
      { rect: [342, 110, 452, 220], goto: "5", alt: "Habitacion_Cama_21" },
      { rect: [452, 110, 562, 220], goto: "6", alt: "Habitacion_Cama_22" },
      { rect: [562, 110, 672, 220], goto: "7", alt: "Habitacion_Cama_23" },
      { rect: [342, 220, 452, 330], goto: "8", alt: "Habitacion_Cama_31" },
      { rect: [452, 220, 562, 330], goto: "9", alt: "Habitacion_Cama_32" },
      { rect: [562, 220, 672, 330], goto: "10", alt: "Habitacion_Cama_33" },
      { rect: [342, 330, 452, 440], goto: "11", alt: "Habitacion_Cama_41" },
      { rect: [452, 330, 562, 440], goto: "12", alt: "Habitacion_Cama_42" },
      { rect: [562, 330, 672, 440], goto: "13", alt: "Habitacion_Cama_43" },
    ],
  },
  Habitacion_Mesillas: {
    img: "img/Habitacion/Habitacion_Mesillas.webp",
    rects: [
      { rect: [250, 435, 385, 370], goto: "14", alt: "Habitacion_Mesillas_izquierda_abajo" },
      { rect: [250, 370, 385, 302], goto: "15", alt: "Habitacion_Mesillas_izquierda_arriba" },
      { rect: [250, 302, 385, 211], goto: "16", alt: "Habitacion_Mesillas_izquierda_encima" },
      { rect: [639, 435, 769, 370], goto: "17", alt: "Habitacion_Mesillas_derecha_abajo" },
      { rect: [639, 370, 769, 302], goto: "18", alt: "Habitacion_Mesillas_derecha_arriba" },
      { rect: [639, 302, 769, 211], goto: "19", alt: "Habitacion_Mesillas_derecha_encima" },
    ],
  },
  Habitacion_Mueble: {
    img: "img/Habitacion/Habitacion_Mueble.webp",
    rects: [
      // Grid 5x2, cada celda 153x72, origen (352,77)
      { rect: [352, 77, 505, 149], goto: "20", alt: "Habitacion_Mueble_11" },
      { rect: [505, 77, 658, 149], goto: "21", alt: "Habitacion_Mueble_12" },
      { rect: [352, 149, 505, 221], goto: "22", alt: "Habitacion_Mueble_21" },
      { rect: [505, 149, 658, 221], goto: "23", alt: "Habitacion_Mueble_22" },
      { rect: [352, 221, 505, 293], goto: "24", alt: "Habitacion_Mueble_31" },
      { rect: [505, 221, 658, 293], goto: "25", alt: "Habitacion_Mueble_32" },
      { rect: [352, 293, 505, 365], goto: "26", alt: "Habitacion_Mueble_41" },
      { rect: [505, 293, 658, 365], goto: "27", alt: "Habitacion_Mueble_42" },
      { rect: [352, 365, 505, 437], goto: "28", alt: "Habitacion_Mueble_51" },
      { rect: [505, 365, 658, 437], goto: "29", alt: "Habitacion_Mueble_52" },
      { rect: [300, 437, 459, 600], goto: "30", alt: "Habitacion_Mueble_Encima" },
    ],
  },
  Habitacion_Armario: {
    img: "img/Habitacion/Habitacion_Armario.webp",
    rects: [
  { rect: [0, 86, 264, 0], goto: "31", alt: "Habitacion_Armario_11" },
  { rect: [0, 350, 264, 86], goto: "32", alt: "Habitacion_Armario_21" },
  { rect: [0, 437, 264, 350], goto: "33", alt: "Habitacion_Armario_31" },
  { rect: [264, 86, 512, 0], goto: "34", alt: "Habitacion_Armario_12" },
  { rect: [264, 260, 512, 86], goto: "35", alt: "Habitacion_Armario_22" },
  { rect: [264, 350, 512, 260], goto: "36", alt: "Habitacion_Armario_32" },
  { rect: [264, 467, 512, 350], goto: "37", alt: "Habitacion_Armario_42" },
  { rect: [512, 86, 761, 0], goto: "38", alt: "Habitacion_Armario_13" },
  { rect: [512, 260, 761, 86], goto: "39", alt: "Habitacion_Armario_23" },
  { rect: [512, 437, 761, 260], goto: "40", alt: "Habitacion_Armario_33" },
  { rect: [761, 86, 1000, 0], goto: "41", alt: "Habitacion_Armario_14" },
  { rect: [761, 135, 1000, 86], goto: "42", alt: "Habitacion_Armario_24" },
  { rect: [761, 183, 1000, 135], goto: "43", alt: "Habitacion_Armario_34" },
  { rect: [761, 239, 1000, 183], goto: "44", alt: "Habitacion_Armario_44" },
  { rect: [761, 295, 1000, 239], goto: "45", alt: "Habitacion_Armario_54" },
  { rect: [761, 358, 1000, 295], goto: "46", alt: "Habitacion_Armario_64" },
  { rect: [761, 437, 1000, 358], goto: "47", alt: "Habitacion_Armario_74" },
    ],
  },
  salon: {
    img: "img/salon-1400x900.jpg",
    rects: [
      { rect: [80, 220, 230, 280], goto: "sofa", alt: "Sofá" },
      { rect: [260, 230, 340, 280], goto: "mesa", alt: "Mesa" },
    ],
  },
};

// ----- Estado de navegación (pila para volver) -----
const navStack = []; // guarda ids anteriores
let currentId = null; // vista actual

// ----- Elementos del DOM -----
const $img = document.getElementById("vista-img");
const $map = document.getElementById("vista-map");
const $btnBack = document.getElementById("btn-back");
const $zonaNombre = document.getElementById("zona-nombre");

// Mapa de id numérico → nombre/código legible
const nombreRutas = {
  0: "Garaje",
  1: "Habitacion_Resto",
  2: "Habitacion_Cama_11",
  3: "Habitacion_Cama_12",
  4: "Habitacion_Cama_13",
  5: "Habitacion_Cama_21",
  6: "Habitacion_Cama_22",
  7: "Habitacion_Cama_23",
  8: "Habitacion_Cama_31",
  9: "Habitacion_Cama_32",
  10: "Habitacion_Cama_33",
  11: "Habitacion_Cama_41",
  12: "Habitacion_Cama_42",
  13: "Habitacion_Cama_43",
  14: "Habitacion_Mesillas_izquierda_abajo",
  15: "Habitacion_Mesillas_izquierda_arriba",
  16: "Habitacion_Mesillas_izquierda_encima",
  17: "Habitacion_Mesillas_derecha_abajo",
  18: "Habitacion_Mesillas_derecha_arriba",
  19: "Habitacion_Mesillas_derecha_encima",
  20: "Habitacion_Mueble_11",
  21: "Habitacion_Mueble_12",
  22: "Habitacion_Mueble_21",
  23: "Habitacion_Mueble_22",
  24: "Habitacion_Mueble_31",
  25: "Habitacion_Mueble_32",
  26: "Habitacion_Mueble_41",
  27: "Habitacion_Mueble_42",
  28: "Habitacion_Mueble_51",
  29: "Habitacion_Mueble_52",
  30: "Habitacion_Mueble_Encima",
  31: "Habitacion_Armario_11",
  32: "Habitacion_Armario_21",
  33: "Habitacion_Armario_31",
  34: "Habitacion_Armario_12",
  35: "Habitacion_Armario_22",
  36: "Habitacion_Armario_32",
  37: "Habitacion_Armario_42",
  38: "Habitacion_Armario_13",
  39: "Habitacion_Armario_23",
  40: "Habitacion_Armario_33",
  41: "Habitacion_Armario_14",
  42: "Habitacion_Armario_24",
  43: "Habitacion_Armario_34",
  44: "Habitacion_Armario_44",
  45: "Habitacion_Armario_54",
  46: "Habitacion_Armario_64",
  47: "Habitacion_Armario_74",
};

// ----- Navegación -----
function goTo(id, pushHistory = true) {
  const vista = VISTAS[id];
  if (!vista) return;

  if (currentId && pushHistory) {
    navStack.push(currentId);
  }
  currentId = id;

  // Botón volver visible sólo si hay historial
  $btnBack.hidden = navStack.length === 0;

  // Pinta la imagen y prepara el mapa
  renderVista(vista);
  // Muestra nombre de la vista actual
  if ($zonaNombre) {
    $zonaNombre.textContent = `Zona: ${id}`;
  }

  // Actualiza hash para poder usar "atrás" del navegador
  if (location.hash !== `#${id}`) {
    history.pushState({ id }, "", `#${id}`);
  }
}

function back() {
  if (!navStack.length) return;
  const prev = navStack.pop();
  goTo(prev, /*pushHistory*/ false);
}

// ----- Pintado de vista: imagen + <area> rectangulares -----
let detachResize = null; // para limpiar listeners de la vista anterior
let delegaAttached = false; // evita duplicar el listener global

function renderVista(vista) {
  // Quita listeners anteriores de resize
  if (detachResize) {
    detachResize();
    detachResize = null;
  }

  // Configura la imagen y el usemap
  $img.setAttribute("src", vista.img);
  $img.setAttribute("width", baseW);
  // No establecemos height fijo, se ajusta automáticamente manteniendo proporción
  $img.setAttribute("usemap", "#vista-map");
  $img.alt = `Vista: ${currentId}`;

  // Limpia <map> y crea rectángulos
  $map.innerHTML = "";
  vista.rects.forEach((item) => {
    const a = document.createElement("area");
    a.shape = "rect";
    a.alt = item.alt || "";
    a.href = "#"; // evitamos navegación real
    a.dataset.goto = item.goto; // destino
    a.dataset.o = item.rect.join(","); // coords originales
  // Guarda etiqueta para mostrar si hace falta
  if (item.alt) a.dataset.label = item.alt;
    $map.appendChild(a);
  });

  // Listener de click en áreas
  $map.addEventListener("click", onAreaClick, { once: true });
  // (engancha un delegador global una sola vez)
  if (!delegaAttached) {
    document.addEventListener("click", delegaArea);
    delegaAttached = true;
  }

  // Rescalado inicial y en cambios de tamaño
  const rescale = () => rescaleRects($img, $map);
  // Si ya está cargada, rescalo; si no, espero al load
  if ($img.complete) rescale();
  else $img.addEventListener("load", rescale, { once: true });

  // resize + orientationchange con debounce
  let t;
  const onResize = () => {
    clearTimeout(t);
    t = setTimeout(rescale, 50);
  };
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", onResize);
  detachResize = () => {
    window.removeEventListener("resize", onResize);
    window.removeEventListener("orientationchange", onResize);
  };
}

// Delegación de click para cualquier <area> actual
function delegaArea(e) {
  const area = e.target.closest("area");
  if (!area) return;
  e.preventDefault();
  const goto = area.dataset.goto;
  // Si el goto es un número (celdas Habitacion_Cama), redirige con id + nombre legible
  if (goto && /^\d+$/.test(goto)) {
    const idNum = parseInt(goto, 10);
    const code = nombreRutas[idNum] || `Zona_${idNum}`;
    // Usamos hash para URL corta: lista.html#<id>/<code>
    window.location.assign(`lista.html#${idNum}/${encodeURIComponent(code)}`);
    return;
  }
  if (goto && VISTAS[goto]) goTo(goto);
}
function onAreaClick(e) {
  // placeholder si quisieras lógica one-off; mantenemos delegación global
}

// ----- Reescalado de rectángulos (solo rect) -----
function rescaleRects(img, mapEl) {
  const W = img.clientWidth;
  if (!W) return;
  const k = W / baseW;

  mapEl.querySelectorAll("area").forEach((a) => {
    const base = (a.dataset.o || "").split(",").map(Number);
    if (base.length !== 4 || base.some(Number.isNaN)) return;
    let [x1, y1, x2, y2] = base;
    // Normaliza para asegurar x2>x1 e y2>y1
    if (x2 < x1) [x1, x2] = [x2, x1];
    if (y2 < y1) [y1, y2] = [y2, y1];
    const out = [Math.round(x1 * k), Math.round(y1 * k), Math.round(x2 * k), Math.round(y2 * k)];
    a.coords = out.join(",");
  });
}

// ----- Botón volver -----
$btnBack.addEventListener("click", back);

// ----- Historial del navegador (atrás/adelante) -----
window.addEventListener("popstate", () => {
  const id = (location.hash || "#Casa").slice(1);
  // Al usar popstate, no empujes a la pila interna
  goTo(id, /*pushHistory*/ false);
});

// ----- Arranque -----
window.addEventListener("DOMContentLoaded", () => {
  const start = (location.hash || "#Casa").slice(1);
  goTo(VISTAS[start] ? start : "Casa", /*pushHistory*/ false);
});