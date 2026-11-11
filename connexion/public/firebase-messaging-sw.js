/* ==========================================================================
   firebase-messaging-sw.js — reçoit les messages FCM quand la page est en
   arrière-plan et affiche une notification système.

   Doit rester à la racine du site (/firebase-messaging-sw.js).
   Un service worker ne peut pas importer common/init.js (pas de modules ES
   avec importScripts) : la configuration est donc recopiée ici.
   ========================================================================== */

importScripts("https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDRgjStVUawlx9uFnnbF3yaHIVU7okNb6U",
  authDomain: "lab3-5a826.firebaseapp.com",
  projectId: "lab3-5a826",
  storageBucket: "lab3-5a826.firebasestorage.app",
  messagingSenderId: "669685930818",
  appId: "1:669685930818:web:bd13b6cd28989fae7906db"
});

const messaging = firebase.messaging();

// Les messages « notification » envoyés depuis la console sont affichés
// automatiquement par le SDK; ce gestionnaire couvre les messages « data ».
messaging.onBackgroundMessage((charge) => {
  console.log("Message FCM (arrière-plan) :", charge);
  if (charge.notification) return;   // déjà affiché par le SDK, évite le doublon
  self.registration.showNotification(charge.data?.title ?? "Fiche d'autoévaluation", {
    body: charge.data?.body ?? "",
    icon: "/photo.png"
  });
});
