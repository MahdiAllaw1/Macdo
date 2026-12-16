# SHIFT! Atelier Assemblage V6

Simulateur mobile de montage de burgers, créé pour l’entraînement personnel. **Non officiel.** Les photographies originales des panneaux internes ne font **pas** partie de ce dépôt public.

## Mise à jour V6 : audit des panneaux photographiés

Base : ZIP V5 + 8 nouvelles photographies prises dans le restaurant (IMG_6862 à IMG_6869). Le dossier `AUDIT_RECETTES_V6.md` affiche la liste complète des 48 recettes et leurs ingrédients/doses configurés. `RECETTES_A_CONFIRMER.md` relève les ambiguïtés qu’aucune photo ne permet de résoudre avec certitude.

**Nouveaux produits** : McFish Mayo, P’tit Chicken, Big Mac Bacon, Big Arch, Beef Santa 1V/2V, Chicken Santa 1P/2P.

**Rectifications importantes** :
- Grand McWrap New York & Poulet Bacon : poulet pané x2, bacon x2, cheddar x1, tomates x2, Batavia, sauce CBO x2 selon le panneau ; le petit wrap a **un** poulet, **un demi-cheddar**, salade Mac, oignons frits, et sauce Ranch ou variation New York.
- Grand McWrap Veggie : quatre pièces veggie ; petits wraps veggie : deux pièces veggie.
- McFish existe en versions Mayo et Ketchup ; P’tit Chicken = poulet spécifique, Sauce McChicken x1, Salade Mac, pain Reg.
- Sauces « Maple » et « Big Arch » ajoutées ; Big Arch = steaks 4:1 x2, trois tranches de fromage clair, trois cornichons, salade, oignons, oignons frits et sauce Big Arch x2. La correspondance du fromage « cheddar blanc » avec l’Emmental utilisé par le simulateur reste à vérifier.
- Sauce McChicken et Moutarde x2 dans Fish New York ; ketchup x1 pour le 280 ; jalapeños x5 et quantités de cheddar distinguées entre Ultra Cheddar 1V et 2V.
- Les recettes Nagi Bao non visibles sur ces panneaux ont été retirées de la rotation, et leurs ingrédients orphelins retirés des menus pour ne pas enseigner une recette sans preuve locale.
- Les données du V5 sont sauvegardées dans `localStorage` avant migration. Seules les commandes ayant changé sont reproposées ; les autres réussites sont conservées.

**Règle essentielle demandée par l’équipier** : seul le choix du pain, les ingrédients et les quantités vérifiées comptent. La face de pose, l’ordre des ingrédients et l’emballage ne sont jamais notés. Si une dose est incertaine, le jeu exige l’ingrédient mais pas sa quantité exacte. Le Big Mac ne demande pas l’ajout séparé d’oignons, conformément à la consigne de l’utilisateur.

## Tester et publier sur GitHub Pages

Copie les fichiers du ZIP dans `C:\Users\user\Documents\shift-atelier-assemblage` sans toucher à `.git`, puis :

```bash
npm ci
npm test
npm run build
git add .
git commit -m "V6: audit photographed recipes and add missing products"
git push origin main
```

GitHub Actions : https://github.com/MahdiAllaw1/Macdo/actions

Jeu (après déploiement) : https://mahdiallaw1.github.io/Macdo/

La configuration Vite utilise `base: '/Macdo/'` pour le build et `base: '/'` en développement. La mise à jour du Service Worker peut demander de fermer/réouvrir l’onglet Firefox iPhone.

## Sources et limites

- 8 photos fournies par l’équipier, datées par l’utilisateur (hors du dépôt public).
- Panneaux habituels Bœuf 10:1, Bœuf 4:1, Bœuf 3:1, Poulet, Poisson/Egg, Wraps/Veggie, et affiches Campagnes et Promo.
- Communiqué officiel McDonald’s France sur le Big Arch : https://www.mcdonalds.fr/espace-presse/communiques-de-presse/mcdonalds-france-devoile-son-big-arch (deux steaks, trois tranches de cheddar blanc).

Ces images ne permettent pas de vérifier toutes les quantités, ni l’intégralité des produits actuellement servis dans le restaurant. Les recettes non confirmées sont indiquées comme telles : elles restent éditables depuis « Recettes et réglages ». Les statistiques de vente ne sont pas connues. Les tests de logique sont effectués localement ; le build final doit être confirmé dans GitHub Actions et le fonctionnement tactile sur Firefox iPhone vérifié par l’utilisateur.
