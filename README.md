# Chalet Jaïa — Site vitrine

Site vitrine pour la location du Chalet Jaïa à Gérardmer (Vosges). Construit avec Next.js 16, Tailwind CSS 4 et déployé sur Vercel.

## Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS 4**
- **Resend** — envoi des emails du formulaire de contact
- **Stripe** — socle serveur prêt pour l'intégration des paiements
- **Lucide React** — icônes

## Pages

| Français | Anglais | Description |
|---|---|---|
| `/` | `/en` | Accueil |
| `/chalet` | `/en/chalet` | Présentation du chalet |
| `/galerie` | `/en/gallery` | Galerie photos |
| `/tarifs` | `/en/rates` | Tarifs par saison |
| `/localisation` | `/en/location` | Accès et carte |
| `/contact` | `/en/contact` | Formulaire de contact |
| `/mentions-legales` | `/en/legal-notice` | Mentions légales |
| `/politique-confidentialite` | `/en/privacy-policy` | Confidentialité |

## Installation

```bash
npm install
```

Créer un fichier `.env.local` à la racine :

```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
CONTACT_EMAIL=email-du-proprietaire@example.com
RESEND_FROM_EMAIL=Chalet Jaïa <onboarding@resend.dev>
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxx
```

La clé Stripe se récupère dans le [tableau de bord Stripe](https://dashboard.stripe.com/apikeys). Utiliser la clé de test (`sk_test_...`) pendant le développement et la conserver uniquement côté serveur. Le SDK est disponible via `getStripe()` dans `src/lib/stripe.ts`. Le parcours de réservation, la création des paiements et le traitement des webhooks restent à définir avant d'activer les encaissements.

Lancer le serveur de développement :

```bash
npm run dev
```

Tant que le domaine du chalet n'est pas acheté et vérifié dans Resend, utilisez l'adresse de test `onboarding@resend.dev` pour `RESEND_FROM_EMAIL`. Resend limite alors les envois aux adresses autorisées sur le compte. Une fois le domaine acheté, ajoutez-le et vérifiez-le dans Resend, configurez ses DNS, puis définissez une adresse d'expédition sur ce domaine. `CONTACT_EMAIL` doit être une adresse existante du propriétaire.

## Déploiement (Netlify)

1. Pusher sur GitHub
2. Importer le projet sur [netlify.com](https://www.netlify.com/)
3. Ajouter les variables d'environnement dans la configuration du projet :
   - `RESEND_API_KEY`
   - `CONTACT_EMAIL`
   - `RESEND_FROM_EMAIL`
   - `STRIPE_SECRET_KEY` (uniquement lorsque le parcours de paiement sera activé)
4. Redéployer

## Mettre à jour le contenu

### Textes
Les textes sont en haut de chaque composant (`src/components/page/` et `src/components/section/`), dans un objet `TEXTS` avec une partie `fr` et une partie `en` — facile à modifier sans toucher au HTML. Penser à modifier les deux langues.

Les titres et descriptions pour Google sont dans les fichiers `page.tsx` de `src/app/(fr)/` et `src/app/en/`. Les pages légales anglaises sont traduites à part, dans `src/app/en/legal-notice/` et `src/app/en/privacy-policy/`.

Les textes de tarifs saisis dans l'admin (noms de saisons, périodes, suppléments) sont en français. Leur traduction est dans `src/lib/translatePricing.ts` : un texte absent de cette liste reste en français sur la version anglaise. Changer seulement un prix ne demande rien.

### Photos
Remplacer les images dans `public/images/chalet/`. Idéalement en **WebP**, compressées à moins de 200 KB par image.

### Domaine
Quand le domaine est finalisé, mettre à jour :
- `SITE_URL` dans `src/lib/seo.ts`
- Vérifier le domaine dans Resend, configurer ses enregistrements DNS et mettre à jour `RESEND_FROM_EMAIL` dans les variables d'environnement

## Structure

```
src/
├── app/
│   ├── (fr)/             # Pages françaises et espace propriétaire (/admin)
│   ├── en/               # Pages anglaises
│   ├── api/              # Contact, calendriers, admin
│   └── global-not-found.tsx  # Page 404
├── components/
│   ├── layout/           # Structure commune, Navbar, Footer
│   ├── page/             # Contenu des pages, commun aux deux langues
│   └── section/          # Composants de sections
├── lib/
│   ├── i18n.ts           # Langues du site
│   └── routes.ts         # Adresses FR / EN et liens de navigation
└── styles/
    └── globals.css       # Classes utilitaires Tailwind
```


## Demo

[Voir le site en live](https://chalet-jaia-preview.vercel.app/)

<img width="1903" height="933" alt="DemoChaletJaia" src="https://github.com/user-attachments/assets/a1694840-c8b8-4468-ace5-f636885a37c2" />
<img width="1900" height="950" alt="DemoChaletJaia2" src="https://github.com/user-attachments/assets/57958b77-d620-4e3c-bbb3-b4721812af72" />
