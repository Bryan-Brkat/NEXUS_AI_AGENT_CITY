# Nexus · AI agent city (demo)

A showcase of **Nexus**, my personal AI "mission control": five workstreams of AI agents (Trading, Social, Network, Learn and Ladder) shown as districts of a night-time city.

**Live demo:** https://bryan-brkat.github.io/NEXUS_AI_AGENT_CITY/

Everything here uses **sample data**. Nothing is connected to real accounts, and no trades or posts are made.

## Screens
- **Home:** the city map. Hover a district for its key numbers, click to open it. Approve or skip what needs you.
- **Inbox:** approvals with a preview for each kind (trade, video clip, contacts, study pack). Keys: A approve · S skip · H hold · J/K next/previous.
- **Timeline:** every agent's jobs for 1, 3 or 7 days, with a live "now" line.
- **Results:** performance per workstream, and AI spend with filters, a daily chart and a searchable call log.
- **Charm (from the Network room):** a personal CRM with a dashboard, contacts, contact pages, a network log, three graph views (you at the centre, grouped, connections), website stats, labels and an architecture diagram.
- **Daily Study (from the Learn room):** Mandarin with a weekly plan, listening tracks and quizzes, flip-card flashcards, a consulting Case Lab and Knowledge quizzes.
- **Rooms:** one per workstream. Click an agent's building to see what it's doing, change how much it may do alone, message it or pause it.

## How it's built
Plain HTML, CSS and JavaScript, no build step: `index.html`, `app.css`, `app.js` (screens and routing), `city.js` (the live city: a seamless 24-second loop drawn on a canvas) and `data.js` (the sample data). City and room artwork in `assets/`.
