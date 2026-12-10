# Krono

Krono est une application de suivi d’activités sportives et de consultation météo. Le dépôt contient un client **Angular 22**, un backend **ASP.NET Core / .NET 10** et un projet mobile **Android basé sur Capacitor 9**.

## Fonctionnalités

### Météo
La page d’accueil affiche les conditions météo et les prévisions fournies par les API publiques [Open-Meteo](https://open-meteo.com/) :
- Recherche d’une ville (Rouen par défaut) et actualisation des données.
- Conditions actuelles, avec température, icône et description.
- Prévisions horaires pour les prochaines 24 heures.
- Prévisions quotidiennes sur 7 jours, dans une section repliable.
- Interface adaptée aux petits écrans.

Le service Angular effectue directement les appels aux API de géocodage et de prévisions Open-Meteo. Les descriptions et icônes sont associées aux codes météo WMO dans `Krono/krono.client/src/app/utils/weather-code.ts`.

### Suivi GPS et activités
La page `/add_activity` contient un suivi d’activité utilisant la géolocalisation du navigateur :
- Sports proposés : marche, course, vélo, natation et autre.
- Mesure de la distance, de la durée et estimation des calories à partir du poids et du sport sélectionné.
- Historique des activités, possibilité de supprimer une activité et export CSV.
- Poids et activités enregistrés localement dans le navigateur (`localStorage`), sans synchronisation avec un compte ou le backend.

Le suivi nécessite l’autorisation d’accès à la position. La géolocalisation est généralement disponible uniquement dans un contexte sécurisé (HTTPS ou `localhost`).

### Navigation et pages
Les routes définies dans `Krono/krono.client/src/app/app-routing-module.ts` sont :
- `/` : accueil et météo.
- `/add_activity` : suivi GPS et calories.
- `/activities` : page provisoire.
- `/login_page` : page provisoire de connexion.
- Toute route inconnue redirige vers l’accueil.

L’en-tête affiche le logo et un bouton Paramètres dont la fenêtre est encore un squelette. Le pied de page propose les liens de navigation.

## Technologies et structure

```text
.
├── .github/workflows/          # Déploiement GitHub Pages et build Android
├── android/                    # Projet Android Gradle / Capacitor
├── capacitor.config.json       # Configuration de l’application mobile
├── package.json                # Dépendances Capacitor
├── Krono/
│   ├── Krono.slnx
│   ├── Krono.Server/           # Backend ASP.NET Core (.NET 10)
│   │   ├── Controllers/        # WeatherForecastController (exemple)
│   │   └── Program.cs
│   └── krono.client/           # Client Angular 22
│       ├── public/images/      # Ressources web, dont le logo
│       └── src/app/
│           ├── components/     # En-tête, pied de page, météo et suivi GPS
│           ├── models/         # Modèles météo et activités GPS
│           ├── pages/          # Accueil, connexion, ajout et liste d’activités
│           ├── services/       # Services Open-Meteo et GPS
│           └── utils/          # Codes météo et calcul de distance
└── README.md
```

Le backend expose le contrôleur d’exemple `WeatherForecastController` et l’OpenAPI en environnement de développement. La météo et les activités décrites ci-dessus ne sont pas gérées par ce backend : les appels météo vont directement à Open-Meteo et les activités restent dans le stockage local du navigateur.

## Prérequis

- [Node.js et npm](https://nodejs.org/)
- [.NET 10 SDK](https://dotnet.microsoft.com/) pour lancer le backend
- Java/JDK et Android SDK pour compiler l’application Android

## Lancer le client Angular

```powershell
cd Krono/krono.client
npm ci
npm start
```

Pour compiler le client :

```powershell
cd Krono/krono.client
npm run build
```

### Lancer via le backend

Ouvrir `Krono/Krono.slnx` dans Visual Studio et démarrer `Krono.Server`, ou lancer :

```powershell
cd Krono/Krono.Server
dotnet run
```

En développement, le SpaProxy démarre le client Angular avec `npm start` sur `https://localhost:63976`.

## Compiler l’application Android

Depuis la racine du dépôt, après avoir installé les dépendances du client et construit celui-ci :

```powershell
cd Krono/krono.client
npm ci
npm run build
cd ..\..
npm ci
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```

L’APK debug est généré dans `android/app/build/outputs/apk/debug/app-debug.apk`. La configuration Capacitor (`capacitor.config.json`) utilise le build web situé dans `Krono/krono.client/dist/krono.client/browser`.

## Déploiement et tests

- `.github/workflows/deploy.yml` est configuré pour construire le client et le déployer sur GitHub Pages lors d’un push sur `main` ou d’un déclenchement manuel.
- `.github/workflows/build-apk.yml` est destiné à générer et publier un APK debug lors d’un push sur `main`.
- Le client propose `npm test` pour lancer les tests Angular.
