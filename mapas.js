const baseW = 1000;
// const baseH = 439;
// ----- Configura aquí tus vistas y rectángulos (coords en tamaño base) -----
const VISTAS = {
  Casa: {
    img: "Img/Casa.webp",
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
    img: "Img/Habitacion/Habitacion.webp",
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
    img: "Img/Habitacion/Habitacion_Cama.webp",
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
    img: "Img/Habitacion/Habitacion_Mesillas.webp",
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
    img: "Img/Habitacion/Habitacion_Mueble.webp",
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
    img: "Img/Habitacion/Habitacion_Armario.webp",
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
  Pasillo: {
    img: "Img/Pasillo.webp",
    rects: [
      { rect: [525, 338, 644, 257], goto: "48", alt: "Pasillo_Cajon1" },
      { rect: [525, 432, 644, 338], goto: "49", alt: "Pasillo_Cajon2" },
      { rect: [385, 43, 646, 0], goto: "50", alt: "Pasillo_Arriba" },
      { rect: [0, 437, 1000, 0], goto: "51", alt: "Pasillo_Resto" },
    ],
  },
  Baño: {
    img: "Img/Baño.webp",
    rects: [
      { rect: [0, 437, 250, 0], goto: "52", alt: "Baño_Ducha" },
      { rect: [660, 98, 804, 38], goto: "53", alt: "Baño_Armario11" },
      { rect: [804, 98, 939, 38], goto: "54", alt: "Baño_Armario12" },
      { rect: [660, 165, 804, 98], goto: "55", alt: "Baño_Armario21" },
      { rect: [804, 165, 939, 98], goto: "56", alt: "Baño_Armario22" },
      { rect: [660, 228, 804, 165], goto: "57", alt: "Baño_Armario31" },
      { rect: [804, 228, 939, 165], goto: "58", alt: "Baño_Armario32" },
      { rect: [660, 38, 939, 0], goto: "59", alt: "Baño_ArmarioArriba" },
      { rect: [247, 434, 1000, 0], goto: "60", alt: "Baño_Resto" },
    ],
  },
  Cocina: {
    img: "Img/Cocina.webp",
    rects: [
      { rect: [0, 437, 131, 218], goto: "61", alt: "Cocina_Nevera" },
      { rect: [0, 218, 131, 137], goto: "62", alt: "Cocina_Congelador" },
      { rect: [0, 137, 131, 39], goto: "63", alt: "Cocina_ArmarioCongelador" },
      { rect: [130, 295, 505, 236], goto: "64", alt: "Cocina_Mesa" },
      { rect: [410, 411, 505, 325], goto: "65", alt: "Cocina_Cubiertos" },
      { rect: [410, 325, 505, 295], goto: "66", alt: "Cocina_CajonMesa_2" },
      { rect: [555, 413, 677, 215], goto: "67", alt: "Cocina_DebajoFregadero" },
      { rect: [555, 58, 694, 0], goto: "68", alt: "Cocina_Armarios_11" },
      { rect: [694, 58, 790, 0], goto: "69", alt: "Cocina_Armarios_12" },
      { rect: [790, 36, 878, 0], goto: "70", alt: "Cocina_Armarios_13" },
      { rect: [555, 113, 694, 58], goto: "71", alt: "Cocina_Armarios_21" },
      { rect: [694, 113, 790, 58], goto: "72", alt: "Cocina_Armarios_22" },
      { rect: [790, 113, 878, 36], goto: "73", alt: "Cocina_Armarios_Microondas" },
      { rect: [0, 437, 505, 0], goto: "74", alt: "Cocina_RestoSalon" },
      { rect: [505, 437, 1000, 0], goto: "75", alt: "Cocina_RestoPared" },
    ],
  },
  Salon: {
    img: "Img/Salon.webp",
    rects: [
      { rect: [0, 270, 70, 234], goto: "76", alt: "Salon_Mesa_11" },
      { rect: [0, 333, 70, 286], goto: "77", alt: "Salon_Mesa_12" },
      { rect: [0, 383, 70, 333], goto: "78", alt: "Salon_Mesa_13" },
      { rect: [0, 437, 70, 383], goto: "79", alt: "Salon_Mesa_14" },
      { rect: [70, 270, 204, 234], goto: "80", alt: "Salon_Mesa_21" },
      { rect: [234, 243, 325, 79], goto: "81", alt: "Salon_ArmarioIzq" },
      { rect: [325, 111, 578, 57], goto: "82", alt: "Salon_Estanteria_1" },
      { rect: [325, 162, 578, 111], goto: "83", alt: "Salon_Estanteria_2" },
      { rect: [578, 162, 828, 104], goto: "84", alt: "Salon_Juegos" },
      { rect: [828, 78, 1000, 0], goto: "85", alt: "Salon_DespensaArriba" },
      { rect: [828, 162, 1000, 78], goto: "86", alt: "Salon_Despensa_1" },
      { rect: [828, 244, 1000, 162], goto: "87", alt: "Salon_Despensa_2" },
      { rect: [828, 336, 1000, 244], goto: "88", alt: "Salon_Despensa_3" },
      { rect: [828, 437, 1000, 336], goto: "89", alt: "Salon_Despensa_4" },
      { rect: [328, 393, 558, 350], goto: "90", alt: "Salon_ArmariosTele_1" },
      { rect: [0, 437, 558, 393], goto: "91", alt: "Salon_ArmariosTele_2" },
      { rect: [558, 437, 694, 350], goto: "92", alt: "Salon_ArmariosTele_3" },
      { rect: [694, 437, 828, 350], goto: "93", alt: "Salon_ArmariosTele_13" },
      { rect: [0, 437, 830, 0], goto: "94", alt: "Salon_Resto" },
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
// Detecta si estamos en la página con mapa (index)
const IS_INDEX = !!(document.getElementById("vista-img") && document.getElementById("vista-map"));
// Elementos del buscador (sólo visibles en #Casa)
const $searchForm = document.getElementById("search-form");
const $synonymsHint = document.getElementById("synonyms-hint");
const $resultsList = document.getElementById("results");

// Mapa de id numérico → nombre/código legible
export const nombreRutas = {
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
  48: "Pasillo_Cajon1",
  49: "Pasillo_Cajon2",
  50: "Pasillo_Arriba",
  51: "Pasillo_Resto",
  52: "Baño_Ducha",
  53: "Baño_Armario_11",
  54: "Baño_Armario_12",
  55: "Baño_Armario_21",
  56: "Baño_Armario_22",
  57: "Baño_Armario_31",
  58: "Baño_Armario_32",
  59: "Baño_ArmarioArriba",
  60: "Baño_Resto",
  // Cocina 61–75
  61: "Cocina_Nevera",
  62: "Cocina_Congelador",
  63: "Cocina_ArmarioCongelador",
  64: "Cocina_Mesa",
  65: "Cocina_Cubiertos",
  66: "Cocina_CajonMesa_2",
  67: "Cocina_DebajoFregadero",
  68: "Cocina_Armarios_11",
  69: "Cocina_Armarios_12",
  70: "Cocina_Armarios_13",
  71: "Cocina_Armarios_21",
  72: "Cocina_Armarios_22",
  73: "Cocina_Armarios_Microondas",
  74: "Cocina_RestoSalon",
  75: "Cocina_RestoPared",
  // Salón 76–94
  76: "Salon_Mesa_11",
  77: "Salon_Mesa_12",
  78: "Salon_Mesa_13",
  79: "Salon_Mesa_14",
  80: "Salon_Mesa_21",
  81: "Salon_ArmarioIzq",
  82: "Salon_Estanteria_1",
  83: "Salon_Estanteria_2",
  84: "Salon_Juegos",
  85: "Salon_DespensaArriba",
  86: "Salon_Despensa_1",
  87: "Salon_Despensa_2",
  88: "Salon_Despensa_3",
  89: "Salon_Despensa_4",
  90: "Salon_ArmariosTele_1",
  91: "Salon_ArmariosTele_2",
  92: "Salon_ArmariosTele_3",
  93: "Salon_ArmariosTele_13",
  94: "Salon_Resto",
};

// ----- Navegación -----
function goTo(id, pushHistory = true) {
  if (!IS_INDEX) return; // No tocar hash/URL ni render si no estamos en index
  const vista = VISTAS[id];
  if (!vista) return;

  if (currentId && pushHistory) {
    navStack.push(currentId);
  }
  currentId = id;

  // Botón volver visible sólo si hay historial
  if ($btnBack) $btnBack.hidden = navStack.length === 0;

  // Pinta la imagen y prepara el mapa
  renderVista(vista);
  // Muestra nombre de la vista actual
  if ($zonaNombre) {
    $zonaNombre.textContent = `Zona: ${id}`;
  }

  // Mostrar el buscador sólo en la vista Casa
  const isCasa = id === "Casa";
  if ($searchForm) {
    $searchForm.hidden = !isCasa;
    $searchForm.style.display = isCasa ? "" : "none";
  }
  if ($synonymsHint) {
    $synonymsHint.hidden = !isCasa;
    $synonymsHint.style.display = isCasa ? "" : "none";
  }
  if (!isCasa && $resultsList) {
    // Limpia resultados al salir de Casa para evitar confusión
    $resultsList.innerHTML = "";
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
// manejamos clicks por-map, no a nivel de documento

function renderVista(vista) {
  // Re-resuelve elementos por si el script corre en una página sin estos nodos aún
  const imgEl = $img || document.getElementById("vista-img");
  const mapEl = $map || document.getElementById("vista-map");
  if (!imgEl || !mapEl) {
    console.warn("[mapas] No se encontraron #vista-img o #vista-map en este documento. Se omite render.", { img: !!imgEl, map: !!mapEl });
    return;
  }
  // Quita listeners anteriores de resize
  if (detachResize) {
    detachResize();
    detachResize = null;
  }

  // Configura la imagen y el usemap
  imgEl.setAttribute("src", vista.img);
  imgEl.setAttribute("width", baseW);
  // No establecemos height fijo, se ajusta automáticamente manteniendo proporción
  imgEl.setAttribute("usemap", "#vista-map");
  imgEl.alt = `Vista: ${currentId}`;

  // Limpia <map> y crea rectángulos
  mapEl.innerHTML = "";
  vista.rects.forEach((item) => {
    const a = document.createElement("area");
    a.shape = "rect";
    a.alt = item.alt || "";
    a.href = "#"; // evitamos navegación real
    a.dataset.goto = item.goto; // destino
    a.dataset.o = item.rect.join(","); // coords originales
  // Guarda etiqueta para mostrar si hace falta
  if (item.alt) a.dataset.label = item.alt;
    mapEl.appendChild(a);
  });

  // Listener de click en áreas: delegación en el propio <map>
  mapEl.onclick = (e) => delegaArea(e);

  // Rescalado inicial y en cambios de tamaño
  const rescale = () => rescaleRects(imgEl, mapEl);
  // Si ya está cargada, rescalo; si no, espero al load
  if (imgEl.complete) rescale();
  else imgEl.addEventListener("load", rescale, { once: true });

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
    // Usamos hash para URL corta: lista.html#<id>
    window.location.assign(`lista.html#${idNum}`);
    return;
  }
  if (goto && VISTAS[goto]) goTo(goto);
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
if ($btnBack) $btnBack.addEventListener("click", back);

// ----- Historial del navegador (atrás/adelante) -----
if (IS_INDEX) {
  window.addEventListener("popstate", () => {
    const id = (location.hash || "#Casa").slice(1);
    // Al usar popstate, no empujes a la pila interna
    goTo(id, /*pushHistory*/ false);
  });
  // También reaccionar a cambios de hash (p.ej., si otra parte del código cambia location.hash)
  window.addEventListener("hashchange", () => {
    const id = (location.hash || "#Casa").slice(1);
    goTo(id, /*pushHistory*/ false);
  });
}

// ----- Arranque -----
if (IS_INDEX) {
  window.addEventListener("DOMContentLoaded", () => {
    const start = (location.hash || "#Casa").slice(1);
    goTo(VISTAS[start] ? start : "Casa", /*pushHistory*/ false);
  });
}

// ----- Utilidad pública: recargar áreas del mapa actual -----
export function refreshMapAreas() {
  if (!IS_INDEX) return;
  if (currentId && VISTAS[currentId]) {
    // Re-dibuja la vista actual (recrea <area> y recalcula coords)
    renderVista(VISTAS[currentId]);
  } else {
    goTo("Casa", /*pushHistory*/ false);
  }
}
// Disponible globalmente para otros módulos sin import cíclico
if (typeof window !== 'undefined') {
  window.reloadMapAreas = refreshMapAreas;
}