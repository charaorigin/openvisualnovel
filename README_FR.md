<p align="center">
  <a href="https://openvisualnovel.com/"><img src="assets/OVN-black.png" width="360" alt="OpenVN Logo"></a>
</p>

<h1 align="center">Open Visual Novel (OpenVN)</h1>

<p align="center">
  <a href="README.md">中文</a> · <a href="README_EN.md">English</a> · <a href="README_JP.md">日本語</a> · <a href="README_KO.md">한국어</a> · <strong>Français</strong>
</p>

<p align="center">
  Un moteur de visual novel pour le Web <strong>open source, complet et extensible</strong>
</p>

<p align="center">
  <img src="assets/OVN-banner-en.png" width="100%" alt="Bannière promotionnelle OpenVN">
</p>

OpenVN est un moteur de visual novel open source pour le Web. Écrivez les dialogues, les choix et les indications de mise en scène en texte brut, testez votre récit dans un navigateur et publiez-le sous forme de site statique. Le projet en est encore à ses débuts.

[Site officiel](https://openvisualnovel.com/) · [Documentation en chinois](https://openvisualnovel.com/docs/) · [Démo interactive](https://openvisualnovel.com/examples/) · [Démarrage rapide](https://openvisualnovel.com/docs/guide/quick-start.html) · [Scripts](https://openvisualnovel.com/docs/script/README.html) · [Développement](https://openvisualnovel.com/docs/guide/development.html) · [Publication](https://openvisualnovel.com/docs/guide/release.html)

## Captures de la démo *Lettres du phare* (灯塔来信)

Le dernier ferry vient de partir. Sur la jetée, Lin Xi vous tend une lettre que vous vous êtes écrite il y a dix ans. Allez-vous envoyer trois signaux lumineux au phare ou replier la lettre en bateau ? Cliquez sur une image pour l’agrandir.

<table>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/title.webp"><img src="assets/examples/title.webp" alt="Menu principal devant le phare et une boîte aux lettres rouge au crépuscule"></a><br>Écran titre</td>
    <td width="50%" align="center"><a href="assets/examples/pier.webp"><img src="assets/examples/pier.webp" alt="Lin Xi tend une lettre sur la jetée"></a><br>Dialogue sur la jetée</td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/choice.webp"><img src="assets/examples/choice.webp" alt="Envoyer trois signaux lumineux ou plier la lettre en bateau"></a><br>Choix du joueur</td>
    <td width="50%" align="center"><a href="assets/examples/post.webp"><img src="assets/examples/post.webp" alt="Deux indices à examiner parmi les trois proposés aux côtés de Ahe et Qiao Shan"></a><br>Enquête à l’ancienne poste</td>
  </tr>
</table>

## Points forts

- **Écriture interactive.** Créez des embranchements et mémorisez les décisions du joueur dans des variables pour adapter les dialogues suivants.
- **Mise en scène.** Combinez décors, personnages, transitions et sons. Utilisez les écrans intégrés de sauvegarde, de chargement, d’historique et de parcours du récit, ou personnalisez l’interface et la scène avec React et Pixi.
- **Intégration et publication.** Le parseur et le moteur peuvent s’utiliser séparément. Builder exporte des projets modifiables, des sites statiques, des lecteurs en un fichier HTML, des applications de bureau Electron et des applications Android.

## Démarrage rapide

Nous recommandons Node.js 24 LTS. Installez la CLI OpenVN globalement avec npm (une seule fois).

```sh
npm install -g @charaorigin/openvn
```

Créez un projet dans `my-story`, installez ses dépendances et lancez l’aperçu.

```sh
openvn init my-story
cd my-story
openvn install
openvn dev
```

Si le dossier courant est vide, vous pouvez remplacer les deux premières lignes par `openvn init .`.

Ouvrez l’adresse indiquée dans le terminal et cliquez sur **开始游戏** (Commencer) pour jouer à la démo en chinois. Le fichier `public/game/config.txt` contient les paramètres du jeu et une clé de sauvegarde propre au projet.

## Écrire une scène à deux branches

Cette version courte de la scène de la jetée utilise le décor et le personnage fournis avec le projet. Faites une copie de `public/game/scene/start.txt`, remplacez son contenu par le script ci-dessous et enregistrez-le en UTF-8. Relancez la partie après le rechargement automatique de la page.

```openvn
changeBg:pier.webp -next;
changeFigure:lin.webp -id=lin -next;
Lin Xi:Le phare est allumé. Comment vas-tu répondre ?;
setVar:flashes=0;
choose:Envoyer trois signaux avec la lampe:flash|Plier la lettre en bateau:fold -label=Comment répondre ?;
label:flash;
setVar:flashes=3;
jumpLabel:reply;
label:fold;
:La marée emporte le bateau en papier vers le phare.;
label:reply;
:Sur l’autre rive, une lumière clignote {flashes} fois en réponse. -when=flashes>0;
Lin Xi:Allez, on doit encore fermer la poste.;
end;
```

Si vous choisissez la lampe, le phare clignote **3 fois** en réponse. Si vous choisissez le bateau, vous le voyez dériver au gré de la marée. Les deux branches se rejoignent lorsque Lin Xi vous rappelle qu’il faut fermer la poste.

### Lire le script

Écrivez une instruction par ligne logique sous la forme `commande:contenu -paramètre=valeur -option;`. Les commandes sont sensibles à la casse. Le premier `;` non échappé termine l’instruction et le reste de la ligne sert de commentaire. Pour afficher un point-virgule, écrivez `\;`.

| Usage | Syntaxe et résultat |
| --- | --- |
| [Dialogue et narration](https://openvisualnovel.com/docs/script/say.html) | `Lin Xi:Allons-y.;` affiche le nom du personnage. `:La nuit tombe.;` l’efface. Sans deux-points, le personnage précédent garde la parole. |
| [Décors](https://openvisualnovel.com/docs/script/changeBg.html) et [personnages](https://openvisualnovel.com/docs/script/changeFigure.html) | `changeBg` charge le décor depuis `background/` et `changeFigure` le personnage depuis `figure/`. `-id=lin` nomme le calque du personnage. `-next` regroupe le changement de scène avec la ligne suivante. |
| [Choix](https://openvisualnovel.com/docs/script/choose.html) et [sauts](https://openvisualnovel.com/docs/script/jumpLabel.html) | Dans `choose`, séparez les paires `texte:cible` par une barre verticale. `-label` définit la question. `label` marque une destination. `jumpLabel:reply;` saute la branche du bateau. |
| [Variables](https://openvisualnovel.com/docs/script/setVar.html) et [conditions](https://openvisualnovel.com/docs/script/syntax.html) | `setVar` mémorise le nombre de signaux et `{flashes}` l’insère dans le texte. Avec `-when=flashes>0`, la phrase apparaît uniquement si le joueur a choisi la lampe. |
| [Scènes](https://openvisualnovel.com/docs/script/scenes.html) | `changeScene:post.txt;` ouvre la scène de la poste. Pour revenir à la scène initiale, utilisez `callScene` et `return;`. `end;` termine le récit. |

La [première leçon](https://openvisualnovel.com/docs/script/first-story.html) explique comment demander un nom et vérifier si le joueur peut acheter un billet. Consultez aussi les pages sur la [musique](https://openvisualnovel.com/docs/script/bgm.html), les [effets sonores](https://openvisualnovel.com/docs/script/playEffect.html) et les [transitions](https://openvisualnovel.com/docs/script/setTransition.html).

## Vérification et compilation

Arrêtez le serveur de développement avec Ctrl+C et exécutez ces commandes dans le dossier du projet.

```sh
openvn doctor
openvn inspect
openvn build
openvn preview
```

Testez les deux branches et déployez tout le contenu de `dist/` sur un hébergement statique en HTTPS. Pour les autres plateformes, consultez le [guide d’exportation](https://openvisualnovel.com/docs/builder/README.html).

## Contribuer

[Guide de contribution](CONTRIBUTING.md) · [Parseur](https://openvisualnovel.com/docs/parser/README.html) · [API du moteur](https://openvisualnovel.com/docs/engine/README.html) · [Modèle de lecteur](https://openvisualnovel.com/docs/openvn/README.html) · [Composants React](https://openvisualnovel.com/docs/react/README.html) · [Composants DOM](https://openvisualnovel.com/docs/ui/README.html)

## Remerciements

Un grand merci aux auteurs et aux contributeurs de [WebGAL](https://github.com/OpenWebGAL/WebGAL). La façon dont leur projet associe dialogues, mise en scène et embranchements en texte brut a inspiré la syntaxe des scripts et la mise en scène dans OpenVN.

## Sponsors

Merci à nos sponsors pour leur soutien à OpenVN.

- [**CharaGateway**](https://charagateway.com/) offre aux développeurs un accès par API à de grands modèles de langage et à des services de génération d’images, de vidéos, de sons et de modèles 3D.
- [**CharaStudio**](https://charastudio.net/) est une plateforme de création assistée par IA pour concevoir des personnages, structurer un récit, écrire des romans et réaliser des storyboards de bande dessinée.

## Licence

Le moteur est publié sous [MPL-2.0](LICENSE). Lors de la distribution, indiquez comment obtenir le code source correspondant couvert par la MPL, modifications comprises. Conservez les mentions de droits d’auteur et vérifiez séparément les licences des polices, des ressources et des composants tiers.
