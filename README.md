# Fiche d'autoévaluation

Application Web permettant à chaque élève de remplir, enregistrer, modifier et supprimer sa fiche d'autoévaluation de fin de session.
Firebase (Authentication, Firestore, Hosting) + Supabase Storage pour les photos.

- **Application en ligne :** https://lab3-5a826.web.app (ou https://lab3-5a826.firebaseapp.com)
- **Guide de conception et d'utilisation :** [`guide/Guide-Fiche-autoevaluation.pdf`](guide/Guide-Fiche-autoevaluation.pdf) (source : `guide/guide.html`)
- **Code :** dossier [`connexion/`](connexion/)

## Démarrage rapide

```bash
npm install -g firebase-tools
firebase login
cd connexion
firebase serve --only hosting   # http://localhost:5000
firebase deploy                 # mise en ligne
```

Équipe : Nicolas, Jad, Olek — cours d'infonuagique.
