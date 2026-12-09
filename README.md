# SHIFT! Atelier Assemblage V5

Simulateur personnel mobile, basé sur deux panneaux photographiés au poste et sur des descriptions du catalogue McDonald's France. **Non officiel.** Les photos internes ne sont pas incluses dans ce dépôt public.

## Correctifs V5 (sur la base V4)

- **Big Mac** : deux faces uniquement, « Haut + intermédiaire » à gauche et « Talon » à droite. L'intermédiaire se trouve déjà avec la couronne dès le choix du Pain Mac. Sur chaque face : Sauce Big Mac, salade et steak. **Aucun oignon** dans la recette Big Mac validée par l'équipier. Une face comporte deux cornichons, l'autre une tranche de cheddar. Aucun ordre de pose ni côté gauche/droite n'est noté : seuls les ingrédients présents et leurs quantités totales comptent. Plus de bouton manuel « empiler/fermer ».
- **Double Cheeseburger et Double Cheese Bacon** : deux cornichons, comme confirmé par l'équipier.
- **Wraps** : galettes distinctes petite et grande ; P’tit Wrap Ranch, P’tit Wrap New York, McWrap New York & Poulet Bacon, leurs alternatives veggie. Montage directement sur la galette à l'aide du doigt.
- **Campagnes photographiées** : Chicken Raclette, Beef Beaufort, Duo Fromager, Nagi Bao Bœuf/Poulet/Poisson et McExtreme Ultra Cheddar Jalapeño 1V/2V. Ces produits peuvent avoir disparu de la carte locale entre-temps.
- **Autres entraînements** : Croque McDo, boîte de 20 nuggets et variante 9 veggie nuggets (format local à confirmer).
- **Reset** dans l'en-tête : après confirmation, efface progression, résultats, modifications locales des recettes, ordre, réglages et reprend à la première commande. Ne supprime pas le cache du navigateur.
- Toujours **tap ingredient → tap destination**. Pas de drag-and-drop, ni de contrôle de l'emballage.

**Correction V5 :** Le programme ne vérifie **jamais** l’ordre des couches ou leur côté de pose. Il contrôle seulement les ingrédients, leur présence et les quantités vérifiées, additionnées sur tout le sandwich. Les doses non confirmées sont contrôlées seulement pour leur présence.

**Important :** Les quantités ou noms de sauces non clairement confirmés sont marqués « à confirmer ». Tu peux corriger chaque recette dans « Recettes et réglages ». Voir `RECETTES_A_CONFIRMER.md`.

## Installer et vérifier sur ton ordinateur

Dans le dossier existant `C:\Users\user\Documents\shift-atelier-assemblage`, remplace les fichiers du projet par ceux du ZIP. **Ne supprime pas le répertoire caché `.git`**, qui relie le projet à GitHub.

```bash
npm ci
npm test
npm run build
git add .
git commit -m "V5 : vérification ingrédients et quantités uniquement"
git push origin main
```

Vérifie le déploiement sur [GitHub Actions](https://github.com/MahdiAllaw1/Macdo/actions), puis ouvre la même adresse dans Firefox iPhone : https://mahdiallaw1.github.io/Macdo/

Le Vite `base` est `/Macdo/` pour le build (GitHub Pages), `/` en développement. Les mises à jour du Service Worker peuvent nécessiter une nouvelle ouverture de l'onglet. Si des modifications de recettes sont sauvegardées localement, elles prévalent, hormis le Big Mac dont la recette a changé en V5 ; les anciennes modifications sont sauvegardées en copie locale avant migration. Les résultats passés qui utilisaient les anciens contrôles de placement sont remis dans le parcours pour ne pas conserver de fausses erreurs.

## Sources utiles

- Photos originales des tableaux de recettes, communiquées par l'utilisateur (non incluses dans le dépôt).
- [Catalogue France](https://www.mcdonalds.fr/nos-produits)
- [P'tit Wrap Ranch](https://www.mcdonalds.fr/nos-produits/petite-faim/le-ptit-ranch)
- [McWrap New York & Poulet Bacon](https://www.mcdonalds.fr/nos-produits/nos-burgers/mcwrap-poulet-bacon-et-new-york)
- [Croquez la France, campagne octobre 2026](https://m.restaurants.mcdonalds.fr/espace-presse/communiques-de-presse/mcdonalds-france-lance-croquez-la-france-et-met-a-l-honneur-les-recettes-inspirees-de-nos-regions)

Le catalogue ne confirme pas à lui seul la présence d'un produit au McDonald's Grand'Place. Les statistiques de vente restent non disponibles. Cette V5 n'a pas été testée sur un iPhone physique dans cet environnement.
