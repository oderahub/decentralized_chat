"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { MessageCircle, Users, Search, Settings, LogOut, X } from "lucide-react"

interface Chat {
  id: string
  type: "direct" | "group"
  name: string
  avatar?: string
  lastMessage?: string
  lastMessageTime?: Date
  unreadCount?: number
  participants?: string[]
  creator?: string
}

interface ChatSidebarProps {
  chats: Chat[]
  selectedChat: Chat | null
  onSelectChat: (chat: Chat) => void
  onCreateGroup: () => void
  onStartDirectChat: () => void
  onCloseSidebar: () => void
}

export function ChatSidebar({
  chats,
  selectedChat,
  onSelectChat,
  onCreateGroup,
  onStartDirectChat,
  onCloseSidebar,
}: ChatSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  const filteredChats = chats.filter((chat) => chat.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (minutes < 1) return "now"
    if (minutes < 60) return `${minutes}m`
    if (hours < 24) return `${hours}h`
    return `${days}d`
  }

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">Chats</span>
          </div>

          <Button variant="ghost" size="sm" className="lg:hidden" onClick={onCloseSidebar}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 space-y-2">
        <Button variant="outline" className="w-full justify-start bg-transparent" onClick={onStartDirectChat}>
          <MessageCircle className="w-4 h-4 mr-2" />
          Start Direct Chat
        </Button>
        <Button variant="outline" className="w-full justify-start bg-transparent" onClick={onCreateGroup}>
          <Users className="w-4 h-4 mr-2" />
          Create Group
        </Button>
      </div>

      <Separator />

      {/* Chat List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {filteredChats.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No chats found</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  className={`
                    p-3 rounded-lg cursor-pointer transition-colors hover:bg-accent
                    ${selectedChat?.id === chat.id ? "bg-accent" : ""}
                  `}
                  onClick={() => onSelectChat(chat)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={chat.avatar || "/placeholder.svg"} alt={chat.name} />
                        <AvatarFallback>{chat.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      {chat.type === "group" && (
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                          <Users className="w-3 h-3 text-primary-foreground" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium truncate">{chat.name}</h3>
                        {chat.lastMessageTime && (
                          <span className="text-xs text-muted-foreground">{formatTime(chat.lastMessageTime)}</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-1">
                        <p className="text-sm text-muted-foreground truncate">
                          {chat.lastMessage || "No messages yet"}
                        </p>
                        {chat.unreadCount && chat.unreadCount > 0 && (
                          <Badge variant="destructive" className="text-xs px-2 py-0.5 min-w-[20px] h-5">
                            {chat.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <div className="flex space-x-2">
          <Button variant="ghost" size="sm" className="flex-1" onClick={() => router.push("/")}>
            <LogOut className="w-4 h-4 mr-2" />
            Exit
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
