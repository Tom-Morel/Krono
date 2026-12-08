# Krono

Application web full-stack développée avec **Angular 22** (frontend) et **ASP.NET Core / .NET 10** (backend).

## Ce qui a été réalisé

### 1. Structure générale & Navigation
- **Mise en page principale** (`Krono/krono.client/src/app/app.html`) articulée autour d'un en-tête (`app-header`), d'une zone de contenu dynamique (`<router-outlet />`) et d'une barre de navigation en pied de page (`app-footer`).
- **En-tête (`app-header`)** : affiche le logo (`/images/Logo.png`), le titre **Krono** et un bouton **Paramètres** ouvrant une fenêtre modale (squelette de popup).
- **Pied de page (`app-footer`)** : barre de navigation permettant d'accéder aux différentes pages de l'application.
- **Routage (`app-routing-module.ts`)** :
  - `/` : Page d'accueil (`HomePage`)
  - `/login_page` : Page de connexion (`LoginPage`)
  - `/add_activity` : Ajout d'une activité (`AddActivity`)
  - `/activities` : Liste des activités (`Activities`)
  - `**` : Redirection vers l'accueil

### 2. Tableau de bord Météo (Page d'accueil)
La page d'accueil (`HomePage`) embarque le composant `app-weather` connecté aux APIs publiques **Open-Meteo** via `WeatherService` (`Krono/krono.client/src/app/services/weather.ts`) :
- **Géocodage & recherche de ville** : recherche par nom de ville (ex. `Rouen` chargée par défaut au démarrage) via `geocoding-api.open-meteo.com`, avec bouton d'actualisation.
- **Météo actuelle** : affichage de la température courante, de l'icône et du libellé météo (traduits depuis le code WMO via `getWeatherInfo` dans `app/utils/weather-code.ts`), ainsi que les températures min/max et la probabilité de pluie du jour.
- **Prévisions heure par heure** : bandeau des prochaines 24 heures (à partir de l'heure courante, libellé `Maint.` pour l'heure actuelle) avec température et risque de précipitations.
- **Prévisions sur 7 jours** : section rétractable affichant chaque jour avec icône, probabilité de pluie et barre visuelle de plage de températures min/max.

### 3. Pages en attente d'implémentation (squelettes)
Les pages suivantes sont créées et routées, mais leur contenu reste à développer :
- `login-page` : page de connexion (template vide).
- `add-activity` : formulaire d'ajout d'activité (placeholder Angular).
- `activities` : consultation des activités (placeholder Angular).

### 4. Backend (`Krono.Server`)
- Projet **ASP.NET Core (.NET 10)** configuré avec `Microsoft.AspNetCore.SpaProxy` pour servir et lancer automatiquement le client Angular (`https://localhost:63976`) en développement.
- Support OpenAPI activé en environnement `Development`.
- Contient actuellement le contrôleur modèle `WeatherForecastController` (`/weatherforecast`), proxifié dans `krono.client/src/proxy.conf.js`.

---

## Structure du projet

```text
Krono/
├── Krono.slnx                  # Solution Visual Studio
├── Krono.Server/               # Backend ASP.NET Core (.NET 10)
│   ├── Controllers/
│   ├── Properties/
│   ├── Program.cs
│   └── Krono.Server.csproj
└── krono.client/               # Frontend Angular 22
    ├── public/images/
    ├── src/app/
    │   ├── components/         # header, footer, weather
    │   ├── models/             # Interfaces TypeScript (weather.ts)
    │   ├── pages/              # home-page, login-page, add-activity, activities
    │   ├── services/           # WeatherService (appels Open-Meteo)
    │   └── utils/              # Mapping des codes météo (weather-code.ts)
    ├── angular.json
    └── package.json
```

---

## Lancer le projet en local

### Prérequis
- [.NET 10 SDK](https://dotnet.microsoft.com/)
- [Node.js et npm](https://nodejs.org/)

### Démarrage complet (Backend + Frontend via SpaProxy)
Vous pouvez ouvrir `Krono/Krono.slnx` dans Visual Studio et démarrer `Krono.Server`, ou lancer en ligne de commande :

```powershell
cd Krono/Krono.Server
dotnet run
```

Le serveur démarre et lance automatiquement `npm start` dans `Krono/krono.client` via le SpaProxy.

### Démarrage du frontend Angular seul
```powershell
cd Krono/krono.client
npm install
npm start
```
