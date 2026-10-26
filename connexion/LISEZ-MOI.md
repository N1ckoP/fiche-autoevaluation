# Page de connexion — Firebase Authentication

Un formulaire courriel + mot de passe. Dès que la connexion réussit, la
page souhaite la bienvenue à l'utilisateur et affiche son courriel.

Elle gère aussi la création de compte et la déconnexion, et se souvient
de l'utilisateur après un rechargement.

---

## Le dossier

```
connexion/
├── public/
│   ├── index.html          les deux écrans : connexion et bienvenue
│   ├── style.css           l'apparence
│   ├── app.js              connexion, inscription, déconnexion
│   ├── common/
│   │   └── init.js         ★ initialise Firebase, retourne { auth }
│   ├── photo.png           avatar par défaut
│   └── photo-autre.png     avatar de rechange
├── firebase.json
└── LISEZ-MOI.md
```

`common/init.js` joue le même rôle que dans les notes de cours : une
fonction unique, réutilisée partout, qui initialise Firebase et retourne
l'objet `auth`.

---

## 1. Dans la console Firebase

1. **Créer un projet** (ou réutiliser celui d'un projet précédent).
2. Enregistrer une **application Web `</>`** et copier `firebaseConfig`.
3. Menu de gauche : **Créer → Authentication**, puis **Commencer**.
4. Choisir le fournisseur **Adresse e-mail/Mot de passe** et l'activer.

> L'étape 4 est celle qu'on oublie. Sans elle, toute tentative de
> connexion échoue avec `auth/operation-not-allowed`.

### Créer des comptes

Deux façons, comme pour les collections Firestore :

**Par la console** — onglet *Utilisateurs* → *Ajouter un utilisateur*.
Pratique pour préparer des comptes de démonstration avant le cours.

**Par la page** — le bouton « Créer un compte » appelle
`createUserWithEmailAndPassword`. L'utilisateur apparaît aussitôt dans
la console, et Firebase le connecte automatiquement.

---

## 2. Dans le dossier

Collez votre `firebaseConfig` dans **`public/common/init.js`**, à la
place des `À_REMPLACER`.

C'est le seul fichier à modifier.

---

## 3. Tester et déployer

```bash
cd connexion
npx firebase-tools serve       # http://localhost:5000
npx firebase-tools deploy
```

Le double-clic sur `index.html` ne fonctionne pas : `app.js` et
`init.js` sont des modules, bloqués sur `file://`.

---

## Comment ça marche

### Les quatre fonctions

| Fonction | Rôle |
|---|---|
| `signInWithEmailAndPassword(auth, courriel, mdp)` | Connexion |
| `createUserWithEmailAndPassword(auth, courriel, mdp)` | Inscription |
| `signOut(auth)` | Déconnexion |
| `onAuthStateChanged(auth, fonction)` | Savoir qui est connecté |

Les trois premières renvoient une promesse : `.then()` en cas de succès,
`.catch()` en cas d'échec.

### Une différence avec les notes de cours

Les notes utilisent `auth.currentUser` pour afficher un contenu
différent selon que l'utilisateur est connecté ou non. C'est correct,
mais cette propriété vaut `null` pendant la fraction de seconde où
Firebase restaure la session depuis le navigateur. Au tout premier
affichage, un utilisateur déjà connecté apparaîtrait donc comme
déconnecté.

`onAuthStateChanged` règle le problème : la fonction est appelée dès que
Firebase connaît la réponse, puis à chaque connexion et déconnexion.

C'est exactement le principe de `onSnapshot` pour Firestore : on écoute
au lieu de demander.

```js
onAuthStateChanged(auth, (utilisateur) => {
  if (utilisateur) {
    // connecté — utilisateur.email, utilisateur.uid
  } else {
    // personne
  }
});
```

Ce choix explique aussi le troisième écran, « Vérification de la
session… » : il occupe la place pendant cette fraction de seconde, au
lieu de faire clignoter le formulaire de connexion.

### Ce qui est disponible sur l'utilisateur

`utilisateur.email`, `utilisateur.uid` (son identifiant unique et
permanent), `utilisateur.displayName`, `utilisateur.metadata`.

L'`uid` est celui à retenir : c'est lui qui sert à relier des documents
Firestore à leur auteur, et à écrire des règles de sécurité du type
« chacun ne lit que ses propres données ».

---

## En cas de pépin

| Message | Cause |
|---|---|
| `auth/operation-not-allowed` | Le fournisseur e-mail/mot de passe n'est pas activé dans la console |
| `auth/invalid-credential` | Courriel ou mot de passe incorrect |
| `auth/email-already-in-use` | Ce compte existe déjà — utilisez « Se connecter » |
| `auth/weak-password` | Firebase exige au moins 6 caractères |
| `auth/too-many-requests` | Trop d'essais ratés ; Firebase bloque temporairement |
| La page reste sur « Vérification… » | `firebaseConfig` pas collé dans `common/init.js` |

`app.js` traduit ces codes en français à l'écran. Le code d'origine
reste visible dans la console du navigateur (**F12**).

---

## Pour aller plus loin

- Ajouter un fournisseur **Google** : un bouton, aucun mot de passe à
  gérer.
- Relier l'authentification au livre d'or : enregistrer
  `utilisateur.uid` dans chaque message, puis écrire une règle
  Firestore qui n'autorise la suppression qu'à son auteur.
- Bloquer l'accès à une page entière tant que personne n'est connecté.
