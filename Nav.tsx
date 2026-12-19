import Link from "next/link";
export default function Nav(){return <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"><Link href="/" className="h text-xl">NEXTWAVE GALLERY<span className="ml-1.5 inline-block h-2 w-2 bg-signal"/></Link><Link href="/access" className="text-sm">Accéder</Link></nav>}
