# Personal Notes & Digital Garden

Unified Obsidian vault + [Quartz 4](https://quartz.jzhao.xyz/) static site merging:
- `HirthikBalaji/Notes` (archived)
- `HirthikBalaji/Personal` (archived)
- `HirthikBalaji/My-blogs` (archived)
- Local `personal notes` Obsidian vault

## Folder Layout

```text
.
├── .obsidian/                # Local Obsidian configuration
├── Excalidraw/               # Excalidraw drawings
├── templates/                # Note templates
├── quartz/                   # Quartz 4 engine & config
└── content/
    ├── index.md              # Unified home page
    ├── Academic Notes/       # DBMS, Graph Theory, Mobile Robots, NLP, Sem4
    ├── Projects/             # Aero (+ plots), AmritaGPT, Aquipulse, HELIOS, Project Orca
    ├── Research Papers/      # AutoBlast, BCI, CaSC, CPHS, OOSA Stack, Orca, SINDy, SP-LoRa, WhatsappAutomation
    ├── Competitions/         # Hackathons, challenges & MVA2027
    ├── Blogs & Writing/      # General blog posts & drafts
    ├── Personal & Notes/     # Checklist, Welcome, Code Forge, Portfolio, EASA Comparison
    └── References/           # Reading list & references
```

## Local Preview (Quartz)

```bash
npm ci
npx quartz build --serve
```
