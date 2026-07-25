import Link from "next/link";

export function Navigation(){
  return <div className="navlinks"><Link href="/">Overview</Link><Link href="/studio">Creative Studio</Link><Link href="/architecture">Architecture</Link></div>;
}

export function MobileNavigation(){
  return <Link className="btn mobile" href="/studio">Open Studio</Link>;
}

export function Header(){
  return <header className="header"><nav className="container nav" aria-label="Primary navigation"><Link className="brand" href="/">BrandPilot <span>Local</span></Link><Navigation/><MobileNavigation/></nav></header>;
}

export function Footer(){
  return <footer className="footer"><div className="container"><span>BrandPilot Local · AMD AI DevMaster Hackathon</span><span>Prototype · honest mock mode</span></div></footer>;
}

export function PageContainer({children,className=""}:{children:React.ReactNode;className?:string}){
  return <div className={`container ${className}`.trim()}>{children}</div>;
}
