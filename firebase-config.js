// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  where,
  serverTimestamp,
  enableIndexedDbPersistence,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

export const firebaseApp = initializeApp({
  apiKey: "TU_API_KEY",
  authDomain: "TU_DOMINIO.firebaseapp.com",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_BUCKET.appspot.com",
  messagingSenderId: "TU_SENDER",
  appId: "TU_APP_ID",
});

export const db = getFirestore(firebaseApp);

// Persistencia offline (Firestore guarda cola y “últimos cambios”)
enableIndexedDbPersistence(db).catch((err) => {
  console.warn("IndexedDbPersistence falló:", err.code);
});

// Helpers Firestore
export const colObjetos = () => collection(db, "objetos");
export const objetosQuery = () => query(colObjetos(), orderBy("updatedAt", "desc"));
export const objetosPorAreaId = (areaId) =>
  query(colObjetos(), where("areaId", "==", areaId), orderBy("updatedAt", "desc"));
export const addObjeto = (data) =>
  addDoc(colObjetos(), {
    ...data,
    updatedAt: serverTimestamp(),
  });
export const updateObjeto = (id, data) =>
  updateDoc(doc(db, "objetos", id), {
    ...data,
    updatedAt: serverTimestamp(),
  });

// Exporta también onSnapshot para live updates
export { onSnapshot, objetosQuery };
