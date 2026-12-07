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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Menu, opening hours, dated exceptions and notices live in Lovable Cloud tables and are read through `getSiteContent`; never hard-code them in components. Why: the staff area edits them and the open/closed status must not depend on static text.
- Open/closed logic is the pure module `src/lib/hours.ts` (Europe/Lisbon), computed in the browser only after hydration. Why: the server cannot know the visitor's "now" and SSR would mismatch.
- Google Places is called only from `src/lib/content.server.ts`, behind the `google_place_cache` row (30 min). Why: Places is usage-billed and the endpoint is public.
- UI copy for both languages lives in `src/lib/i18n.ts`; `/` is Portuguese and `/en` English, both rendering `SitePage`. Why: each language needs its own crawlable URL.
- Visitor photos come live from Google Places (`photos` in the cached payload, renewed every 12 h) and are always rendered with the author's name; never download them into assets. Why: Google's terms forbid storing them and require attribution.
- Menu suggestions (`src/lib/suggestions.ts`) only name items; names, prices and the vegan mark are read from the menu table. Why: staff edits must flow into the suggestions and nothing may be labelled vegan unless the menu says so.
- Any image that is not a real RÜTZ photo carries the "illustrative" label where it is shown. Why: the owner asked that nothing invented be passed off as real.
- The RÜTZ logo is only ever the uploaded original (assets `rutz-logo-*`); composite it onto images, never generate it.
- Facts about the business (address, phone, ratings, quoted reviews) live in `src/lib/site.ts` with their source; never invent them.
