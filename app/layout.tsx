import type { Metadata } from 'next';
import './style.css';
export const metadata: Metadata = {title:'AURORA — Your music, your space',description:'A private space for the music you own.'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}
