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

import init, { configurationManquante, supabase } from "./common/init.js";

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
     FICHE D'AUTOÉVALUATION — une fiche par utilisateur, indexée sur son uid.
  ----------------------------------------------------------------------- */
  function referenceFiche(uid) {
    return doc(db, "fiches", uid);
  }

  function chargerFiche(uid) {
    viderFiche();
    getDoc(referenceFiche(uid)).then((instantane) => {
      if (!instantane.exists()) return;
      // Chaque clé du document remplit le champ du même name.
      // Pour un groupe de boutons radio, .value coche le bon bouton.
      for (const [cle, valeur] of Object.entries(instantane.data())) {
        const champ = fiche.elements[cle];
        if (!champ) continue;
        if (champ.type === "checkbox") champ.checked = Boolean(valeur);
        else champ.value = valeur;
      }
      apercuPhoto.src = fiche.elements.photo.value || "photo.png";
    });
  }

  function viderFiche() {
    fiche.reset();
    // reset() ne vide pas les champs cachés : sans ça, le prochain
    // utilisateur verrait la photo du précédent.
    fiche.elements.photo.value = "";
    apercuPhoto.src = "photo.png";
    ficheMessage.textContent = "";
  }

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
    await setDoc(referenceFiche(chemin), { photo: url }, { merge: true });
    ficheMessage.textContent = "Photo enregistrée.";
  });

  // "submit" plutôt que "click" : le navigateur vérifie d'abord les champs required.
  fiche.addEventListener("submit", (evenement) => {
    evenement.preventDefault();

    const donnees = Object.fromEntries(new FormData(fiche));
    for (const cle in donnees) donnees[cle] = donnees[cle].trim();

    setDoc(referenceFiche(auth.currentUser.uid), donnees)
      .then(() => { ficheMessage.textContent = "Fiche enregistrée."; })
      .catch((erreur) => {
        console.error(erreur);
        ficheMessage.textContent = "Erreur lors de l'enregistrement.";
      });
  });

  boutonFicheSupprimer.addEventListener("click", () => {
    supabase.storage.from("photos").remove([auth.currentUser.uid]);
    deleteDoc(referenceFiche(auth.currentUser.uid))
      .then(() => {
        viderFiche();
        ficheMessage.textContent = "Fiche supprimée.";
      })
      .catch((erreur) => console.error(erreur));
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
