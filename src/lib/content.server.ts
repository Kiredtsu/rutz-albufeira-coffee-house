import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { DayHours, HoursException } from "./hours";

export function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export type GoogleReview = { author: string; rating: number; text: string; when: string; url: string };
// A visitor's photo from the Google listing; Google requires the author's name next to it.
export type GooglePhoto = { url: string; width: number; height: number; author: string; authorUrl: string };
export type GooglePayload = {
  rating: number | null;
  reviewCount: number | null;
  mapsUri: string | null;
  phone: string | null;
  weekly: DayHours[] | null;
  dated: HoursException[];
  reviews: GoogleReview[];
  photos?: GooglePhoto[];
  photosFetchedAt?: string;
};
export type GoogleInfo =
  | { state: "not_configured" }
  | { state: "failed" }
  | { state: "ok" | "stale"; fetchedAt: string; data: GooglePayload };

const GATEWAY = "https://connector-gateway.lovable.dev/google_maps";
const MAX_AGE_MS = 30 * 60 * 1000; // one Google lookup per half hour at most, shared by all visitors
// Each photo link is a billed lookup, so the set is renewed twice a day rather than every half hour.
const PHOTOS_MAX_AGE_MS = 12 * 60 * 60 * 1000;
const MAX_PHOTOS = 8;
const PLACE_QUERY = "Rütz Albufeira, R. 5 de Outubro 54, 8200-151 Albufeira, Portugal";

type GPoint = { day?: number; hour?: number; minute?: number; date?: { year?: number; month?: number; day?: number } };
type GPeriod = { open?: GPoint; close?: GPoint };
type GPhoto = { name?: string; widthPx?: number; heightPx?: number; authorAttributions?: Array<{ displayName?: string; uri?: string }> };
type GPlace = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  internationalPhoneNumber?: string;
  regularOpeningHours?: { periods?: GPeriod[] };
  currentOpeningHours?: { periods?: GPeriod[] };
  photos?: GPhoto[];
  reviews?: Array<{
    rating?: number;
    text?: { text?: string };
    relativePublishTimeDescription?: string;
    googleMapsUri?: string;
    authorAttribution?: { displayName?: string };
  }>;
};

const pad = (n: number | undefined) => String(n ?? 0).padStart(2, "0");
const hhmm = (p: GPoint | undefined) => `${pad(p?.hour)}:${pad(p?.minute)}`;

export function mapPlace(place: GPlace): GooglePayload {
  const regular = place.regularOpeningHours?.periods;
  let weekly: DayHours[] | null = null;
  if (regular && regular.length > 0) {
    weekly = Array.from({ length: 7 }, () => ({ closed: true, opens: "", closes: "" }));
    for (const p of regular) {
      const day = p.open?.day;
      if (day === undefined || !p.close) continue;
      weekly[day] = { closed: false, opens: hhmm(p.open), closes: hhmm(p.close) };
    }
  }
  // currentOpeningHours carries the real dates of the coming week, holidays included.
  const dated: HoursException[] = [];
  for (const p of place.currentOpeningHours?.periods ?? []) {
    const d = p.open?.date;
    if (!d || !p.close) continue;
    const day = `${d.year}-${pad(d.month)}-${pad(d.day)}`;
    if (dated.some((e) => e.day === day)) continue;
    dated.push({ day, closed: false, opens: hhmm(p.open), closes: hhmm(p.close) });
  }
  return {
    rating: place.rating ?? null,
    reviewCount: place.userRatingCount ?? null,
    mapsUri: place.googleMapsUri ?? null,
    phone: place.internationalPhoneNumber ?? null,
    weekly,
    dated,
    reviews: (place.reviews ?? [])
      .filter((r) => (r.text?.text ?? "").length > 0)
      .map((r) => ({
        author: r.authorAttribution?.displayName ?? "",
        rating: r.rating ?? 0,
        text: r.text?.text ?? "",
        when: r.relativePublishTimeDescription ?? "",
        url: r.googleMapsUri ?? place.googleMapsUri ?? "",
      })),
  };
}

async function gateway(path: string, init: RequestInit & { fieldMask?: string }) {
  const res = await fetch(`${GATEWAY}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env["LOVABLE_API_KEY"]}`,
      "X-Connection-Api-Key": process.env["GOOGLE_MAPS_API_KEY"]!,
      "Content-Type": "application/json",
      ...(init.fieldMask ? { "X-Goog-FieldMask": init.fieldMask } : {}),
    },
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Google Places request failed [${res.status}]: ${body}`);
    throw new Error(`Google Places request failed [${res.status}]`);
  }
  return res.json();
}

// Visitors' photos only: the café's own uploads are already on the site as RÜTZ photos.
async function loadPhotos(photos: GPhoto[]): Promise<GooglePhoto[]> {
  const wanted = photos
    .filter((p) => p.name && !/r[üu]tz/i.test(p.authorAttributions?.[0]?.displayName ?? ""))
    .slice(0, MAX_PHOTOS);
  const settled = await Promise.allSettled(
    wanted.map(async (p) => {
      const media = (await gateway(`/places/v1/${p.name}/media?maxWidthPx=1200&skipHttpRedirect=true`, { method: "GET" })) as {
        photoUri?: string;
      };
      if (!media.photoUri) throw new Error("Photo without a link");
      const by = p.authorAttributions?.[0];
      const authorUrl = by?.uri ?? "";
      return {
        url: media.photoUri,
        width: p.widthPx ?? 4,
        height: p.heightPx ?? 3,
        author: by?.displayName ?? "",
        authorUrl: authorUrl.startsWith("//") ? `https:${authorUrl}` : authorUrl,
      };
    }),
  );
  return settled.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
}

export async function loadGoogleInfo(): Promise<GoogleInfo> {
  if (!process.env["LOVABLE_API_KEY"] || !process.env["GOOGLE_MAPS_API_KEY"]) return { state: "not_configured" };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row } = await supabaseAdmin.from("google_place_cache").select("*").eq("id", 1).maybeSingle();
  const cached = row?.payload ? (row.payload as unknown as GooglePayload) : null;
  if (row && cached && cached.photos !== undefined && Date.now() - new Date(row.fetched_at).getTime() < MAX_AGE_MS) {
    return { state: "ok", fetchedAt: row.fetched_at, data: cached };
  }
  try {
    let placeId = row?.place_id ?? null;
    if (!placeId) {
      const found = (await gateway("/places/v1/places:searchText", {
        method: "POST",
        fieldMask: "places.id",
        body: JSON.stringify({ textQuery: PLACE_QUERY, maxResultCount: 1 }),
      })) as { places?: Array<{ id?: string }> };
      placeId = found.places?.[0]?.id ?? null;
      if (!placeId) throw new Error("Place not found");
    }
    const place = (await gateway(`/places/v1/places/${placeId}`, {
      method: "GET",
      fieldMask:
        "rating,userRatingCount,googleMapsUri,internationalPhoneNumber,regularOpeningHours.periods,currentOpeningHours.periods,reviews,photos",
    })) as GPlace;
    const fetchedAt = new Date().toISOString();
    const photosAge = cached?.photosFetchedAt ? Date.now() - new Date(cached.photosFetchedAt).getTime() : Infinity;
    let photos = cached?.photos ?? [];
    let photosFetchedAt = cached?.photosFetchedAt ?? fetchedAt;
    if (photos.length === 0 || photosAge >= PHOTOS_MAX_AGE_MS) {
      const fresh = await loadPhotos(place.photos ?? []);
      if (fresh.length > 0 || photos.length === 0) {
        photos = fresh;
        photosFetchedAt = fetchedAt;
      }
    }
    const data: GooglePayload = { ...mapPlace(place), photos, photosFetchedAt };
    await supabaseAdmin
      .from("google_place_cache")
      .upsert({ id: 1, place_id: placeId, payload: JSON.parse(JSON.stringify(data)), fetched_at: fetchedAt });
    return { state: "ok", fetchedAt, data };
  } catch (error) {
    console.error(error);
    if (row && cached) return { state: "stale", fetchedAt: row.fetched_at, data: cached };
    return { state: "failed" };
  }
}
