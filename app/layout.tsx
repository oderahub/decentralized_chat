import type React from 'react'
import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { Providers } from './providers'
import { ErrorBoundary } from '@/components/error-boundary'
import { ToastProvider } from '@/components/toast-provider'
import { ConnectionStatus } from '@/components/connection-status'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: 'OnChain Chat - Decentralized Messaging',
  description: 'A modern on-chain chat dApp built with Next.js and Ethereum'
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <ErrorBoundary>
          <Suspense fallback={null}>
            <ToastProvider>
              <Providers>
                {children}
                <ConnectionStatus />
              </Providers>
            </ToastProvider>
          </Suspense>
        </ErrorBoundary>
        <Analytics />
      </body>
    </html>
  )
}
