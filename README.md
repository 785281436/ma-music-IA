# 🎵 Application Musicale Deezer

Une application web moderne et responsive pour découvrir et écouter de la musique en utilisant l'API Deezer.

## ✨ Fonctionnalités

- **🔍 Recherche avancée** : Recherchez des chansons, artistes et albums
- **🎧 Lecteur audio intégré** : Écoutez des extraits de 30 secondes
- **📱 Interface responsive** : Optimisée pour mobile, tablette et desktop
- **❤️ Système de favoris** : Sauvegardez vos chansons préférées
- **📋 Playlist personnalisée** : Créez et gérez votre playlist
- **🎨 Design moderne** : Interface élégante avec effets visuels
- **⚡ Navigation intuitive** : Navigation fluide entre les sections

## 🚀 Installation et Utilisation

### Prérequis
- Un navigateur web moderne (Chrome, Firefox, Safari, Edge)
- Connexion Internet

### Installation
1. Téléchargez tous les fichiers dans un dossier
2. Ouvrez `index.html` dans votre navigateur
3. L'application se lance automatiquement !

### Structure des fichiers
```
application-music/
├── index.html          # Structure HTML principale
├── styles.css          # Styles CSS et design responsive
├── script.js           # Logique JavaScript et intégration API
└── README.md           # Documentation
```

## 🎯 Guide d'utilisation

### Navigation
- **Accueil** : Découvrez des albums et artistes populaires
- **Recherche** : Utilisez la barre de recherche pour trouver du contenu
- **Ma Playlist** : Gérez vos chansons ajoutées
- **Favoris** : Consultez vos chansons préférées

### Recherche
1. Tapez votre recherche dans la barre en haut
2. Appuyez sur Entrée ou cliquez sur le bouton de recherche
3. Naviguez entre les onglets (Chansons, Artistes, Albums)

### Lecteur audio
- **Lecture/Pause** : Bouton central du lecteur
- **Précédent/Suivant** : Navigation dans la playlist
- **Barre de progression** : Cliquez pour naviguer dans la chanson
- **Contrôle du volume** : Utilisez le slider de volume

### Gestion des favoris et playlist
- **Ajouter aux favoris** : Cliquez sur l'icône cœur
- **Ajouter à la playlist** : Cliquez sur l'icône plus
- **Lecture automatique** : Les chansons s'enchaînent automatiquement

## 🛠️ Technologies utilisées

- **HTML5** : Structure sémantique
- **CSS3** : Styles modernes avec Flexbox et Grid
- **JavaScript ES6+** : Logique applicative
- **API Deezer** : Données musicales
- **Font Awesome** : Icônes vectorielles

## 📱 Compatibilité

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile (iOS Safari, Chrome Mobile)

## 🎨 Fonctionnalités du design

- **Design glassmorphism** : Effets de transparence et flou
- **Animations fluides** : Transitions CSS et animations JavaScript
- **Thème sombre** : Interface élégante avec dégradés
- **Responsive design** : Adaptation automatique à tous les écrans
- **Typographie moderne** : Police Segoe UI pour une lisibilité optimale

## 🔧 Personnalisation

### Modifier les couleurs
Éditez les variables CSS dans `styles.css` :
```css
:root {
    --primary-color: #667eea;
    --secondary-color: #764ba2;
    --accent-color: #ff6b6b;
}
```

### Ajouter des fonctionnalités
Le code est modulaire et facilement extensible. Consultez la classe `MusicApp` dans `script.js` pour ajouter de nouvelles fonctionnalités.

## 🐛 Résolution de problèmes

### L'audio ne se lance pas
- Vérifiez que votre navigateur autorise la lecture audio
- Certains navigateurs bloquent la lecture automatique

### La recherche ne fonctionne pas
- **Problème CORS résolu** : L'application utilise maintenant plusieurs proxies CORS pour contourner les restrictions
- Si un proxy ne fonctionne pas, l'application essaie automatiquement les autres
- Vérifiez votre connexion Internet
- L'API Deezer peut être temporairement indisponible

### Problèmes d'affichage
- Videz le cache de votre navigateur
- Vérifiez que JavaScript est activé

### Test de l'application
- Ouvrez `test.html` dans votre navigateur pour diagnostiquer les problèmes
- Le fichier de test vérifie la connectivité API, les proxies CORS et les fonctionnalités

## 📄 Licence

Ce projet est open source et disponible sous licence MIT.

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
- Signaler des bugs
- Proposer des améliorations
- Ajouter de nouvelles fonctionnalités

## 📞 Support

Pour toute question ou problème, consultez la documentation de l'API Deezer : https://developers.deezer.com/

---

**Note** : Cette application utilise l'API publique de Deezer. Les extraits audio sont limités à 30 secondes pour les utilisateurs non connectés. Pour une expérience complète, connectez-vous à votre compte Deezer.
