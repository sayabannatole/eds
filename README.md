# Your Project's Title...
Your project's description...

## Environments
- Preview: https://main--eds--sayabannatole.aem.page/
- Live: https://main--eds--sayabannatole.aem.live/

## Documentation

Before using the aem-boilerplate, we recommend you to go through the documentation on https://www.aem.live/docs/ and more specifically:
1. [Developer Tutorial](https://www.aem.live/developer/tutorial)
2. [The Anatomy of a Project](https://www.aem.live/developer/anatomy-of-a-project)
3. [Web Performance](https://www.aem.live/developer/keeping-it-100)
4. [Markup, Sections, Blocks, and Auto Blocking](https://www.aem.live/developer/markup-sections-blocks)

## Installation

```sh
npm i
```

## Header and footer content

The header loads the `/nav` fragment by default. Its first section contains the brand or logo, the second section contains navigation lists (nested lists become multi-level dropdowns), and the third section contains optional utility links. Add a link labeled “Login” to use a custom login destination; otherwise the header links to `/login`. Search submits a GET request to `/search?q=...`, so provide a search page at `/search`.

The footer loads the `/footer` fragment by default and preserves its authored content. If About us or Contact us links are not authored there, the footer supplies links to `/about` and `/contact`. Add those pages or author links to the appropriate destinations. The footer also provides page-sharing links for Facebook, LinkedIn, and X, and displays an authored copyright line or a current-year fallback.

## Linting

```sh
npm run lint
```

## Local development

1. Create a new repository based on the `aem-boilerplate` template
1. Add the [AEM Code Sync GitHub App](https://github.com/apps/aem-code-sync) to the repository
1. Install the [AEM CLI](https://github.com/adobe/helix-cli): `npm install -g @adobe/aem-cli`
1. Start AEM Proxy: `aem up` (opens your browser at `http://localhost:3000`)
1. Open the `eds` directory in your favorite IDE and start coding :)
