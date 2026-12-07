import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";
import { copy } from "@/lib/i18n";
import { CATEGORIES } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Gestão do site — RÜTZ Albufeira" },
      { name: "description", content: "Gerir produtos, preços, horários e avisos do site RÜTZ." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function useRefresh() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: ["admin"] });
    void qc.invalidateQueries({ queryKey: ["site-content"] });
  };
}

function AdminPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const role = useQuery({
    queryKey: ["admin", "role", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (error) throw error;
      return data;
    },
  });

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-beige/40">
      <header className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-4">
          <div className="min-w-0">
            <h1 className="truncate text-2xl">Gestão do site</h1>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/">Ver site</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={signOut}>
              Sair
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">
        {role.isLoading ? (
          <p className="text-muted-foreground">A verificar o acesso…</p>
        ) : role.data !== true ? (
          <div className="rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl">Sem acesso</h2>
            <p className="mt-2 text-muted-foreground">
              A conta {user.email} ainda não tem permissão para gerir o site. Peça a quem administra o site para lhe dar acesso.
            </p>
          </div>
        ) : (
          <Tabs defaultValue="menu">
            <TabsList>
              <TabsTrigger value="menu">Produtos</TabsTrigger>
              <TabsTrigger value="hours">Horário</TabsTrigger>
              <TabsTrigger value="notices">Avisos</TabsTrigger>
            </TabsList>
            <TabsContent value="menu">
              <MenuAdmin />
            </TabsContent>
            <TabsContent value="hours">
              <HoursAdmin />
            </TabsContent>
            <TabsContent value="notices">
              <NoticesAdmin />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}

type MenuItem = Tables<"menu_items">;
type MenuDraft = TablesInsert<"menu_items">;

function MenuAdmin() {
  const refresh = useRefresh();
  const [draft, setDraft] = useState<MenuDraft | null>(null);
  const items = useQuery({
    queryKey: ["admin", "menu"],
    queryFn: async () => {
      const { data, error } = await supabase.from("menu_items").select("*").order("category").order("sort_order");
      if (error) throw error;
      return data;
    },
  });
  const save = useMutation({
    mutationFn: async (d: MenuDraft) => {
      const { error } = await supabase.from("menu_items").upsert(d);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Produto guardado");
      setDraft(null);
      refresh();
    },
    onError: (e) => toast.error(`Não foi possível guardar: ${e.message}`),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("menu_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Produto apagado");
      refresh();
    },
    onError: (e) => toast.error(`Não foi possível apagar: ${e.message}`),
  });
  const set = (patch: Partial<MenuDraft>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  return (
    <div className="mt-4 space-y-6">
      <Button onClick={() => setDraft({ category: "coffee", name: "", price_label: "", sort_order: 99 })}>
        <Plus className="size-4" /> Novo produto
      </Button>
      {CATEGORIES.map((c) => {
        const list = (items.data ?? []).filter((i) => i.category === c);
        return (
          <section key={c} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-2xl">{copy.pt.menu.categories[c]}</h2>
            <ul className="mt-3 divide-y divide-border">
              {list.map((item: MenuItem) => (
                <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {item.name}
                      {!item.is_available && <span className="ml-2 text-xs text-muted-foreground">(oculto)</span>}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">{item.price_label}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Editar ${item.name}`} onClick={() => setDraft(item)}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Apagar ${item.name}`}
                      onClick={() => window.confirm(`Apagar "${item.name}"?`) && remove.mutate(item.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </li>
              ))}
              {list.length === 0 && <li className="py-3 text-sm text-muted-foreground">Sem produtos.</li>}
            </ul>
          </section>
        );
      })}

      <Dialog open={draft !== null} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Editar produto" : "Novo produto"}</DialogTitle>
          </DialogHeader>
          {draft && (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                save.mutate(draft);
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="m-cat">Categoria</Label>
                  <select id="m-cat" className={selectClass} value={draft.category} onChange={(e) => set({ category: e.target.value })}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {copy.pt.menu.categories[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-name">Nome</Label>
                  <Input id="m-name" required value={draft.name} onChange={(e) => set({ name: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-pt">Descrição / ingredientes (PT)</Label>
                <Textarea id="m-pt" rows={2} value={draft.description_pt ?? ""} onChange={(e) => set({ description_pt: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-en">Descrição / ingredientes (EN)</Label>
                <Textarea id="m-en" rows={2} value={draft.description_en ?? ""} onChange={(e) => set({ description_en: e.target.value })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="m-price">Preço (como aparece no site)</Label>
                  <Input id="m-price" placeholder="7,00 · 11,00 €" value={draft.price_label ?? ""} onChange={(e) => set({ price_label: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-diet">Indicação</Label>
                  <select
                    id="m-diet"
                    className={selectClass}
                    value={draft.diet ?? ""}
                    onChange={(e) => set({ diet: e.target.value === "" ? null : e.target.value })}
                  >
                    <option value="">Nenhuma</option>
                    <option value="vegan">Vegan</option>
                    <option value="vegetarian">Vegetariano</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-img">Fotografia (endereço da imagem)</Label>
                <Input id="m-img" type="url" placeholder="https://…" value={draft.image_url ?? ""} onChange={(e) => set({ image_url: e.target.value || null })} />
              </div>
              <div className="grid grid-cols-2 items-end gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="m-sort">Ordem</Label>
                  <Input id="m-sort" type="number" value={draft.sort_order ?? 0} onChange={(e) => set({ sort_order: Number(e.target.value) })} />
                </div>
                <div className="flex items-center gap-2 pb-2">
                  <Switch id="m-av" checked={draft.is_available ?? true} onCheckedChange={(v) => set({ is_available: v })} />
                  <Label htmlFor="m-av">Visível no site</Label>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={save.isPending}>
                  Guardar
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HoursAdmin() {
  const refresh = useRefresh();
  const hours = useQuery({
    queryKey: ["admin", "hours"],
    queryFn: async () => {
      const { data, error } = await supabase.from("opening_hours").select("*").order("weekday");
      if (error) throw error;
      return data;
    },
  });
  const exceptions = useQuery({
    queryKey: ["admin", "exceptions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("hours_exceptions").select("*").order("day");
      if (error) throw error;
      return data;
    },
  });
  const saveDay = useMutation({
    mutationFn: async (row: Tables<"opening_hours">) => {
      const { error } = await supabase
        .from("opening_hours")
        .update({ is_closed: row.is_closed, opens: row.opens, closes: row.closes })
        .eq("weekday", row.weekday);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Horário guardado");
      refresh();
    },
    onError: (e) => toast.error(`Não foi possível guardar: ${e.message}`),
  });
  const [ex, setEx] = useState({ day: "", is_closed: true, opens: "09:00", closes: "17:00", note_pt: "", note_en: "" });
  const addEx = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("hours_exceptions").upsert(
        { day: ex.day, is_closed: ex.is_closed, opens: ex.is_closed ? null : ex.opens, closes: ex.is_closed ? null : ex.closes, note_pt: ex.note_pt, note_en: ex.note_en },
        { onConflict: "day" },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Exceção guardada");
      refresh();
    },
    onError: (e) => toast.error(`Não foi possível guardar: ${e.message}`),
  });
  const delEx = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("hours_exceptions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  return (
    <div className="mt-4 space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-2xl">Horário semanal</h2>
        <ul className="mt-3 divide-y divide-border">
          {(hours.data ?? []).map((row) => (
            <DayRow key={`${row.weekday}-${row.updated_at}`} row={row} onSave={(r) => saveDay.mutate(r)} />
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-2xl">Feriados e dias especiais</h2>
        <form
          className="mt-3 grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            addEx.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="ex-day">Dia</Label>
            <Input id="ex-day" type="date" required value={ex.day} onChange={(e) => setEx({ ...ex, day: e.target.value })} />
          </div>
          <div className="flex items-center gap-2 pt-6">
            <Switch id="ex-closed" checked={ex.is_closed} onCheckedChange={(v) => setEx({ ...ex, is_closed: v })} />
            <Label htmlFor="ex-closed">Encerrado todo o dia</Label>
          </div>
          {!ex.is_closed && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="ex-open">Abre</Label>
                <Input id="ex-open" type="time" value={ex.opens} onChange={(e) => setEx({ ...ex, opens: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ex-close">Fecha</Label>
                <Input id="ex-close" type="time" value={ex.closes} onChange={(e) => setEx({ ...ex, closes: e.target.value })} />
              </div>
            </>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="ex-pt">Nota (PT)</Label>
            <Input id="ex-pt" value={ex.note_pt} onChange={(e) => setEx({ ...ex, note_pt: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ex-en">Nota (EN)</Label>
            <Input id="ex-en" value={ex.note_en} onChange={(e) => setEx({ ...ex, note_en: e.target.value })} />
          </div>
          <Button type="submit" className="sm:col-span-2 sm:justify-self-start" disabled={addEx.isPending}>
            Adicionar
          </Button>
        </form>
        <ul className="mt-4 divide-y divide-border">
          {(exceptions.data ?? []).map((e) => (
            <li key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <p className="min-w-0 truncate text-sm">
                <strong>{e.day}</strong> — {e.is_closed ? "Encerrado" : `${e.opens?.slice(0, 5)} – ${e.closes?.slice(0, 5)}`} {e.note_pt && `· ${e.note_pt}`}
              </p>
              <Button variant="ghost" size="icon" aria-label={`Apagar exceção de ${e.day}`} onClick={() => delEx.mutate(e.id)}>
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function DayRow({ row, onSave }: { row: Tables<"opening_hours">; onSave: (r: Tables<"opening_hours">) => void }) {
  const [r, setR] = useState(row);
  const name = copy.pt.weekdays[row.weekday] ?? "";
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <span className="w-24 font-medium capitalize">{name}</span>
      <Input aria-label={`${name}: abre`} type="time" className="w-28" disabled={r.is_closed} value={r.opens.slice(0, 5)} onChange={(e) => setR({ ...r, opens: e.target.value })} />
      <Input aria-label={`${name}: fecha`} type="time" className="w-28" disabled={r.is_closed} value={r.closes.slice(0, 5)} onChange={(e) => setR({ ...r, closes: e.target.value })} />
      <label className="flex items-center gap-2 text-sm">
        <Switch checked={r.is_closed} onCheckedChange={(v) => setR({ ...r, is_closed: v })} /> Encerrado
      </label>
      <Button size="sm" variant="outline" className="ml-auto" onClick={() => onSave(r)}>
        Guardar
      </Button>
    </li>
  );
}

function NoticesAdmin() {
  const refresh = useRefresh();
  const empty = { kind: "aviso", title_pt: "", title_en: "", body_pt: "", body_en: "" };
  const [n, setN] = useState(empty);
  const notices = useQuery({
    queryKey: ["admin", "notices"],
    queryFn: async () => {
      const { data, error } = await supabase.from("notices").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("notices").insert(n);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Publicado");
      setN(empty);
      refresh();
    },
    onError: (e) => toast.error(`Não foi possível publicar: ${e.message}`),
  });
  const toggle = useMutation({
    mutationFn: async (row: Tables<"notices">) => {
      const { error } = await supabase.from("notices").update({ is_active: !row.is_active }).eq("id", row.id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notices").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  return (
    <div className="mt-4 space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-2xl">Novo aviso ou novidade</h2>
        <form
          className="mt-3 grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            add.mutate();
          }}
        >
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="n-kind">Tipo</Label>
            <select id="n-kind" className={selectClass} value={n.kind} onChange={(e) => setN({ ...n, kind: e.target.value })}>
              <option value="aviso">Aviso especial</option>
              <option value="novidade">Novidade</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="n-tpt">Título (PT)</Label>
            <Input id="n-tpt" required value={n.title_pt} onChange={(e) => setN({ ...n, title_pt: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="n-ten">Título (EN)</Label>
            <Input id="n-ten" value={n.title_en} onChange={(e) => setN({ ...n, title_en: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="n-bpt">Texto (PT)</Label>
            <Textarea id="n-bpt" rows={2} value={n.body_pt} onChange={(e) => setN({ ...n, body_pt: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="n-ben">Texto (EN)</Label>
            <Textarea id="n-ben" rows={2} value={n.body_en} onChange={(e) => setN({ ...n, body_en: e.target.value })} />
          </div>
          <Button type="submit" className="sm:col-span-2 sm:justify-self-start" disabled={add.isPending}>
            Publicar
          </Button>
        </form>
      </section>
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-2xl">Publicados</h2>
        <ul className="mt-3 divide-y divide-border">
          {(notices.data ?? []).map((row) => (
            <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{row.title_pt}</p>
                <p className="truncate text-sm text-muted-foreground">{row.body_pt}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Switch aria-label={`Mostrar "${row.title_pt}" no site`} checked={row.is_active} onCheckedChange={() => toggle.mutate(row)} />
                <Button variant="ghost" size="icon" aria-label={`Apagar "${row.title_pt}"`} onClick={() => del.mutate(row.id)}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
          {(notices.data ?? []).length === 0 && <li className="py-3 text-sm text-muted-foreground">Ainda não há avisos.</li>}
        </ul>
      </section>
    </div>
  );
}
