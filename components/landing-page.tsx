"use client"

import { useState } from "react"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { useAccount } from "wagmi"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Shield, Users, Zap, Lock, Globe, ChevronRight, Menu, X } from "lucide-react"
import { UserRegistrationModal } from "@/components/user-registration-modal"

export function LandingPage() {
  const { isConnected } = useAccount()
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleGetStarted = () => {
    if (isConnected) {
      setIsRegistrationOpen(true)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">OnChain Chat</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#security" className="text-muted-foreground hover:text-foreground transition-colors">
                Security
              </a>
              <a href="#community" className="text-muted-foreground hover:text-foreground transition-colors">
                Community
              </a>
              <ConnectButton />
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button variant="ghost" size="sm" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-border py-4">
              <div className="flex flex-col space-y-4">
                <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
                  Features
                </a>
                <a href="#security" className="text-muted-foreground hover:text-foreground transition-colors">
                  Security
                </a>
                <a href="#community" className="text-muted-foreground hover:text-foreground transition-colors">
                  Community
                </a>
                <div className="pt-2">
                  <ConnectButton />
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-6">
              <Zap className="w-4 h-4 mr-2" />
              Powered by Ethereum
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-balance mb-6">
              Chat Securely on the <span className="text-primary">Blockchain</span>
            </h1>

            <p className="text-xl text-muted-foreground text-balance mb-8 max-w-2xl mx-auto">
              Experience truly decentralized messaging where your conversations are secured by Ethereum. No servers, no
              censorship, just pure peer-to-peer communication.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" className="text-lg px-8 py-6" onClick={handleGetStarted} disabled={!isConnected}>
                {isConnected ? "Let's Go" : "Connect Wallet First"}
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>

              {!isConnected && <p className="text-sm text-muted-foreground">Connect your wallet to get started</p>}
            </div>

            {/* Warning Banner */}
            <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg max-w-2xl mx-auto dark:bg-amber-950/20 dark:border-amber-800/30">
              <p className="text-sm text-amber-800 font-medium dark:text-amber-200">
                ⚠️ All messages are public on-chain. Never share sensitive information.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Why Choose OnChain Chat?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Built for the decentralized future with security and transparency at its core.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Globe className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Truly Decentralized</h3>
                <p className="text-muted-foreground">
                  No central servers or authorities. Your messages live on Ethereum, ensuring permanent availability and
                  censorship resistance.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Cryptographically Secure</h3>
                <p className="text-muted-foreground">
                  Every message is cryptographically signed and verified on-chain, providing unmatched security and
                  authenticity.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Real-Time Messaging</h3>
                <p className="text-muted-foreground">
                  Instant message delivery through blockchain events. Chat one-on-one or create groups with seamless
                  real-time updates.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="outline" className="mb-4">
                <Lock className="w-4 h-4 mr-2" />
                Enterprise Security
              </Badge>

              <h2 className="text-3xl lg:text-4xl font-bold mb-6">Security You Can Trust</h2>

              <p className="text-lg text-muted-foreground mb-8">
                Built on Ethereum's battle-tested infrastructure with additional security measures to protect your
                communications and identity.
              </p>

              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 bg-primary rounded-full" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Wallet-Based Authentication</h4>
                    <p className="text-muted-foreground">No passwords or personal data required</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 bg-primary rounded-full" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Rate Limiting Protection</h4>
                    <p className="text-muted-foreground">Built-in spam protection with 500 messages/day limit</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                    <div className="w-2 h-2 bg-primary rounded-full" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Immutable Message History</h4>
                    <p className="text-muted-foreground">All messages permanently stored on Ethereum</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-card border border-border rounded-2xl p-8 shadow-lg">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full" />
                    <span className="text-sm font-medium">Ethereum Mainnet Connected</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full" />
                    <span className="text-sm font-medium">Smart Contracts Verified</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full" />
                    <span className="text-sm font-medium">IPFS Storage Secured</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full" />
                    <span className="text-sm font-medium">Rate Limiting Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold">OnChain Chat</span>
              </div>
              <p className="text-muted-foreground mb-4 max-w-md">
                The future of decentralized communication. Built on Ethereum, secured by cryptography, owned by the
                community.
              </p>
              <p className="text-sm text-amber-700 font-medium dark:text-amber-300">
                🔒 All messages are public on-chain. Use responsibly.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <div className="space-y-2">
                <a href="#" className="block text-muted-foreground hover:text-foreground transition-colors">
                  Documentation
                </a>
                <a href="#" className="block text-muted-foreground hover:text-foreground transition-colors">
                  Smart Contracts
                </a>
                <a href="#" className="block text-muted-foreground hover:text-foreground transition-colors">
                  GitHub
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Community</h4>
              <div className="space-y-2">
                <a href="#" className="block text-muted-foreground hover:text-foreground transition-colors">
                  Discord
                </a>
                <a href="#" className="block text-muted-foreground hover:text-foreground transition-colors">
                  Twitter
                </a>
                <a href="#" className="block text-muted-foreground hover:text-foreground transition-colors">
                  Telegram
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-8 text-center">
            <p className="text-muted-foreground">© 2024 OnChain Chat. Built with ❤️ for the decentralized web.</p>
          </div>
        </div>
      </footer>

      {/* User Registration Modal */}
      <UserRegistrationModal open={isRegistrationOpen} onClose={() => setIsRegistrationOpen(false)} />
    </div>
  )
}
