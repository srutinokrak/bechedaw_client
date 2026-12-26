import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

import { cn } from "@/lib/utils";
import { SiteNavbar } from "@/components/site-navbar";
import { SiteFooter } from "@/components/site-footer";
import Chatbot from "@/components/chatbot";
import { FeedbackToasts } from "@/components/feedback-toasts";

const geist = Geist({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <body>
        <ThemeProvider>
         <FeedbackToasts />
         <SiteNavbar/>
          <div className="min-h-[calc(100vh-18rem)]">{children}
                    <Chatbot />
          </div>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  )
}
