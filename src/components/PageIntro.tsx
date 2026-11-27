import Link from "next/link";
import { ArrowRight } from "lucide-react";
export default function PageIntro({kicker,title,lead,crumb="Inicio"}:{kicker:string,title:string,lead:string,crumb?:string}){return <section className="page-intro"><div className="site-container"><div className="breadcrumbs"><Link href="/">Inicio</Link><span>/</span><span>{crumb}</span></div><span className="eyebrow">{kicker}</span><h1>{title}</h1><p>{lead}</p></div></section>}
