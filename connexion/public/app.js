/* ==========================================================================
   app.js — connexion, inscription, déconnexion

   Reprend la démarche des notes de cours :

     · init()                          → l'objet auth   (fait, sert d'exemple)
     · À COMPLETER                     → connexion
     · À COMPLETER                     → inscription
     · À COMPLETER                     → déconnexion
     · rendu conditionnel selon l'utilisateur connecté

   Une seule différence, expliquée plus bas : on utilise
   onAuthStateChanged plutôt que auth.currentUser.
   ========================================================================== */

import init, { configurationManquante, supabase, vapidKey } from "./common/init.js";

import {
 signInWithEmailAndPassword,
 createUserWithEmailAndPassword,
 signOut,
 onAuthStateChanged,
 GoogleAuthProvider,
 signInWithPopup
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
 doc,
 getDoc,
 setDoc,
 deleteDoc
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

import {
 getMessaging,
 getToken,
 onMessage
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging.js";


/* -------------------------------------------------------------------------
   Les éléments de la page
------------------------------------------------------------------------- */
const ecranConnexion = document.getElementById("ecran-connexion");
const ecranAccueil   = document.getElementById("ecran-accueil");
const ecranAttente   = document.getElementById("ecran-attente");

const courriel   = document.getElementById("courriel");
const motdepasse = document.getElementById("motdepasse");
const message    = document.getElementById("message");
const identite   = document.getElementById("identite");

const boutonConnexion   = document.getElementById("connexion");
const boutonInscription = document.getElementById("inscription");
const boutonDeconnexion = document.getElementById("deconnexion");
const boutonGoogle      = document.getElementById("connexion-google");

const fiche          = document.getElementById("fiche");
const ficheMessage   = document.getElementById("fiche-message");
const boutonFicheSupprimer   = document.getElementById("fiche-supprimer");
const fichierPhoto   = document.getElementById("fiche-photo-fichier");
const apercuPhoto    = document.getElementById("fiche-photo-apercu");
const progression    = document.getElementById("fiche-progression");
const pourcentage    = document.getElementById("fiche-pourcentage");
const miseAJour      = document.getElementById("fiche-maj");
const onglets        = document.getElementById("onglets-cours");
const nouveauCours   = document.getElementById("nouveau-cours");
const zoneCours      = document.getElementById("zone-cours");
const aucunCours     = document.getElementById("aucun-cours");
const boutonAjouterCours = document.getElementById("ajouter-cours");
const boutonRetirerCours = document.getElementById("cours-retirer");

const boutonNotifications = document.getElementById("notif-activer");
const invitationNotif     = document.getElementById("notif-invitation");
const banniere            = document.getElementById("banniere");
const banniereTitre       = document.getElementById("banniere-titre");
const banniereTexte       = document.getElementById("banniere-texte");


/* -------------------------------------------------------------------------
   Garde-fou : la configuration a-t-elle été collée ?
------------------------------------------------------------------------- */
if (configurationManquante()) {
  ecranAttente.innerHTML =
    "<p>Configuration Firebase manquante : collez votre bloc firebaseConfig "
  + "dans public/common/init.js.</p>";
} else {
  demarrer();
}


function demarrer() {

  // À COMPLETER : par déstructuration, récupérez ce que retourne init()
  // (voir la section « Initialisation » des notes de cours).
  const {auth, db} = init();


  /* -----------------------------------------------------------------------
     QUI EST CONNECTÉ ?

     Les notes utilisent auth.currentUser. C'est correct, mais cette
     propriété vaut null pendant la seconde où Firebase restaure la session
     depuis le navigateur : au tout premier affichage, un utilisateur déjà
     connecté apparaîtrait comme déconnecté.

     onAuthStateChanged résout ce problème : la fonction est appelée dès que
     Firebase connaît la réponse, puis à chaque connexion et déconnexion.
     C'est le même principe que onSnapshot pour Firestore — on écoute au
     lieu de demander.
  ----------------------------------------------------------------------- */
  onAuthStateChanged(auth, (utilisateur) => {

    ecranAttente.hidden = true;

    if (utilisateur) {
      // Connecté : on souhaite la bienvenue et on charge sa fiche.
      identite.textContent = utilisateur.email;
      ecranConnexion.hidden = true;
      ecranAccueil.hidden   = false;
      chargerFiche(utilisateur.uid);

    } else {
      // Personne : on affiche le formulaire.
      ecranAccueil.hidden   = true;
      ecranConnexion.hidden = false;
      motdepasse.value = "";
    }
  });


  /* -----------------------------------------------------------------------
     CONNEXION
  ----------------------------------------------------------------------- */
  boutonConnexion.addEventListener("click", () => {

    if (!champsRemplis()) return;

    afficherMessage("Connexion en cours…");
    boutonConnexion.disabled = true;

    // À COMPLETER : appelez la fonction de connexion vue dans les notes.
    signInWithEmailAndPassword(auth, courriel.value.trim(), motdepasse.value)
      .then((identifiants) => {
        // onAuthStateChanged s'occupe déjà de changer d'écran :
        // rien à faire ici, sinon pour le journal.
        console.log("Connecté :", identifiants.user.email);
      })
      .catch((erreur) => {
        console.error(erreur);
        afficherMessage(traduire(erreur.code), "erreur");
      })
      .finally(() => {
        boutonConnexion.disabled = false;
      });
  });


  /* -----------------------------------------------------------------------
     INSCRIPTION

     Exactement la même chose que la connexion, à une fonction près.
  ----------------------------------------------------------------------- */
  boutonInscription.addEventListener("click", () => {

    if (!champsRemplis()) return;

    afficherMessage("Création du compte…");
    boutonInscription.disabled = true;

    // PETIT BLOCK À COMPLETER : passez à createUserWithEmailAndPassword les
    // arguments attendus (même signature que la connexion — voir les notes).
    createUserWithEmailAndPassword(auth, courriel.value.trim(), motdepasse.value)
      .then((identifiants) => {
        // Firebase connecte automatiquement le nouvel utilisateur.
        console.log("Compte créé :", identifiants.user.email);
      })
      .catch((erreur) => {
        console.error(erreur);
        afficherMessage(traduire(erreur.code), "erreur");
      })
      .finally(() => {
        boutonInscription.disabled = false;
      });
  });


  /* -----------------------------------------------------------------------
     CONNEXION GOOGLE
  ----------------------------------------------------------------------- */
  boutonGoogle.addEventListener("click", () => {

    afficherMessage("Connexion en cours…");
    boutonGoogle.disabled = true;

    const fournisseurGoogle = new GoogleAuthProvider();

    signInWithPopup(auth, fournisseurGoogle)
      .then((identifiants) => {
        console.log("Connecté :", identifiants.user.email);
      })
      .catch((erreur) => {
        console.error(erreur);
        afficherMessage(traduire(erreur.code), "erreur");
      })
      .finally(() => {
        boutonGoogle.disabled = false;
      });
  });


  /* -----------------------------------------------------------------------
     DÉCONNEXION

     Aucune information requise : on passe simplement l'objet auth.
  ----------------------------------------------------------------------- */
  boutonDeconnexion.addEventListener("click", () => {

    // À COMPLETER : que faut-il passer à signOut ? (section « Déconnexion » des notes)
    signOut(auth)
      .then(() => {
        console.log("Déconnecté");
        afficherMessage("");
      })
      .catch((erreur) => {
        console.error(erreur);
      });
  });


  // Confort : la touche Entrée dans le mot de passe lance la connexion.
  motdepasse.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Enter") boutonConnexion.click();
  });


  /* -----------------------------------------------------------------------
     FICHE D'AUTOÉVALUATION — un document par élève, indexé sur son uid :

       { photo, nom, da, programme, trimestre,          ← profil, partagé
         evaluations: { <idCours>: { cours, groupe, assiduite, … } },
         misAJour }

     La fiche vit en mémoire (donnees); le formulaire n'affiche que le
     profil et le cours choisi. Changer d'onglet ne perd rien : capturer()
     range le formulaire en mémoire avant chaque changement.
  ----------------------------------------------------------------------- */
  const PROFIL = ["photo", "nom", "da", "programme", "trimestre"];
  let donnees = { evaluations: {} };
  let coursActuel = null;

  function referenceFiche(uid) {
    return doc(db, "fiches", uid);
  }

  function chargerFiche(uid) {
    viderFiche();
    ficheMessage.textContent = "";
    getDoc(referenceFiche(uid)).then((instantane) => {
      if (!instantane.exists()) return;
      donnees = migrer(instantane.data());
      coursActuel = Object.keys(donnees.evaluations)[0] ?? null;
      afficherCours();
      afficherMiseAJour(donnees.misAJour);
    });
  }

  function viderFiche() {
    donnees = { evaluations: {} };
    coursActuel = null;
    afficherCours();
    afficherMiseAJour();
  }

  // Ancien format (une seule fiche, tout à plat) : ses réponses deviennent le premier cours.
  function migrer(ancien) {
    if (ancien.evaluations) return ancien;
    const nouvelle = { evaluations: {}, misAJour: ancien.misAJour };
    const evaluation = {};
    for (const [cle, valeur] of Object.entries(ancien)) {
      if (PROFIL.includes(cle)) nouvelle[cle] = valeur;
      else if (cle !== "misAJour") evaluation[cle] = valeur;
    }
    if (Object.keys(evaluation).length) nouvelle.evaluations[crypto.randomUUID()] = evaluation;
    return nouvelle;
  }

  // Formulaire → mémoire. Les champs de la zone désactivée (aucun cours) sont absents de FormData.
  function capturer() {
    const evaluation = {};
    for (const [cle, valeur] of new FormData(fiche)) {
      if (PROFIL.includes(cle)) donnees[cle] = valeur.trim();
      else evaluation[cle] = valeur.trim();
    }
    if (coursActuel) donnees.evaluations[coursActuel] = evaluation;
  }

  // Mémoire → formulaire : le profil + l'évaluation du cours choisi.
  function afficherCours() {
    fiche.reset();
    // reset() ne vide pas les champs cachés : sans ça, le prochain
    // utilisateur verrait la photo du précédent.
    fiche.elements.photo.value = "";
    const { evaluations, ...profil } = donnees;
    // Chaque clé remplit le champ du même name; pour un groupe radio, .value coche le bon bouton.
    for (const [cle, valeur] of Object.entries({ ...profil, ...evaluations[coursActuel] })) {
      const champ = fiche.elements[cle];
      if (!champ) continue;
      if (champ.type === "checkbox") champ.checked = Boolean(valeur);
      else champ.value = valeur;
    }
    apercuPhoto.src = fiche.elements.photo.value || "photo.png";

    zoneCours.hidden = zoneCours.disabled = !coursActuel;
    boutonRetirerCours.hidden = !coursActuel;
    aucunCours.hidden = Boolean(coursActuel);

    onglets.replaceChildren(...Object.entries(evaluations).map(([id, evaluation]) => {
      const onglet = document.createElement("button");
      onglet.type = "button";
      onglet.className = "onglet";
      onglet.textContent = evaluation.cours || "Sans titre";
      onglet.setAttribute("aria-pressed", id === coursActuel);
      onglet.addEventListener("click", () => {
        capturer();
        coursActuel = id;
        afficherCours();
      });
      return onglet;
    }));
    rafraichir();
  }

  function ajouterCours() {
    const nom = nouveauCours.value.trim();
    if (!nom) return nouveauCours.focus();
    capturer();
    coursActuel = crypto.randomUUID();
    donnees.evaluations[coursActuel] = { cours: nom };
    nouveauCours.value = "";
    afficherCours();
    ficheMessage.textContent = "Cours ajouté. Pense à enregistrer.";
  }

  boutonAjouterCours.addEventListener("click", ajouterCours);
  // Entrée dans ce champ enverrait le formulaire : on ajoute le cours à la place.
  nouveauCours.addEventListener("keydown", (evenement) => {
    if (evenement.key !== "Enter") return;
    evenement.preventDefault();
    ajouterCours();
  });

  boutonRetirerCours.addEventListener("click", () => {
    if (!confirm("Retirer ce cours et son évaluation ?")) return;
    capturer();
    delete donnees.evaluations[coursActuel];
    coursActuel = Object.keys(donnees.evaluations)[0] ?? null;
    afficherCours();
    enregistrer("Cours retiré.");
  });

  // Les changements faits par l'élève; ceux faits par le code appellent rafraichir() eux-mêmes.
  fiche.addEventListener("input", (evenement) => {
    // Renommer le cours renomme son onglet.
    if (evenement.target.name === "cours") {
      onglets.querySelector('[aria-pressed="true"]').textContent = evenement.target.value || "Sans titre";
    }
    rafraichir();
  });

  /* -----------------------------------------------------------------------
     PHOTO DE PROFIL — le fichier va dans Supabase Storage (bucket « photos »),
     au chemin = uid. Firestore ne garde que l'URL publique, dans le champ photo.
  ----------------------------------------------------------------------- */
  fichierPhoto.addEventListener("change", async () => {
    const fichier = fichierPhoto.files[0];
    if (!fichier) return;

    const chemin = auth.currentUser.uid;   // une photo par utilisateur, écrasée à chaque envoi
    ficheMessage.textContent = "Envoi de la photo…";

    const { error } = await supabase.storage.from("photos")
      .upload(chemin, fichier, { upsert: true, contentType: fichier.type });
    if (error) {
      console.error(error);
      ficheMessage.textContent = "Erreur lors de l'envoi de la photo.";
      return;
    }

    const { data } = supabase.storage.from("photos").getPublicUrl(chemin);
    const url = data.publicUrl + "?t=" + Date.now();   // évite l'ancienne image en cache

    fiche.elements.photo.value = url;
    apercuPhoto.src = url;
    donnees.photo = url;
    await setDoc(referenceFiche(chemin), { photo: url }, { merge: true });
    ficheMessage.textContent = "Photo enregistrée.";
  });

  // "submit" plutôt que "click" : le navigateur vérifie d'abord les champs required.
  fiche.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    capturer();
    enregistrer("Fiche enregistrée.");
  });

  // Écrit toute la fiche (profil + tous les cours) d'un coup.
  function enregistrer(texte) {
    donnees.misAJour = new Date().toISOString();
    setDoc(referenceFiche(auth.currentUser.uid), donnees)
      .then(() => {
        ficheMessage.textContent = texte;
        afficherMiseAJour(donnees.misAJour);
      })
      .catch((erreur) => {
        console.error(erreur);
        ficheMessage.textContent = "Erreur lors de l'enregistrement.";
      });
  }

  boutonFicheSupprimer.addEventListener("click", () => {
    supabase.storage.from("photos").remove([auth.currentUser.uid]);
    deleteDoc(referenceFiche(auth.currentUser.uid))
      .then(() => {
        viderFiche();
        ficheMessage.textContent = "Fiche supprimée.";
      })
      .catch((erreur) => console.error(erreur));
  });


  /* -----------------------------------------------------------------------
     NOTIFICATIONS (Firebase Cloud Messaging)

     Page ouverte         → onMessage() affiche le message dans la bannière.
     Page en arrière-plan → firebase-messaging-sw.js affiche une notification
                            système.
     L'émetteur est la console Firebase (Messaging) : aucune clé serveur ne
     doit se trouver dans le code client. Le jeton reste visible dans la
     console (F12) pour les messages de test.
  ----------------------------------------------------------------------- */
  // getMessaging() lève une erreur si le navigateur ne supporte pas FCM :
  // on masque alors simplement l'invitation, sans bloquer le reste de la page.
  let messaging = null;
  try {
    messaging = getMessaging();
    // Écouteur posé une seule fois, dès le chargement : si la page est visible,
    // FCM lui livre le message; sans écouteur, le message serait perdu.
    onMessage(messaging, (charge) => {
      console.log("Message FCM (page ouverte) :", charge);
      afficherBanniere(charge.notification?.title ?? "Nouveau message", charge.notification?.body ?? "");
    });
  } catch (erreur) {
    console.error(erreur);
    invitationNotif.hidden = true;
  }

  async function activerNotifications() {
    try {
      // Le service worker doit être à la racine du site pour couvrir toute la page.
      await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      // register() rend la main avant que le service worker soit actif; sans
      // attendre « ready », getToken échoue à la première visite
      // (« Subscription failed - no active Service Worker »).
      const enregistrement = await navigator.serviceWorker.ready;
      const jeton = await getToken(messaging, { vapidKey, serviceWorkerRegistration: enregistrement });
      console.log("Jeton FCM :", jeton);
      invitationNotif.hidden = true;
    } catch (erreur) {
      console.error(erreur);
      afficherBanniere("Notifications indisponibles", erreur.message);
    }
  }

  boutonNotifications.addEventListener("click", async () => {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      afficherBanniere("Notifications refusées", "Autorise-les dans les paramètres du navigateur pour les recevoir.");
      return;
    }
    activerNotifications();
  });

  // Permission déjà donnée lors d'une visite précédente : on réactive en silence.
  if (messaging && Notification.permission === "granted") activerNotifications();

  document.getElementById("banniere-fermer").addEventListener("click", () => {
    banniere.hidden = true;
  });
}

/* =========================================================================
   Fonctions utilitaires
   ========================================================================= */

function champsRemplis() {
  if (courriel.value.trim() === "" || motdepasse.value === "") {
    afficherMessage("Remplissez les deux champs.", "erreur");
    return false;
  }
  return true;
}

/* -------------------------------------------------------------------------
   Affichage calculé de la fiche : moyennes des grilles, valeur des
   curseurs et pourcentage rempli. Rien de tout ça n'est enregistré.
------------------------------------------------------------------------- */
function rafraichir() {
  for (const section of fiche.querySelectorAll(".section:has(.grille)")) {
    const notes = [...section.querySelectorAll("input:checked")].map((b) => Number(b.value));
    section.querySelector(".moyenne output").textContent = notes.length
      ? (notes.reduce((a, b) => a + b) / notes.length).toFixed(1) + " / 4"
      : "—";
  }

  for (const curseur of fiche.querySelectorAll('input[type="range"]')) {
    curseur.labels[0].querySelector("output").textContent = curseur.value;
  }

  // Un curseur a toujours une valeur : on ne le compte pas.
  const noms = new Set([...fiche.elements]
    .filter((c) => c.name && c.type !== "hidden" && c.type !== "range" && !c.matches(":disabled"))
    .map((c) => c.name));
  // Pour un groupe radio, fiche.elements[nom].value vaut "" si rien n'est coché.
  const remplis = [...noms].filter((nom) => {
    const champ = fiche.elements[nom];
    return champ.type === "checkbox" ? champ.checked : champ.value.trim() !== "";
  }).length;
  const pct = Math.round(100 * remplis / noms.size);
  progression.value = pct;
  pourcentage.textContent = pct + " % rempli";
}

function afficherMiseAJour(iso) {
  miseAJour.textContent = iso
    ? "Dernière mise à jour : " + new Date(iso).toLocaleString("fr-CA", { dateStyle: "long", timeStyle: "short" })
    : "";
}

// Reste affichée jusqu'à ce que l'élève la ferme : un message arrivé
// pendant qu'il regarde ailleurs n'est pas perdu.
function afficherBanniere(titre, texte) {
  banniereTitre.textContent = titre;
  banniereTexte.textContent = texte;
  banniere.hidden = false;
}

function afficherMessage(texte, type) {
  message.textContent = texte;
  message.className = "message" + (type ? " " + type : "");
}


/* -------------------------------------------------------------------------
   Firebase renvoie des codes d'erreur en anglais, du type
   "auth/invalid-credential". On les traduit pour l'utilisateur.

   Le code complet reste visible dans la console (F12) pour le débogage.
------------------------------------------------------------------------- */
function traduire(code) {
  const messages = {
    "auth/invalid-email":         "Cette adresse courriel n'est pas valide.",
    "auth/invalid-credential":    "Courriel ou mot de passe incorrect.",
    "auth/wrong-password":        "Courriel ou mot de passe incorrect.",
    "auth/user-not-found":        "Aucun compte ne correspond à ce courriel.",
    "auth/email-already-in-use":  "Un compte existe déjà avec ce courriel.",
    "auth/weak-password":         "Le mot de passe doit faire au moins 6 caractères.",
    "auth/too-many-requests":     "Trop de tentatives. Réessayez dans quelques minutes.",
    "auth/network-request-failed":"Connexion au réseau impossible.",
    "auth/popup-closed-by-user":  "Fenêtre Google fermée avant la fin de la connexion.",
    "auth/operation-not-allowed": "Le fournisseur « Adresse e-mail/Mot de passe » "
                                + "n'est pas activé dans la console Firebase.",
  };

  return messages[code] || ("Erreur : " + code);
}
