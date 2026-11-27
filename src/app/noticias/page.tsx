import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import PageIntro from "@/components/PageIntro";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { ArrowUpRight, Newspaper } from "lucide-react";

export const revalidate = 60;
async function getArticles() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  const client = createClient(url, key);
  const { data } = await client.from("articles").select("id,title,slug,excerpt,cover_image_url,category,municipality,published_at,is_featured")
    .eq("status", "published").order("is_featured", { ascending: false }).order("published_at", { ascending: false }).limit(30);
  return data ?? [];
}
export default async function Noticias() {
  const articles = await getArticles();
  return <main><SiteHeader/><PageIntro kicker="ACTUALIDAD REGIONAL" title="Noticias de nuestra región" lead="Información, historias y acontecimientos del Sur del Cesar y el Magdalena Medio." crumb="Noticias"/>
    <section className="news-page site-container">
      {articles.length ? <div className="public-news-grid">{articles.map((a:any)=><article className={`public-news-card ${a.is_featured ? "featured" : ""}`} key={a.id}>
        <Link href={`/noticias/${a.slug}`} className="public-news-image">{a.cover_image_url ? <img src={a.cover_image_url} alt={a.title}/> : <div className="news-image-fallback"><Newspaper size={36}/><span>RED REGIONAL DE MEDIOS</span></div>}</Link>
        <div className="public-news-copy"><span className="news-meta">{a.category || "REGIONAL"}{a.municipality ? ` · ${a.municipality}` : ""}</span><h2><Link href={`/noticias/${a.slug}`}>{a.title}</Link></h2><p>{a.excerpt || "Conoce esta información publicada por la Red Regional de Medios."}</p><Link className="inline-link" href={`/noticias/${a.slug}`}>Leer noticia <ArrowUpRight size={16}/></Link></div>
      </article>)}</div> : <div className="news-empty"><Newspaper size={36}/><h2>Pronto tendremos noticias</h2><p>Estamos preparando este espacio para compartir la actualidad de nuestros municipios y medios asociados.</p><Link className="button button-gold" href="/contacto">Vincula tu medio</Link></div>}
    </section><SiteFooter/></main>;
}
