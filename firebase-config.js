// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  where,
  serverTimestamp,
  enableIndexedDbPersistence,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./claves.js";
import { normalizeText, normalizeList } from "./text-utils.js";

// 1) App
const app = initializeApp(firebaseConfig);

// 2) App Check desactivado: si quieres activarlo, importa firebase-app-check y configura tu SITE KEY

// 3) Auth + login anónimo (exponemos una promesa para esperar el login)
export const auth = getAuth(app);
export const authReady = (async () => {
  // Si ya hay sesión, no fallará; si no, crea una anónima
  await signInAnonymously(auth);
  return new Promise((resolve) => {
    const off = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Asegura membresía para reglas basadas en /members/{uid}
          await setDoc(doc(db, "members", user.uid), {
            uid: user.uid,
            anon: user.isAnonymous === true,
            updatedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
          }, { merge: true });
        } catch (e) {
          // Si falla por reglas, lo verás en consola
          console.warn("No se pudo crear/actualizar members/UID:", e);
        }
        off();
        resolve(user);
      }
    });
  });
})();

// 4) Firestore + persistencia offline
export const db = getFirestore(app);

enableIndexedDbPersistence(db).catch((err) => {
  console.warn("IndexedDbPersistence falló:", err.code);
});

// ====================
// Helpers Firestore
// ====================

const withNormalizedFields = (data) => ({
  ...data,
  nombreNorm: normalizeText(data.nombre),
  aliasesNorm: normalizeList(data.aliases),
  ubicacionNorm: normalizeText(data.ubicacion),
  areaId: (data.areaId || "").trim(),
});

// Colecciones/consultas para 'objetos'
export const colObjetos = () => collection(db, "objetos");
export const objetosQuery = () => query(colObjetos(), orderBy("updatedAt", "desc"));
export const objetosPorAreaId = (areaId) => query(colObjetos(), where("areaId", "==", areaId), orderBy("updatedAt", "desc"));

export const addObjeto = (data) =>
  addDoc(colObjetos(), { ...withNormalizedFields(data), updatedAt: serverTimestamp() });

export const updateObjeto = (id, data) =>
  updateDoc(doc(db, "objetos", id), { ...withNormalizedFields(data), updatedAt: serverTimestamp() });

export const deleteObjeto = (id) =>
  deleteDoc(doc(db, "objetos", id));

// Exponemos utilidades comunes
export { onSnapshot, serverTimestamp, doc, collection, query, orderBy, where };
