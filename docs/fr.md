# Google Photos

Affichez vos photos Google Photos en diaporama sur le tableau de bord de Gladys.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Google Photos** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

L'intégration dialogue avec Google Photos via le cloud, avec vos propres identifiants Google :

1. Dans la [console Google Cloud](https://console.cloud.google.com/apis/library/photoslibrary.googleapis.com), créez un projet, activez l'**API Photos Library** et créez un client OAuth.
2. Obtenez un jeton de rafraîchissement pour le scope `photoslibrary.readonly`.
3. Dans l'onglet **Configuration**, renseignez l'identifiant client, le secret client et le jeton de rafraîchissement. Facultatif : l'identifiant d'un album (vide = toute la photothèque), l'intervalle entre deux photos (minutes) et l'ordre aléatoire.
4. Enregistrez, puis cliquez sur **Tester la connexion** : le nombre de photos trouvées s'affiche.

Remarque : Google limite ce que l'API Library peut lire pour les applications récentes. Si aucune photo n'est trouvée, vérifiez le scope et les réglages de votre projet Google Cloud.

## Utilisation

- Un appareil **Google Photos** (type caméra) apparaît dans Gladys : son image est la photo courante. Le diaporama avance à chaque intervalle.
- Ajoutez le widget **Diaporama photo** à un tableau de bord pour voir les photos, avec un bouton **Photo suivante**.

## Scènes et tableaux de bord

- Déclencheur **Photo changée** : se déclenche à chaque passage automatique à une nouvelle photo. Filtre sur le nom du fichier ; les variables `filename` et `creation_time` sont disponibles dans la scène.
- Action **Afficher la photo suivante** : fait avancer le diaporama tout de suite et renvoie `filename` et `creation_time`.
- Widget **Diaporama photo** : photo courante, nom du fichier et bouton **Photo suivante**.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-google-photos/issues).
