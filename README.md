<div align="center">
  <a href="https://skillui.vercel.app">
    <img src="skillui.png" alt="SkillUI" width="620" />
  </a>
  <br /><br />
  <p><strong>Reverse-engineer any design system into a Claude-ready skill.<br/>Pure static analysis. No AI. No API keys.</strong></p>

  [![npm version](https://img.shields.io/npm/v/skillui?color=%23e8735a&label=skillui&style=flat-square)](https://www.npmjs.com/package/skillui)
  [![npm downloads](https://img.shields.io/npm/dm/skillui?color=%23e8735a&style=flat-square)](https://www.npmjs.com/package/skillui)
  [![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen?style=flat-square)](https://nodejs.org)
  [![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](https://github.com/amaancoderx/npxskillui/blob/main/LICENSE)
  [![GitHub repo](https://img.shields.io/badge/source-npxskillui-gray?style=flat-square&logo=github)](https://github.com/amaancoderx/npxskillui)

</div>

---

## One-shotted Notion's landing page in minutes with a single line prompt

https://github.com/user-attachments/assets/4d6b63f1-8042-44a2-8f4f-a92fedadcaf9

---

## What is SkillUI?

**SkillUI** is a CLI that crawls any website, git repo, or local codebase and extracts its complete design system - colors, typography, spacing, animations, components, screenshots - packaged into a folder Claude Code reads automatically.

Open the output folder, type `claude`, and ask Claude to build your UI. It already knows the exact design system.

---

## Install this fork

This fork adds native Codex output to upstream SkillUI. Install it from source;
`npm install -g skillui` still installs the upstream package without these options.

```bash
git clone https://github.com/martkir/npxskillui.git
cd npxskillui
npm ci
npm run build
node dist/cli.js --help
```

Requires Node.js 18+. Use `node /path/to/npxskillui/dist/cli.js` from another
working directory, or optionally run `npm link` to expose the `skillui` command.
For ultra extraction outside a managed sandbox, install Playwright's browser with
`npx playwright install chromium`. Follow your sandbox's browser policy when running inside one.

## Codex support

```bash
# Generate a portable skill and install it into an existing project
node dist/cli.js --url https://linear.app --target codex --install-to /path/to/project

# Extract a local codebase instead
node dist/cli.js --dir /path/to/source --target codex --out ./design-systems

# Generate independent Claude and Codex artifacts
node dist/cli.js --url https://linear.app --target both
```

The default target remains `claude`. Select `--target codex` explicitly for Codex.
The generated `<name>-codex-skill/` contains `SKILL.md`, `agents/openai.yaml`,
`references/DESIGN.md`, `references/SOURCE.md`, and JSON tokens. Screenshots,
detailed ultra references, and fonts are included when available. The core skill
loads detailed references only when needed and asks Codex to preserve the target
application's behavior during visual changes.

`--install-to <existing-project>` copies the complete skill to
`<existing-project>/.agents/skills/<name>-design/` without changing `AGENTS.md`.
Alternatively, `--install-user` installs under `~/.agents/skills/`. These flags
are mutually exclusive and require `--target codex` or `--target both`. Existing
installations are preserved unless `--force` is supplied. Reusing the same
`--out` and name regenerates the portable Codex output folder.

Start Codex in the target project and ask:

```text
Use $linear-design to apply the extracted design language while preserving functionality.
```

With Codex selected, `--format` and `--no-skill` only control the legacy Claude
output; a native Codex skill is always generated. URL, directory, and repository
inputs use the same extraction engine as upstream. Ultra extraction still uses
upstream's Playwright browser behavior; this fork does not add Chrome/CDP options.

### Development checks

```bash
npm test
npm run typecheck
```

Tests cover real CLI directory/repository extraction, both output targets, project
and user installation, overwrite handling, metadata, tokens, and copied visual
references. They do not launch browsers. Test installation folders use unique
names and are removed afterward.

### Attribution

Codex support is adapted from [bilikenes/npxskillui](https://github.com/bilikenes/npxskillui),
commit `8e619dc`, preserved with its original authorship. This repository is forked
directly from [amaancoderx/npxskillui](https://github.com/amaancoderx/npxskillui).

---

## Quick Start

```bash
# 1. Extract a design system from any URL
skillui --url https://notion.so

# 2. Open the output folder in Claude Code
cd notion-design && claude

# 3. Ask Claude to build your UI
"Build me a landing page that matches this design system"
```

Claude automatically reads `CLAUDE.md` and `SKILL.md` - no manual setup needed. It uses the extracted colors, typography, spacing, components, animations, and screenshots to generate an HTML file matching the exact visual language of the site.

---

## Modes

### Default mode - pure static analysis

Extracts HTML, CSS, fonts, color tokens, spacing, and typography. Works on any site, no browser required.

```bash
skillui --url https://linear.app
```

### Ultra mode - full cinematic extraction

Uses Playwright to capture scroll screenshots, interaction diffs, animation detection, layout analysis, and DOM component fingerprinting.

```bash
skillui --url https://linear.app --mode ultra
```

### Dir mode - local project scan

Scans `.css`, `.scss`, `.ts`, `.tsx`, `.js`, `.jsx` for design tokens, Tailwind config, CSS variables, and component patterns.

```bash
skillui --dir ./my-app
```

### Repo mode - clone and scan

Clones any public git repository and runs dir mode automatically.

```bash
skillui --repo https://github.com/org/repo
```

---

## What You Get

| Feature | Default | Ultra |
|---|:---:|:---:|
| Color tokens (CSS vars + JSON) | ✅ | ✅ |
| Typography scale | ✅ | ✅ |
| Spacing grid | ✅ | ✅ |
| Google Fonts bundled locally | ✅ | ✅ |
| `CLAUDE.md` + `SKILL.md` auto-generated | ✅ | ✅ |
| `.skill` ZIP packaged | ✅ | ✅ |
| 7 scroll journey screenshots | | ✅ |
| Hover / focus interaction diffs | | ✅ |
| CSS keyframes + animation detection | | ✅ |
| Flex/grid layout extraction | | ✅ |
| DOM component fingerprinting | | ✅ |

---

## Output Structure

```
notion-design/
├── notion-design.skill       # Packaged .skill ZIP (contains everything)
├── SKILL.md                  # Master skill file (auto-loaded by Claude)
├── CLAUDE.md                 # Claude Code project context
├── DESIGN.md                 # Full design system tokens
├── references/
│   ├── ANIMATIONS.md         # Motion specs and keyframes
│   ├── LAYOUT.md             # Layout containers and grid
│   ├── COMPONENTS.md         # DOM component patterns
│   ├── INTERACTIONS.md       # Hover/focus state diffs
│   └── VISUAL_GUIDE.md       # All screenshots embedded in sequence
├── screens/
│   ├── scroll/               # 7 scroll journey screenshots
│   ├── pages/                # Full-page screenshots (ultra)
│   └── sections/             # Section clip screenshots (ultra)
├── tokens/
│   ├── colors.json
│   ├── spacing.json
│   └── typography.json
└── fonts/                    # Bundled Google Fonts (woff2)
```

---

## All Flags

```
skillui --url <url>           Crawl a live website
skillui --dir <path>          Scan a local project directory
skillui --repo <url>          Clone and scan a git repository

--mode ultra                  Enable cinematic extraction (requires Playwright)
--screens <n>                 Pages to crawl in ultra mode (default: 5, max: 20)
--out <path>                  Output directory (default: ./)
--name <string>               Override the project name
--format design-md|skill|both Output format (default: both)
--no-skill                    Output DESIGN.md only, skip .skill packaging
--target claude|codex|both     Output target (default: claude)
--install-to <projectPath>     Install the complete Codex skill into a project
--install-user                 Install the complete Codex skill for the current user
--force                        Replace an existing Codex skill during installation
```

---

## Using SkillUI with Codex

SkillUI can package an extracted design system as a native, progressive-disclosure Codex skill. It keeps the source site's visual language—typography, spacing, colors, surfaces, components, responsive behavior, interactions, and motion—while instructing Codex to preserve the target application's content and functionality.

### Extract a live site's design

```bash
skillui --url https://linear.app --mode ultra --target codex
```

This creates a portable folder such as `linear-codex-skill/`. Copy or move it unchanged into `<project>/.agents/skills/linear-design/`.

### Install directly into another project

```bash
skillui \
  --url https://linear.app \
  --mode ultra \
  --target codex \
  --install-to ../my-dashboard
```

The complete skill is installed at `../my-dashboard/.agents/skills/linear-design/`. Existing skills are protected; pass `--force` only when you intend to replace an existing generated skill. SkillUI never changes the target project's `AGENTS.md`.

### Start Codex

```bash
cd ../my-dashboard
codex
```

Then prompt Codex:

```text
Use $linear-design to refactor the current frontend so it follows the extracted Linear design language.

Preserve existing functionality, routes, content, data flow, business logic and API behavior.
Change the visual system: typography, spacing, colors, surfaces, component styling, layout treatment, interaction states and motion.
```

### Targets and installation

- `--target claude` keeps the existing Claude output and is the default.
- `--target codex` creates only the portable Codex artifact.
- `--target both` creates independent Claude and Codex artifacts.
- `--install-to <projectPath>` installs the Codex artifact into that project's `.agents/skills/` directory.
- `--install-user` installs the Codex artifact in the current user's `.agents/skills/` directory. It cannot be combined with `--install-to`.

---

## Examples

```bash
# Full ultra extraction - Nothing.tech
skillui --url https://nothing.tech --mode ultra --screens 10

# Scan a local Next.js app
skillui --dir ./my-nextjs-app --name "MyApp"

# Clone and analyze a public repo
skillui --repo https://github.com/vercel/next.js --name "Next.js"

# Output only DESIGN.md, no .skill packaging
skillui --url https://stripe.com --format design-md

# Save to a specific directory
skillui --url https://linear.app --out ./design-systems
```

---

## Package Info

<div align="center">

| | |
|---|---|
| **Package** | [npmjs.com/package/skillui](https://www.npmjs.com/package/skillui) |
| **Latest version** | `1.3.4` |
| **First published** | April 8, 2026 |
| **Last updated** | April 10, 2026 |
| **License** | MIT |
| **Author** | [Amaan](https://github.com/amaancoderx) |
| **Homepage** | [skillui.vercel.app](https://skillui.vercel.app) |
| **Issues** | [GitHub Issues](https://github.com/amaancoderx/npxskillui/issues) |

</div>

### Version History

<details>
<summary>View all 25 releases</summary>

| Version | Released |
|---|---|
| `1.3.4` ⬅ latest | May 8, 2026 |
| `1.3.3` | May 8, 2026 |
| `1.3.2` | April 10, 2026 |
| `1.3.1` | April 10, 2026 |
| `1.3.0` | April 10, 2026 |
| `1.2.9` | April 10, 2026 |
| `1.2.8` | April 10, 2026 |
| `1.2.7` | April 10, 2026 |
| `1.2.6` | April 10, 2026 |
| `1.2.5` | April 10, 2026 |
| `1.2.4` | April 10, 2026 |
| `1.2.3` | April 10, 2026 |
| `1.2.2` | April 10, 2026 |
| `1.2.1` | April 9, 2026 |
| `1.2.0` | April 9, 2026 |
| `1.1.9` | April 9, 2026 |
| `1.1.8` | April 9, 2026 |
| `1.1.7` | April 9, 2026 |
| `1.1.6` | April 9, 2026 |
| `1.1.5` | April 9, 2026 |
| `1.1.4` | April 8, 2026 |
| `1.1.3` | April 8, 2026 |
| `1.1.2` | April 8, 2026 |
| `1.1.1` | April 8, 2026 |
| `1.1.0` | April 8, 2026 |

</details>

---

## How It Works

SkillUI uses pure static analysis. No AI, no API keys, no cloud - everything runs locally.

- **URL mode** - fetches HTML, crawls all linked CSS files, extracts computed styles via Playwright DOM inspection
- **Dir mode** - scans `.css`, `.scss`, `.ts`, `.tsx`, `.js`, `.jsx` for design tokens, Tailwind config, CSS variables, and component patterns
- **Repo mode** - clones the repo to a temp directory and runs dir mode
- **Ultra mode** - runs Playwright to capture scroll screenshots, detect animation libraries from `window.*` globals, extract `@keyframes` from `document.styleSheets`, capture hover/focus state diffs, fingerprint DOM components

---

## Requirements

- Node.js 18+
- For `--mode ultra`: Playwright (`npm install playwright && npx playwright install chromium`)

---

## Links

- [npm package](https://www.npmjs.com/package/skillui)
- [Landing page](https://skillui.vercel.app)
- [Source code](https://github.com/amaancoderx/npxskillui)
- [Issues](https://github.com/amaancoderx/npxskillui/issues)

---

## License

MIT - built by [Amaan](https://github.com/amaancoderx)
