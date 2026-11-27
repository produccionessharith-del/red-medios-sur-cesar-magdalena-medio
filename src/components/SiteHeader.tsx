"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
const links=[["Inicio","/"],["Quiénes somos","/nosotros"],["Noticias","/noticias"],["Medios asociados","/medios"],["Municipios","/municipios"],["Radio","/radio"],["Televisión","/television"],["Videos","/videos"]];
export default function SiteHeader(){
 const [open,setOpen]=useState(false);
 return <><div className="topline"><div className="site-container topline-inner"><span>UNA ALIANZA PARA UNIR VOCES Y CONSTRUIR REGIÓN</span><span>SUR DEL CESAR · MAGDALENA MEDIO</span></div></div>
 <header className="site-header"><div className="site-container header-inner">
 <Link href="/" className="site-brand" onClick={()=>setOpen(false)}><img src="/logo-red-regional.png" alt="Red Regional de Medios"/><span><b>RED REGIONAL DE MEDIOS</b><small>SUR DEL CESAR Y MAGDALENA MEDIO</small></span></Link>
 <button className="mobile-toggle" aria-label={open?"Cerrar menú":"Abrir menú"} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 <nav className={open?"main-nav nav-open":"main-nav"}>{links.map(([label,href])=><Link key={href} href={href} onClick={()=>setOpen(false)}>{label}</Link>)}<Link className="nav-join" href="/contacto" onClick={()=>setOpen(false)}>Vincular mi medio <ArrowUpRight size={15}/></Link></nav>
 </div></header></>;
}
