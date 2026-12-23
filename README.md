# منصة الأستاذة أريج التعليمية

Plateforme d'apprentissage pour enfants, en arabe **ou** en français (un seul bouton en haut change tout le site).
Site statique (HTML, CSS, JavaScript), sans compilation ni base de données.

- `js/data.js` : lettres et premiers thèmes. Une ligne = un mot : image, français, arabe, phrase française, phrase arabe.
- `js/more.js` : autres thèmes, familles de thèmes (HUBS), nombres 0 à 100, histoires, devinettes.
- `js/screens.js` : les 30 écrans par lettre, les jeux des thèmes et des nombres.
- `js/fun.js` : coloriages, grand quiz, mémoire des champions.
- `js/games.js` : moteurs des jeux. `js/board.js` : tableau à lignes et tracé.
- `js/scene.js` : film de bienvenue, finale « أحسنتم يا أبطال », décors des histoires.
- `js/app.js` : pages, navigation, changement de langue (`tr(français, arabe)`).
- `img/` : illustrations Fluent Emoji de Microsoft (licence MIT). `fonts/` : polices libres (licence OFL).

Chaque envoi sur `main` met le site à jour sur Vercel. En local : `npx serve .`
