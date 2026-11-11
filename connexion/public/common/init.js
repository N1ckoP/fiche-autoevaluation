/* ==========================================================================
   common/init.js — initialisation de Firebase

   Même rôle que le fichier app/common/init.js des notes de cours :
   une seule fonction, réutilisée par toutes les pages, qui initialise
   Firebase et retourne l'objet d'authentification.

   Si un jour vous ajoutez Firestore au projet, c'est ici que vous
   ajouterez getFirestore(app), et init() retournera { auth, db }.
   ========================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Supabase sert uniquement au stockage des fichiers (bucket « photos »).
export const supabase = createClient(
  "https://cgxgidxwfhgblobkhzip.supabase.co",
  "sb_publishable_spXAKuRdys8bILwOSINasg_asxH2c0c"
);

/* --------------------------------------------------------------------------
   Remplacez ce bloc par celui de VOTRE application.

   Console Firebase → Paramètres du projet → Général → Vos applications
   → Configuration.
-------------------------------------------------------------------------- */
const firebaseConfig = {

  apiKey: "AIzaSyDRgjStVUawlx9uFnnbF3yaHIVU7okNb6U",

  authDomain: "lab3-5a826.firebaseapp.com",

  projectId: "lab3-5a826",

  storageBucket: "lab3-5a826.firebasestorage.app",

  messagingSenderId: "669685930818",

  appId: "1:669685930818:web:bd13b6cd28989fae7906db",

  measurementId: "G-VNE9HJJM3C"

};




// Clé publique Web Push (Paramètres du projet → Cloud Messaging → Certificats Web Push).
// Publique par nature : elle peut être dans le code client.
export const vapidKey =
  "BOFMVafvUDVC7vwfMzwWfu6zoZ5pr7grhXm4wqugebXXQAGlkkvadX4vfNK6p6ddKgd4FZwEkR8Vm77RumdHrnI";

export default function init() {
  const app  = initializeApp(firebaseConfig);
  const auth = getAuth();
  const db   = getFirestore(app);

  return { auth, db };
}

/* remarque : Le code fonctionne quand même sans passer app explicitement, 
parce que getAuth() sans argument utilise l'app Firebase par défaut 
— c'est-à-dire celle enregistrée en interne par le dernier appel à initializeApp().
Comme il n'y a qu'une seule app dans ce projet, getAuth() et getAuth(app) sont équivalents ici. 
*/


/* Petit utilitaire : la configuration a-t-elle bien été collée ?
   Sans cela, une configuration oubliée donne une page silencieuse. */
export function configurationManquante() {
  const valeursParDefaut = [
    "À_REMPLACER",
    "REMPLACEZ",
    "votre-projet",
    "votre-app",
    "votre-config"
  ];

  return Object.values(firebaseConfig).some((valeur) => {
    if (typeof valeur !== "string") return false;
    if (valeur.trim() === "") return true;

    return valeursParDefaut.some((placeholder) =>
      valeur.toLowerCase().includes(placeholder.toLowerCase())
    );
  });
}
