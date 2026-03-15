# 🐾 MeowTranslator — Parlez avec votre chat
## LINK
cathumantraductor.vercel.app

> Une application web propulsée par l'IA Claude d'Anthropic pour traduire entre le langage humain et le langage des chats.

![MeowTranslator Screenshot](https://via.placeholder.com/900x450/0d0b12/c9a96e?text=MeowTranslator+🐱)

## ✨ Fonctionnalités

- **Humain → Chat** : Transformez vos messages en miaulements, ronrons et comportements felins authentiques
- **Chat → Humain** : Comprenez ce que dit votre chat (sons, comportements, postures)
- **Conseils de communication** : Chaque traduction inclut un conseil pratique
- **Exemples interactifs** : Des phrases prêtes à l'emploi pour tester l'app
- **Interface élégante** : Design sombre et raffiné, responsive mobile

## 🚀 Démarrage rapide

### Option 1 — En local (sans installation)

```bash
git clone https://github.com/votre-username/meow-translator.git
cd meow-translator
```

Ouvrez simplement `index.html` dans votre navigateur. Aucune dépendance, aucun serveur requis.

### Option 2 — Serveur local (recommandé pour éviter les blocages CORS)

```bash
# Avec Python
python3 -m http.server 8080

# Avec Node.js
npx serve .
```

Puis ouvrez `http://localhost:8080`

### Option 3 — Déploiement en ligne

Déployez gratuitement sur [GitHub Pages](https://pages.github.com/), [Vercel](https://vercel.com/) ou [Netlify](https://netlify.com/).

## 🔑 Configuration de la clé API

Cette application utilise l'**API Claude d'Anthropic**. Vous avez besoin d'une clé API pour l'utiliser.

1. Créez un compte sur [console.anthropic.com](https://console.anthropic.com)
2. Générez une clé API
3. Dans l'application, ouvrez la section **⚙️ Configuration clé API** en bas de page
4. Collez votre clé et cliquez sur **Enregistrer**

> 🔒 **Sécurité** : Votre clé est stockée uniquement dans le `localStorage` de votre navigateur. Elle n'est jamais envoyée à un serveur tiers — uniquement directement à l'API Anthropic.

## 📁 Structure du projet

```
meow-translator/
├── index.html      # Interface principale
├── style.css       # Styles (design sombre & élégant)
├── app.js          # Logique de l'app + appels API
└── README.md       # Ce fichier
```

## 🐱 Comment ça fonctionne

L'application envoie votre texte à **Claude claude-sonnet-4-20250514** avec un prompt système spécialisé qui :
- Connaît le répertoire sonore des chats (miaou, ronron, hssss...)
- Comprend les comportements corporels felins
- Adapte l'intensité et le ton selon le message
- Fournit des conseils pratiques de communication

## 🤝 Contribuer

Les contributions sont les bienvenues !

```bash
# Fork le projet
git checkout -b feature/ma-feature
git commit -m 'Ajoute ma feature'
git push origin feature/ma-feature
# Ouvrez une Pull Request
```

### Idées de contributions

- [ ] Support de l'audio (Text-to-Speech pour les miaulements)
- [ ] Historique des traductions
- [ ] Mode "conversation" multi-tours avec le chat
- [ ] Reconnaissance vocale pour parler directement
- [ ] Traduction d'autres espèces (chien, perroquet...)
- [ ] Application mobile (PWA)

## 📜 Licence

MIT — Voir [LICENSE](LICENSE)

## 🙏 Crédits

- Intelligence artificielle : [Anthropic Claude](https://anthropic.com)
- Comportement félin : des années d'observations de chats sur internet 🐱

---

*"Comprendre son chat, c'est comprendre le silence entre les mots."* 🐾
