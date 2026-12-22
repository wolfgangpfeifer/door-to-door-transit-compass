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

- All Transitous calls and the pure timetable logic (sorting, delay status, house-number ranking, polyline) live in `src/lib/transit.ts` and run only in the browser — the API terms need the visitor's Referer, so never proxy them through a server function.
- No backend, database, cookies, analytics or third-party CDNs; fonts and libraries are bundled — privacy promise of the site.
- No service worker: the site is installable by manifest only, and timetable data must never be cached offline.
- UI text lives in `src/lib/i18n.ts` (de/en/ar, one `Dict` type); components take `t`/`lang` and never hard-code copy — keeps the three languages complete.
- Pages live under `src/routes/$lang.*`; `<html lang dir>` is set in `__root.tsx` from the `lang` param. Use logical CSS properties and wrap street/stop names in `<bdi>` — Arabic is RTL.
- Brand colors are the client's hex values as tokens in `src/styles.css` (`light-dark()` follows the device); prototype styles are `hf-*` classes there.
- `maplibre-gl` is pinned to 4.x and imported dynamically inside `RouteMap` — it is browser-only and v6 changed its worker setup.
- Operator details (name, address, mail, source link, public URL) come from `src/lib/site.ts` only.
