# SHIFT! Atelier Assemblage

Simulateur d’assemblage en vue du dessus, conçu pour Firefox sur iPhone et sur ordinateur. Le catalogue contient 26 commandes issues des panneaux Grand’Place, hors Campagnes.

## Jouer

- Ouvre un pain, puis fais glisser **l’illustration** d’un ingrédient sur la base, le milieu ou le chapeau. La zone s’allume quand tu peux relâcher. Pour défiler, fais glisser depuis le nom des ingrédients ou les espaces entre les cartes.
- Autre geste possible. Touche l’ingrédient, règle la quantité avec **+ / −**, puis touche la section qui doit le recevoir. Touche le nom d’une section pour retirer un dépôt précis. La flèche du plan annule la dernière action.
- Pour la boîte à partager, choisis le service et compte les deux types de pièces dans la barquette, puis sélectionne l’emballage correspondant.
- Sélectionne l’emballage, ferme-le, puis envoie la commande.
- Le premier tour présente chaque produit une fois dans un ordre estimé. Les révisions mélangent uniquement les derniers échecs. Les modes Guidé, Mémoire et Rush partagent la progression du premier tour. Le chrono facultatif de Rush ne bloque jamais une commande.
- Le bouton **Recettes et réglages** permet d’éditer les recettes et de modifier l’ordre estimé. Dans une fiche, **Assembler cette recette** permet de la rejouer directement. Les corrections s’enregistrent dans ce navigateur. Édite aussi `src/catalogue.ts` si la correction doit être partagée avec les autres appareils.

## Tester sous Windows

Installe Node.js 22 LTS (22.12 ou ultérieur) et Git. Extrais le ZIP, puis ouvre son dossier dans VS Code.

```powershell
npm ci
npm test
npm run dev
```

Ouvre l’adresse affichée par Vite dans Firefox. Pour vérifier le build, arrête Vite avec **Ctrl+C** puis lance `npm run build` et `npm run preview`. La progression et les réglages sont propres à l’adresse et au navigateur.

## Publier sur GitHub Pages

Le workflow `.github/workflows/deploy.yml` teste puis publie automatiquement les mises à jour de la branche `main`. Sur GitHub Free, crée un dépôt **public**, vide, nommé exactement **shift-atelier-assemblage**. Le chemin Vite est configuré pour ce nom. Publie uniquement le contenu du projet extrait. Les photos et le brief d’origine restent dans leur dossier privé.

### Depuis PowerShell avec GitHub CLI

Exécute ces commandes dans le dossier du projet. Git doit déjà connaître ton nom et ton adresse d’auteur. GitHub CLI ouvre le navigateur pour la connexion.

```powershell
gh auth login --hostname github.com --web --git-protocol https --scopes workflow
gh auth setup-git
git init -b main
git add .
git commit -m "Initialise SHIFT Atelier Assemblage"

gh repo create shift-atelier-assemblage --public --source . --remote origin
$repo = gh repo view --json nameWithOwner --jq .nameWithOwner
gh api --method POST "repos/$repo/pages" -f build_type=workflow
git push -u origin main
```

Si le dépôt existe déjà, configure son adresse avec `git remote add origin https://github.com/<ton-compte>/shift-atelier-assemblage.git` à la place de `gh repo create`. Si Pages est déjà activé, vérifie **Settings → Pages → Source → GitHub Actions**. Si GitHub refuse de configurer Pages sur un dépôt vide, pousse `main`, sélectionne la source **GitHub Actions**, puis lance **Actions → Deploy SHIFT to GitHub Pages → Run workflow**.

Une fois l’action verte, copie l’URL affichée dans **Settings → Pages**. L’adresse attendue pour un dépôt de projet est `https://<ton-compte>.github.io/shift-atelier-assemblage/`. Le statut de l’action et l’URL sont aussi consultables depuis PowerShell.

```powershell
gh run list --workflow deploy.yml --limit 3
gh api "repos/$repo/pages" --jq .html_url
```

## Ouvrir le jeu dans Firefox sur iPhone

Colle l’URL HTTPS publiée dans Firefox et ouvre une première fois le jeu en ligne. À l’atelier, fais glisser depuis l’illustration ou utilise le geste en deux touches. Le jeu tente de mettre ses fichiers en cache pendant la première visite. Les prochaines ouvertures hors ligne dépendent du cache conservé par le navigateur. Les réglages du laptop ne se synchronisent pas automatiquement avec l’iPhone.

## Données et vérification

- `src/catalogue.ts` contient les valeurs par défaut, par section et dans l’ordre de montage. `needs_verification` signale un détail incertain.
- `RECETTES_A_CONFIRMER.md` liste les vérifications à faire au poste. Les doses incertaines ne donnent pas d’erreur de quantité. Un résultat peut être réussi sur les points vérifiés en attendant la confirmation du reste.
- Les documents français servent de référence pour la composition nationale. Le menu public Grand’Place ne détaille ni les doses, ni les procédures du poste. Les quantités locales ambiguës priment comme points à confirmer.
- Le simulateur est un outil d’entraînement personnel. Les illustrations SVG sont originales.

### Sources

- Deux photos de panneaux Grand’Place, sections 1 à 4 et 6, fournies pour ce projet.
- [McDonald’s Grenoble Grand Place](https://www.mcdonalds.fr/restaurants/mcdonalds-grenoble-grand-place/192)
- [Catalogue burgers McDonald’s France](https://www.mcdonalds.fr/nos-produits/nos-burgers)
- [Boîte à partager](https://www.mcdonalds.fr/nos-produits/nos-burgers/boite-a-partager)
- [Big Tasty 2V](https://www.mcdonalds.fr/nos-produits/nos-burgers/big-tasty-2-viandes)
- [GitHub Pages avec un workflow personnalisé](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
