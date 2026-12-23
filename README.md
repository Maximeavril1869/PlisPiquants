# PlisPiquants

Devine combien de plis tu vas gagner. Chaque erreur pique.

Application web (PWA) pour iPhone et iPad : jeu de plis à paris, une contrainte par manche. Mécanique inspirée de Pili Pili (ATM Gaming) ; nom, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur**, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Écarts avec le jeu d'origine

- Les 18 effets de contrainte viennent du livret ; le nombre de cartes associé à chacune des 40 cartes Mission n'est pas publié, il a été fixé ici.
- Le joker vaut 0 ou 56 au choix ; les valeurs intermédiaires du livret ne sont pas proposées.
- Fin à 6 ou 7 piments au choix : les sources officielles se contredisent.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/moteur.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
