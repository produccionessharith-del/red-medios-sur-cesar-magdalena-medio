import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { ArrowLeft, CalendarDays } from "lucide-react";
export const revalidate = 60;
export default async function NoticiaDetalle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) notFound();
  const client = createClient(url, key);
  const { data } = await client.from("articles").select("title,excerpt,body,cover_image_url,category,municipality,published_at")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (!data) notFound();
  return <main><SiteHeader/><article className="news-detail site-container"><Link className="inline-link" href="/noticias"><ArrowLeft size={16}/> Volver a noticias</Link>
    <span className="news-meta">{data.category || "REGIONAL"}{data.municipality ? ` · ${data.municipality}` : ""}</span><h1>{data.title}</h1>
    {data.published_at && <p className="news-date"><CalendarDays size={15}/>{new Date(data.published_at).toLocaleDateString("es-CO", {day:"numeric",month:"long",year:"numeric",timeZone:"America/Bogota"})}</p>}
    {data.cover_image_url && <img className="news-detail-cover" src={data.cover_image_url} alt={data.title}/>}
    {data.excerpt && <p className="news-detail-excerpt">{data.excerpt}</p>}
    <div className="news-body">{(data.body || "").split("\n").filter(Boolean).map((paragraph:string,i:number)=><p key={i}>{paragraph}</p>)}</div>
  </article><SiteFooter/></main>;
}
