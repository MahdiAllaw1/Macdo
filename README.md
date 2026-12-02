# SHIFT! Atelier Assemblage

Simulateur personnel d’assemblage **en vue du dessus**, pour Firefox iPhone et ordinateur. Les 26 produits du catalogue d’entraînement proviennent du projet fourni (hors Campagnes). Certaines valeurs restent indiquées « à confirmer » ; les photographies d’origine ne sont **pas** incluses dans ce dépôt public.

## Nouveautés de cette version

- **Big Mac à trois pièces distinctes** : talon, tranche intermédiaire et couronne. Trois zones visibles dès l'arrivée de sa commande, et trois illustrations de pain ouvert différenciées. Un choix de **Pain Mac** fait apparaître les trois pièces, puis chaque garniture peut être déposée sur la section voulue.
- **Ketchup avant moutarde est accepté** : le jeu note le type, la quantité vérifiée et la section de dépôt, pas l’ordre arbitraire des sauces ou des couches. L’ordre conseillé reste dans la fiche d’aide, sans pénalité.
- **Emballage totalement retiré du jeu** : terminer par **« Vérifier le montage »**. Aucune sélection de papier ou de boîte n’est requise, même pour les produits dont l’emballage n'était pas renseigné.
- **« À retravailler » clarifié** : un burger manqué entre dans la liste des erreurs et ne revient qu'après le premier passage des autres burgers, en ordre mélangé. Les anciennes erreurs « sequence » et « packaging » sont ignorées lors du chargement d’une progression sauvegardée.
- **Vite configuré pour le dépôt réel `MahdiAllaw1/Macdo`**, soit `/Macdo/` pendant GitHub Actions et `/` en développement local.

## Jouer

1. Ouvre l'URL de GitHub Pages dans Firefox iPhone.
2. Pour une commande avec pain, touche le type de pain. Le Big Mac ouvre les **trois pièces** d'un coup. Les autres burgers ouvrent deux moitiés.
3. Touche un ingrédient dans la liste, puis touche le talon, le pain intermédiaire, la couronne ou la barquette. Règle les doses et les quantités avec **+ / −**. Pour le Filet-O-Fish, choisis **Cheddar → ½** avant de toucher le pain.
4. Pour corriger une erreur avant l’évaluation, utilise la flèche d’annulation ou touche le nom d’une section pour retirer un dépôt précis.
5. Appuie sur **« Vérifier le montage »**. Une commande ratée est enregistrée pour la révision. Tu peux continuer les autres commandes ; seules les erreurs reviendront une fois le premier tour terminé.
6. Le bouton **Recettes et réglages** permet de vérifier et corriger les ingrédients, quantités et sections. Les corrections faites depuis l’iPhone sont sauvegardées dans **ce navigateur uniquement**.

Le jeu ignore volontairement le **montage chronologique strict** tant qu'une étape de séquence particulière n'est pas confirmée comme obligatoire. Les quantités incertaines ne sont pas notées arbitrairement.

## Développement sur Windows

Ouvre le dossier de projet actuel `C:\Users\user\Documents\shift-atelier-assemblage` avec VS Code / Codex. Si tu utilises le ZIP de mise à jour, copie le **contenu du dossier** `shift-atelier-assemblage` dans ton dossier existant, en remplaçant les fichiers correspondants. **Ne supprime pas le dossier `.git` existant**, qui contient ta configuration GitHub.

Dans Git Bash ou PowerShell depuis le dossier du projet :

```bash
npm ci
npm test
npm run build
npm run dev
```

Les tests doivent passer et le build doit se terminer avant d'envoyer les changements sur GitHub.

## Publier sur ton GitHub Pages actuel

Le dépôt est déjà nommé **Macdo** :

- Code : https://github.com/MahdiAllaw1/Macdo
- URL attendue : https://mahdiallaw1.github.io/Macdo/
- Workflow : `.github/workflows/deploy.yml`

Une fois les fichiers remplacés et testés localement, exécute :

```bash
git status
git add .
git commit -m "Big Mac 3 pains, sauces libres, sans emballage"
git push origin main
```

Ouvre ensuite **GitHub → Macdo → Actions** et vérifie que le workflow **Deploy SHIFT to GitHub Pages** devient vert. Si GitHub Pages est déjà activé, tu n’as pas à le reconfigurer.

Si le site s'affiche toujours comme l'ancienne version, ferme puis rouvre l'onglet dans Firefox. Le Service Worker conserve des fichiers hors ligne et peut nécessiter un rechargement pour mettre à jour le cache ; évite d'effacer les données du site si tu souhaites conserver ta progression.

## Notes de validation

- `src/catalogue.ts` contient les valeurs par défaut par produit. `needs_verification` indique un détail non vérifié.
- `RECETTES_A_CONFIRMER.md` liste les quantités ou étapes encore incertaines.
- Les photos de panneaux internes ne doivent pas être publiées sans autorisation.
- Les illustrations SVG sont originales, pédagogiques et simplifiées. Il ne s'agit pas d'une application officielle McDonald's.

### Références publiques

- [McDonald's Grand'Place](https://www.mcdonalds.fr/restaurants/mcdonalds-grenoble-grand-place/192)
- [McDonald's France, pains et buns](https://m.mcdonalds.fr/mcdonalds-en-france/big-questions-pro/pain-vs-bun)
- [Déployer Vite sur GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages)


## Interface tactile, mise à jour Big Mac (v2)

- **Sur Firefox iPhone :** toucher un ingrédient, puis la face du pain où il doit être posé. Aucun geste de glisser-déposer n’est requis.
- Les commandes affichent **couronne (haut) à gauche** et **talon (bas) à droite**, sans barre latérale de sauces.
- Ketchup, moutarde et ranch sont les **trois premiers choix de l’onglet Sauces uniquement**.
- Toute la page défile normalement : ni la commande, ni les boutons, ni le catalogue ne sont figés, et le catalogue ne crée plus de défilement imbriqué.
- Sur Big Mac, préparer le talon et le pain intermédiaire séparément. Cliquer sur **« Poser l’intermédiaire entier sur le talon »** : la tranche de pain et ses garnitures deviennent une couche au-dessus du talon. Cliquer ensuite **« Fermer avec la couronne »**. Les deux gestes font partie du contrôle de la commande.
- Si un ingrédient doit être rectifié après l’empilage, utiliser **Annuler** afin de revenir à l’état ouvert.
- Après mise à niveau depuis les anciennes versions, **Big Mac est re-proposé une fois** pour pratiquer le nouvel assemblage, sans effacer les autres résultats.
- L’emballage reste exclu des commandes et du score.

### Déployer sur GitHub Pages

Le projet s’appelle `Macdo` sur GitHub, donc `vite.config.ts` construit toujours les fichiers sous `/Macdo/`, même lors d’un `npm run build` local. Le serveur `npm run dev` utilise `/`. Une fois les changements envoyés à la branche `main`, GitHub Actions publie normalement le site au chemin `https://mahdiallaw1.github.io/Macdo/`.


## Correctif catalogue V3 (02/12/2026)

Corrections confirmées par l’équipier du restaurant :
- Seulement **Oignons** et **Oignons frits** (pas de sous-types « frais » / « réhydratés »).
- Seulement **Cheddar**, **Emmental**, **Gouda** comme fromages ; **½ tranche** est une quantité de Cheddar, pas un fromage distinct.
- **Double Cheeseburger** et **Double Cheese Bacon** : 2 cornichons.
- **Filet-O-Fish** et **Double Filet-O-Fish** : Sauce Filet (au lieu de Sauce tartare).
- **Big Tasty 1V / 2V** : Emmental et recette commune, nombre de steaks adapté.
- **280** : Sauce McChicken ×1, suppression de la Sauce 280 imaginaire.
- **Fish New York** et **Double** : Sauce McChicken, pas de Sauce Fish New York ; quantité exacte à confirmer.
- **McExtreme 1V / 2V** : recette commune et nombre de steaks adapté.

La progression antérieure reste sauvegardée en copie locale `shift.atelier.v2.backup` avant migration. Les recettes déjà réussies ne sont **pas répétées automatiquement** : seules les recettes en erreur reviennent dans « À retravailler ». Les tentatives précédentes ont pu être corrigées avec l’ancien catalogue ; pour vérifier un ancien succès, sélectionner une recette dans « Recettes et réglages » puis « Assembler cette recette ». Les éditions locales de ces recettes remplacées par la version corrigée sont conservées dans la copie de sauvegarde (non exportée automatiquement). Les valeurs restant `needs_verification` ne sont pas notées comme des quantités certaines.
