import { createServerFn } from "@tanstack/react-start";
import { loadGoogleInfo, publicClient } from "./content.server";

export const getSiteContent = createServerFn({ method: "GET" }).handler(async () => {
  const db = publicClient();
  const [menu, hours, exceptions, notices, google] = await Promise.all([
    db.from("menu_items").select("*").eq("is_available", true).order("category").order("sort_order"),
    db.from("opening_hours").select("weekday,is_closed,opens,closes,updated_at").order("weekday"),
    db.from("hours_exceptions").select("day,is_closed,opens,closes,note_pt,note_en"),
    db.from("notices").select("*").eq("is_active", true).order("created_at", { ascending: false }),
    loadGoogleInfo().catch(() => ({ state: "failed" as const })),
  ]);
  if (menu.error || hours.error) {
    console.error(menu.error ?? hours.error);
    throw new Error("Could not load site content");
  }
  return {
    menu: menu.data,
    hours: hours.data,
    exceptions: exceptions.data ?? [],
    notices: notices.data ?? [],
    google,
  };
});

export type SiteContent = Awaited<ReturnType<typeof getSiteContent>>;
