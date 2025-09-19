"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Search, MessageCircle } from "lucide-react"

interface UserSearchModalProps {
  open: boolean
  onClose: () => void
  onSelectUser: (username: string) => void
}

interface User {
  username: string
  avatar?: string
  address: string
}

export function UserSearchModal({ open, onClose, onSelectUser }: UserSearchModalProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [isSearching, setIsSearching] = useState(false)

  // Mock search results for development
  const mockUsers: User[] = [
    {
      username: "alice.os",
      avatar: "/alice-in-wonderland.png",
      address: "0x123...abc",
    },
    {
      username: "bob.os",
      avatar: "/bob-portrait.png",
      address: "0x456...def",
    },
    {
      username: "charlie.os",
      avatar: "/abstract-figure-charlie.png",
      address: "0x789...ghi",
    },
  ]

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setIsSearching(true)
    // Simulate API call
    setTimeout(() => {
      const results = mockUsers.filter((user) => user.username.toLowerCase().includes(searchQuery.toLowerCase()))
      setSearchResults(results)
      setIsSearching(false)
    }, 500)
  }

  const handleSelectUser = (username: string) => {
    onSelectUser(username)
    setSearchQuery("")
    setSearchResults([])
    onClose()
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSearch()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Start Direct Chat</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search by username (e.g., alice.os)"
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch} disabled={!searchQuery.trim() || isSearching}>
              {isSearching ? "..." : "Search"}
            </Button>
          </div>

          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              <p className="text-sm text-muted-foreground">Search Results:</p>
              {searchResults.map((user) => (
                <div
                  key={user.address}
                  className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-accent cursor-pointer"
                  onClick={() => handleSelectUser(user.username)}
                >
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.username} />
                    <AvatarFallback>{user.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{user.username}</p>
                    <p className="text-sm text-muted-foreground">{user.address}</p>
                  </div>
                  <MessageCircle className="w-5 h-5 text-muted-foreground" />
                </div>
              ))}
            </div>
          )}

          {searchQuery && searchResults.length === 0 && !isSearching && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No users found</p>
              <p className="text-sm text-muted-foreground mt-1">Try searching for a different username</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
