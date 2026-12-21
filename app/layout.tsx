import { Analytics } from '@vercel/analytics/next'
import { Cormorant_Garamond, DM_Sans } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import { SiteFooter } from '@/components/shared/site-footer'
import { SiteHeader } from '@/components/shared/site-header'
import { getSiteUrl } from '@/lib/site'
import './globals.css'

const displayFont = Cormorant_Garamond({
  variable: '--font-display',
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600'],
})

const bodyFont = DM_Sans({
  variable: '--font-body',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: 'Wolatari Multipurpose Farms | Fresh from Yenagoa',
    template: '%s | Wolatari Multipurpose Farms',
  },
  description: 'Browse poultry, fish and eggs from Wolatari Multipurpose Farms in Bayelsa. Contact an outlet to confirm price and availability.',
  applicationName: 'Wolatari Multipurpose Farms',
  keywords: ['Wolatari Farms', 'Yenagoa farm', 'Bayelsa poultry', 'Bayelsa fish', 'catfish', 'broiler chicken'],
  alternates: {
    canonical: './',
  },
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    siteName: 'Wolatari Multipurpose Farms',
    title: 'Wolatari Multipurpose Farms | Fresh from Yenagoa',
    description: 'Browse poultry, fish and eggs from Wolatari Multipurpose Farms in Bayelsa. Contact an outlet to confirm price and availability.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wolatari Multipurpose Farms | Fresh from Yenagoa',
    description: 'Browse poultry, fish and eggs from Wolatari Multipurpose Farms in Bayelsa. Contact an outlet to confirm price and availability.',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#F6F9F4',
  userScalable: true,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${displayFont.variable} ${bodyFont.variable} font-sans antialiased`}>
        <SiteHeader />
        {children}
        <SiteFooter />
        {process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  )
}
