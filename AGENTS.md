<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The app shell (sidebar, top bar, providers) lives in `src/routes/__root.tsx`; every page is a flat route file under `src/routes/`. Why: one layout, no nested layout routes to keep in sync.
- Navigation entries come from `src/lib/nav.ts`. Why: sidebar, top-bar title and active state share one list.
- Layout is RTL: use logical utilities (`ps-`, `pe-`, `ms-`, `start-`, `end-`, `text-start`), never left/right ones. Why: physical sides mirror wrongly in Arabic.
- Format every amount with `money()` from `useSettings()` and dates with `formatDate()`. Why: currency is user-configurable.
- Shared UI goes in `src/components/app/` (`DataTable`, `PageHeader`, `StatCard`, `StatusBadge`, `EmptyState`, `ErrorState`, `PageLoading`); list pages keep search and page in the URL via `src/lib/list-search.ts`. Why: consistent screens.
- Demo data lives only in `src/data/demo.ts` and is read-only; actions that are not built say so instead of simulating a save. Why: the owner forbids pretending data is stored.
- Installable through `public/manifest.webmanifest` only; no service worker. Why: offline was not requested and workers break previews.
