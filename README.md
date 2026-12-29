# Kriegsspiel

*Wargames set in the revolutionary era*

A browser game for one player against the computer or two players sharing a device. Open **New battle** to choose a scenario and armies. The **Field guide** explains orders, movement, combat, and scoring.

## GitHub Pages

1. Extract the archive and upload its contents to the root of your repository. Keep index.html, app.js and engine.js together.
2. Commit to the main branch.
3. In Settings → Pages, choose Deploy from a branch. Select main and / (root), then save.
4. Open the site URL shown in Pages after deployment.

No build, package installation, external assets or API keys are required. Saves and custom armies stay in browser storage for the current site. Existing saves on another domain do not transfer automatically.

## Files

- index.html contains the page and styles.
- app.js handles the interface, map and input.
- engine.js contains the rules, army lists, scenarios and computer opponent.
- tests/battles.cjs runs the optional regression tests with Node.js.

## Local use

Open index.html in a browser or serve the folder with a static web server. To run the optional tests from the repository root, use `node tests/battles.cjs`.
