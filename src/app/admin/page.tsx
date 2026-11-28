"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft, Plus, LogOut, Newspaper, Radio, Tv, Users, Save, Trash2,
  Pencil, Eye, EyeOff, RefreshCw, ShieldCheck, AlertCircle, CheckCircle2
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Profile = { full_name: string | null; role: "Miembro del equipo"; media_id: string | null };
type Article = {
  id: string; title: string; slug: string; excerpt: string | null; body: string | null;
  cover_image_url: string | null; category: string | null; municipality: string | null;
  status: "draft" | "published" | "archived"; is_featured: boolean; published_at: string | null;
  media_id: string | null; created_at: string;
};
type Media = { id: string; name: string; media_type: "television" | "radio" | "press" | "digital"; description: string | null; logo_url: string | null; website_url: string | null; live_url: string | null; municipality: string | null; is_active: boolean; slug: string; };
type MediaDraft = { name: string; media_type: "television" | "radio" | "digital"; description: string; logo_url: string; website_url: string; live_url: string; municipality: string; is_active: boolean; };
const emptyMedia: MediaDraft = { name: "", media_type: "radio", description: "", logo_url: "", website_url: "", live_url: "", municipality: "", is_active: true };
type Draft = {
  title: string; slug: string; excerpt: string; body: string; cover_image_url: string;
  category: string; municipality: string; status: "draft" | "published";
  is_featured: boolean; media_id: string;
};
const emptyDraft: Draft = {
  title: "", slug: "", excerpt: "", body: "", cover_image_url: "", category: "Actualidad",
  municipality: "", status: "draft", is_featured: false, media_id: ""
};
const slugify = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [media, setMedia] = useState<Media[]>([]);
  const [mediaDraft, setMediaDraft] = useState<MediaDraft>(emptyMedia);
  const [editingMediaId, setEditingMediaId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tab, setTab] = useState<"articles" | "media">("articles");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    setLoading(true); setError("");
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { setUserEmail(null); setProfile(null); setLoading(false); return; }
    setUserEmail(auth.user.email ?? null);
    // Cualquier usuario autenticado puede utilizar el panel.
    // No se consulta ni se exige un rol en public.profiles.
    setProfile({
      full_name: auth.user.user_metadata?.full_name ?? auth.user.email ?? null,
      role: "Miembro del equipo",
      media_id: null
    });
    const [{ data: a, error: articleError }, { data: m, error: mediaError }] = await Promise.all([
      supabase.from("articles").select("*").order("created_at", { ascending: false }),
      supabase.from("media_outlets").select("*").order("name")
    ]);
    if (articleError) setError(articleError.message);
    if (mediaError) setError(mediaError.message);
    setArticles((a ?? []) as Article[]);
    setMedia((m ?? []) as Media[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) loadDashboard();
      else { setUserEmail(null); setLoading(false); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) loadDashboard();
      else { setUserEmail(null); setProfile(null); setArticles([]); setLoading(false); }
    });
    return () => listener.subscription.unsubscribe();
  }, [loadDashboard]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(""); setMessage("");
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) setError(loginError.message === "Invalid login credentials" ? "Correo o contraseña incorrectos." : loginError.message);
    else setMessage("Acceso validado. Abriendo el panel…");
    setBusy(false);
  }
  async function handleLogout() {
    if (!supabase) return;
    await supabase.auth.signOut(); setProfile(null); setMessage("Sesión cerrada.");
  }
  function startEdit(article: Article) {
    setEditingId(article.id);
    setDraft({
      title: article.title, slug: article.slug, excerpt: article.excerpt ?? "", body: article.body ?? "",
      cover_image_url: article.cover_image_url ?? "", category: article.category ?? "Actualidad",
      municipality: article.municipality ?? "", status: article.status === "published" ? "published" : "draft",
      is_featured: article.is_featured, media_id: article.media_id ?? ""
    });
    setTab("articles");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function newArticle() { setEditingId(null); setDraft(emptyDraft); setTab("articles"); }
  async function saveArticle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userEmail) return;
    setBusy(true); setError(""); setMessage("");
    const payload = {
      title: draft.title.trim(), slug: (draft.slug || slugify(draft.title)).trim(),
      excerpt: draft.excerpt.trim() || null, body: draft.body.trim() || null,
      cover_image_url: draft.cover_image_url.trim() || null, category: draft.category || null,
      municipality: draft.municipality.trim() || null, status: draft.status,
      is_featured: draft.is_featured,
      published_at: draft.status === "published" ? new Date().toISOString() : null,
      media_id: draft.media_id || null
    };
    const result = editingId
      ? await supabase.from("articles").update(payload).eq("id", editingId)
      : await supabase.from("articles").insert({ ...payload, author_id: (await supabase.auth.getUser()).data.user?.id });
    if (result.error) setError(result.error.message.includes("articles_slug_key") ? "Ya existe una noticia con ese enlace (slug)." : result.error.message);
    else { setMessage(editingId ? "Noticia actualizada." : "Noticia guardada correctamente."); newArticle(); await loadDashboard(); }
    setBusy(false);
  }
  function editMedia(item: Media) {
    setEditingMediaId(item.id);
    setMediaDraft({ name: item.name, media_type: item.media_type === "press" ? "digital" : item.media_type, description: item.description ?? "", logo_url: item.logo_url ?? "", website_url: item.website_url ?? "", live_url: item.live_url ?? "", municipality: item.municipality ?? "", is_active: item.is_active });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function saveMedia(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!supabase) return;
    setBusy(true); setError(""); setMessage("");
    const payload = { ...mediaDraft, name: mediaDraft.name.trim(), slug: slugify(mediaDraft.name), description: mediaDraft.description.trim() || null, logo_url: mediaDraft.logo_url.trim() || null, website_url: mediaDraft.website_url.trim() || null, live_url: mediaDraft.live_url.trim() || null, municipality: mediaDraft.municipality.trim() || null };
    const result = editingMediaId ? await supabase.from("media_outlets").update(payload).eq("id", editingMediaId) : await supabase.from("media_outlets").insert(payload);
    if (result.error) setError(result.error.message.includes("media_outlets_slug_key") ? "Ya existe un medio con ese nombre o enlace." : result.error.message);
    else { setMessage(editingMediaId ? "Medio actualizado correctamente." : "Medio registrado correctamente."); setMediaDraft(emptyMedia); setEditingMediaId(null); await loadDashboard(); }
    setBusy(false);
  }
  async function deleteMedia(item: Media) {
    if (!supabase || !window.confirm(`¿Eliminar “${item.name}” del directorio?`)) return;
    const { error: e } = await supabase.from("media_outlets").delete().eq("id", item.id);
    if (e) setError(e.message); else { setMessage("Medio eliminado del directorio."); await loadDashboard(); }
  }

  async function changeStatus(article: Article, status: "published" | "draft") {
    if (!supabase) return;
    const { error: e } = await supabase.from("articles").update({
      status, published_at: status === "published" ? new Date().toISOString() : null
    }).eq("id", article.id);
    if (e) setError(e.message); else { setMessage(status === "published" ? "Noticia publicada." : "Noticia devuelta a borradores."); await loadDashboard(); }
  }
  async function deleteArticle(article: Article) {
    if (!supabase || !window.confirm(`¿Eliminar la noticia “${article.title}”? Esta acción no se puede deshacer.`)) return;
    const { error: e } = await supabase.from("articles").delete().eq("id", article.id);
    if (e) setError(e.message); else { setMessage("Noticia eliminada."); await loadDashboard(); }
  }

  const visibleArticles = articles.filter(a => filter === "all" || a.status === filter);
  const publishedCount = articles.filter(a => a.status === "published").length;
  const activeMediaCount = media.filter(m => m.is_active).length;
  const draftCount = articles.filter(a => a.status === "draft").length;

  return <main className="admin-shell">
    <header className="admin-top"><Link href="/" className="admin-back"><ArrowLeft size={16}/> Volver al portal</Link>
      <div className="admin-top-brand"><img src="/logo-red-regional.png" alt="Red Regional"/><span>RED REGIONAL <b>· ADMINISTRACIÓN</b></span></div>
      {userEmail && <button className="admin-logout" onClick={handleLogout}><LogOut size={16}/> Salir</button>}
    </header>
    <div className="admin-main">
      <div className="admin-welcome"><div><span className="admin-kicker">CENTRO DE GESTIÓN</span><h1>Panel administrativo</h1>
        <p>Administra las publicaciones y la presencia digital de los medios de la Red.</p></div>
        {profile && <span className="admin-role"><ShieldCheck size={15}/> Miembro del equipo</span>}
      </div>
      {!supabase ? <div className="admin-alert"><AlertCircle/> Configura NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en las variables de entorno de Vercel.</div>
      : !userEmail ? <section className="admin-login-card"><div className="admin-login-icon"><ShieldCheck size={25}/></div><h2>Ingreso seguro</h2><p>Ingresa con tu cuenta para gestionar los contenidos y recursos de la Red.</p>
        <form onSubmit={handleLogin} className="admin-form">
          <label htmlFor="admin-email">Correo electrónico</label><input id="admin-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="tu correo"/>
          <label htmlFor="admin-password">Contraseña</label><input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Tu contraseña"/>
          <button className="admin-primary" type="submit" disabled={busy}>{busy ? "Verificando…" : "Ingresar al panel"}</button>
        </form><small>El panel está disponible para cualquier cuenta que haya iniciado sesión.</small>
      </section>
      : loading ? <div className="admin-loading"><RefreshCw className="spin"/> Cargando panel…</div>
      : !profile ? <section className="admin-login-card"><div className="admin-login-icon"><LockIcon/></div><h2>Sesión no disponible</h2><p>No fue posible validar tu sesión. Cierra sesión e ingresa nuevamente.</p><button className="admin-primary" onClick={handleLogout}>Cerrar sesión</button></section>
      : <>
        <div className="admin-stats">
          <div><span>NOTICIAS REGISTRADAS</span><b>{articles.length}</b><Newspaper/></div>
          <div><span>PUBLICADAS</span><b>{publishedCount}</b><Eye/></div>
          <div><span>BORRADORES</span><b>{draftCount}</b><Pencil/></div>
          <div><span>MEDIOS ACTIVOS</span><b>{activeMediaCount}</b><Users/></div>
        </div>
        <nav className="admin-tabs"><button className={tab==="articles"?"active":""} onClick={()=>setTab("articles")}><Newspaper size={17}/> Noticias</button><button className={tab==="media"?"active":""} onClick={()=>setTab("media")}><Users size={17}/> Medios asociados</button></nav>
        {tab === "articles" ? <div className="admin-content-grid">
          <section className="admin-editor">
            <div className="admin-section-title"><div><span className="admin-kicker">{editingId ? "EDITAR CONTENIDO" : "NUEVA PUBLICACIÓN"}</span><h2>{editingId ? "Editar noticia" : "Redactar noticia"}</h2></div>
              {editingId && <button className="admin-text-button" onClick={newArticle}>Cancelar edición</button>}</div>
            <form className="admin-form" onSubmit={saveArticle}>
              <label htmlFor="article-title">Titular *</label><input id="article-title" required maxLength={180} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value,slug: editingId ? draft.slug : slugify(e.target.value)})} placeholder="Escribe el titular de la noticia"/>
              <label htmlFor="article-slug">Enlace / slug *</label><input id="article-slug" required value={draft.slug} onChange={e=>setDraft({...draft,slug:slugify(e.target.value)})} placeholder="titular-de-la-noticia"/>
              <label htmlFor="article-excerpt">Resumen</label><textarea id="article-excerpt" rows={3} maxLength={320} value={draft.excerpt} onChange={e=>setDraft({...draft,excerpt:e.target.value})} placeholder="Una síntesis breve para mostrar en el portal"/>
              <label htmlFor="article-body">Contenido</label><textarea id="article-body" rows={9} value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})} placeholder="Desarrolla aquí el contenido de la noticia…"/>
              <label htmlFor="article-image">URL de fotografía de portada</label><input id="article-image" type="url" value={draft.cover_image_url} onChange={e=>setDraft({...draft,cover_image_url:e.target.value})} placeholder="https://…"/>
              <div className="admin-two-fields"><div><label htmlFor="article-category">Categoría</label><select id="article-category" value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}><option>Actualidad</option><option>Comunidad</option><option>Política</option><option>Cultura</option><option>Deportes</option><option>Economía</option><option>Educación</option><option>Judicial</option><option>Medio ambiente</option></select></div>
                <div><label htmlFor="article-municipality">Municipio</label><input id="article-municipality" value={draft.municipality} onChange={e=>setDraft({...draft,municipality:e.target.value})} placeholder="Ej. Aguachica"/></div></div>
              <label htmlFor="article-media">Medio que publica</label><select id="article-media" value={draft.media_id} onChange={e=>setDraft({...draft,media_id:e.target.value})}><option value="">Red Regional / Sin asignar</option>{media.filter(m=>m.is_active).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>
              <label htmlFor="article-status">Estado de publicación</label><select id="article-status" value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value as "draft" | "published"})}><option value="draft">Guardar como borrador</option><option value="published">Publicar ahora</option></select>
              <label className="admin-check"><input type="checkbox" checked={draft.is_featured} onChange={e=>setDraft({...draft,is_featured:e.target.checked})}/> Destacar en portada</label>
              <div className="admin-form-actions"><button className="admin-primary" type="submit" disabled={busy}><Save size={16}/>{busy ? "Guardando…" : draft.status === "published" ? "Guardar y publicar" : editingId ? "Guardar cambios" : "Guardar borrador"}</button></div>
              <small>Al guardar, puedes dejar la noticia como borrador o publicarla. El contenido se mostrará en el portal cuando su estado sea “publicado”.</small>
            </form>
          </section>
          <section className="admin-list-panel"><div className="admin-section-title"><div><span className="admin-kicker">CONTENIDO EDITORIAL</span><h2>Noticias</h2></div><button className="admin-icon-button" title="Actualizar" onClick={loadDashboard}><RefreshCw size={17}/></button></div>
            <div className="admin-filter">{(["all","published","draft"] as const).map(f=><button key={f} className={filter===f?"active":""} onClick={()=>setFilter(f)}>{f==="all"?"Todas":f==="published"?"Publicadas":"Borradores"}</button>)}</div>
            <div className="admin-article-list">{visibleArticles.length===0 ? <div className="admin-empty"><Newspaper size={28}/><b>Aún no hay noticias</b><span>Utiliza el formulario para crear la primera publicación.</span></div> : visibleArticles.map(a=><article className="admin-article-item" key={a.id}>
              {a.cover_image_url ? <img src={a.cover_image_url} alt="" /> : <div className="admin-article-placeholder"><Newspaper/></div>}
              <div className="admin-article-info"><span className={`admin-status ${a.status}`}>{a.status==="published"?"PUBLICADA":a.status==="draft"?"BORRADOR":"ARCHIVADA"}</span><h3>{a.title}</h3><small>{a.category || "Sin categoría"}{a.municipality ? ` · ${a.municipality}` : ""}</small>
                <div className="admin-article-actions"><button onClick={()=>startEdit(a)}><Pencil size={14}/> Editar</button>{a.status==="published"?<button onClick={()=>changeStatus(a,"draft")}><EyeOff size={14}/> Despublicar</button>:<button onClick={()=>changeStatus(a,"published")}><Eye size={14}/> Publicar</button>}<button className="danger" onClick={()=>deleteArticle(a)}><Trash2 size={14}/> Eliminar</button></div>
              </div></article>)}</div>
          </section>
        </div> : <section className="admin-editor admin-media-panel"><div className="admin-section-title"><div><span className="admin-kicker">DIRECTORIO DE LA RED</span><h2>{editingMediaId ? "Editar medio asociado" : "Registrar medio asociado"}</h2></div>{editingMediaId && <button className="admin-text-button" onClick={()=>{setEditingMediaId(null);setMediaDraft(emptyMedia)}}>Cancelar</button>}</div>
          <p>Registra emisoras, canales de televisión y medios digitales. Los registros activos aparecerán automáticamente en el directorio público.</p>
          <form className="admin-form" onSubmit={saveMedia}>
            <label htmlFor="media-name">Nombre del medio *</label><input id="media-name" required value={mediaDraft.name} onChange={e=>setMediaDraft({...mediaDraft,name:e.target.value})} placeholder="Nombre de la emisora, canal o portal"/>
            <label htmlFor="media-type">Tipo de medio *</label><select id="media-type" value={mediaDraft.media_type} onChange={e=>setMediaDraft({...mediaDraft,media_type:e.target.value as MediaDraft["media_type"]})}><option value="radio">Radio – Emisoras</option><option value="television">Televisión – Canales</option><option value="digital">Medios digitales</option></select>
            <label htmlFor="media-description">Descripción</label><textarea id="media-description" rows={3} value={mediaDraft.description} onChange={e=>setMediaDraft({...mediaDraft,description:e.target.value})} placeholder="Breve presentación del medio"/>
            <label htmlFor="media-logo">URL del logo</label><input id="media-logo" type="url" value={mediaDraft.logo_url} onChange={e=>setMediaDraft({...mediaDraft,logo_url:e.target.value})} placeholder="https://..."/>
            <label htmlFor="media-web">Página web o enlace principal</label><input id="media-web" type="url" value={mediaDraft.website_url} onChange={e=>setMediaDraft({...mediaDraft,website_url:e.target.value})} placeholder="https://..."/>
            <label htmlFor="media-live">Enlace del reproductor o señal en vivo (radio o TV)</label><input id="media-live" type="url" value={mediaDraft.live_url} onChange={e=>setMediaDraft({...mediaDraft,live_url:e.target.value})} placeholder="URL de audio para radio o enlace de inserción para TV"/>
            <label htmlFor="media-city">Municipio</label><input id="media-city" value={mediaDraft.municipality} onChange={e=>setMediaDraft({...mediaDraft,municipality:e.target.value})} placeholder="Ej. Aguachica"/>
            <label className="admin-check"><input type="checkbox" checked={mediaDraft.is_active} onChange={e=>setMediaDraft({...mediaDraft,is_active:e.target.checked})}/> Mostrar en el directorio público</label>
            <div className="admin-form-actions"><button className="admin-primary" type="submit" disabled={busy}><Save size={16}/>{busy ? "Guardando…" : editingMediaId ? "Guardar cambios" : "Registrar medio"}</button></div>
          </form>
          <div className="admin-section-title media-list-heading"><div><span className="admin-kicker">DIRECTORIO</span><h2>Medios registrados ({media.length})</h2></div></div>
          {media.length ? <div className="admin-media-list">{media.map(m=><div className="admin-media-row" key={m.id}>{m.logo_url ? <img src={m.logo_url} alt=""/> : <span className="admin-media-icon">{m.media_type==="radio"?<Radio size={18}/>:m.media_type==="television"?<Tv size={18}/>:<Newspaper size={18}/>}</span>}<b>{m.name}<small>{m.media_type==="radio"?"Radio":m.media_type==="television"?"Televisión":"Medio digital"} · {m.municipality || "Sin municipio"}</small></b><span className={m.is_active?"media-active":"media-inactive"}>{m.is_active?"Activo":"Oculto"}</span><button onClick={()=>editMedia(m)} title="Editar"><Pencil size={15}/></button><button className="danger" onClick={()=>deleteMedia(m)} title="Eliminar"><Trash2 size={15}/></button></div>)}</div> : <div className="admin-empty"><Users size={28}/><b>No hay medios registrados todavía</b><span>Utiliza el formulario para agregar el primero.</span></div>}
        </section>}
      </>}
      {(error || message) && <div className={error?"admin-alert":"admin-success"}>{error ? <AlertCircle size={17}/> : <CheckCircle2 size={17}/>} {error || message}</div>}
    </div>
    <footer className="admin-footer">RED REGIONAL DE MEDIOS · SUR DEL CESAR Y MAGDALENA MEDIO</footer>
  </main>;
}
function LockIcon(){return <ShieldCheck size={25}/>}
