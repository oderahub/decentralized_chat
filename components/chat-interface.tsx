"use client"

import { useState, useEffect } from "react"
import { useAccount } from "wagmi"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MessageCircle, Menu, MoreVertical } from "lucide-react"
import { ChatSidebar } from "@/components/chat-sidebar"
import { MessageList } from "@/components/message-list"
import { MessageInput } from "@/components/message-input"
import { CreateGroupModal } from "@/components/create-group-modal"
import { UserSearchModal } from "@/components/user-search-modal"
import { LoadingSpinner } from "@/components/loading-spinner"
import { useChatEvents } from "@/hooks/use-chat-events"
import { useChatActions } from "@/hooks/use-chat-actions"
import { useUserRegistry } from "@/hooks/use-user-registry"
import { useToast } from "@/components/toast-provider"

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

interface Message {
  id: string
  chatId: string
  sender: string
  senderName: string
  senderAvatar?: string
  content: string
  timestamp: Date
  isOwn: boolean
}

export function ChatInterface() {
  const { address, isConnected } = useAccount()
  const router = useRouter()
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false)
  const [isUserSearchOpen, setIsUserSearchOpen] = useState(false)

  const { messages, chats, isLoading } = useChatEvents()
  const { sendDirectMessage, sendGroupMessage, createGroup, isPending } = useChatActions()
  const { searchUsers } = useUserRegistry()
  const { showToast } = useToast()

  // Redirect if not connected
  useEffect(() => {
    if (!isConnected) {
      router.push("/")
    }
  }, [isConnected, router])

  useEffect(() => {
    if (chats.length > 0 && !selectedChat) {
      setSelectedChat(chats[0])
    }
  }, [chats, selectedChat])

  const handleSendMessage = async (content: string) => {
    if (!selectedChat || !address) return

    try {
      if (selectedChat.type === "direct") {
        // Find recipient address from participants
        const recipientAddress = selectedChat.participants?.find((p) => p !== address)
        if (recipientAddress) {
          await sendDirectMessage(recipientAddress, content)
        }
      } else if (selectedChat.type === "group") {
        await sendGroupMessage(selectedChat.id, content)
      }
    } catch (error: any) {
      console.error("Failed to send message:", error)
      // Error is already handled in the hook and shown via toast
    }
  }

  const handleStartDirectChat = async (username: string) => {
    // Check if chat already exists
    const existingChat = chats.find((chat) => chat.type === "direct" && chat.name === username)
    if (existingChat) {
      setSelectedChat(existingChat)
      return
    }

    showToast({
      type: "info",
      message: "Send a message to start the conversation!",
    })
  }

  const handleCreateGroup = async (groupName: string, members: string[]) => {
    try {
      await createGroup(groupName, members)
      showToast({
        type: "success",
        message: `Group "${groupName}" created successfully!`,
      })
    } catch (error: any) {
      console.error("Failed to create group:", error)
      // Error is already handled in the hook and shown via toast
    }
  }

  const filteredMessages = messages.filter((msg) => msg.chatId === selectedChat?.id)

  if (!isConnected) {
    return null
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your chats...</p>
          <p className="text-sm text-muted-foreground mt-1">This may take a moment while we sync with the blockchain</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex bg-background">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed lg:relative inset-y-0 left-0 z-50 w-80 bg-card border-r border-border
        transform transition-transform duration-200 ease-in-out lg:translate-x-0
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <ChatSidebar
          chats={chats}
          selectedChat={selectedChat}
          onSelectChat={setSelectedChat}
          onCreateGroup={() => setIsCreateGroupOpen(true)}
          onStartDirectChat={() => setIsUserSearchOpen(true)}
          onCloseSidebar={() => setIsSidebarOpen(false)}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="h-16 border-b border-border bg-card px-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setIsSidebarOpen(true)}>
                  <Menu className="w-5 h-5" />
                </Button>

                <Avatar className="w-10 h-10">
                  <AvatarImage src={selectedChat.avatar || "/placeholder.svg"} alt={selectedChat.name} />
                  <AvatarFallback>{selectedChat.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>

                <div>
                  <h2 className="font-semibold">{selectedChat.name}</h2>
                  {selectedChat.type === "group" && selectedChat.participants && (
                    <p className="text-sm text-muted-foreground">{selectedChat.participants.length} members</p>
                  )}
                </div>
              </div>

              <Button variant="ghost" size="sm">
                <MoreVertical className="w-5 h-5" />
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-hidden">
              <MessageList messages={filteredMessages} />
            </div>

            {/* Message Input */}
            <div className="border-t border-border bg-card p-4">
              <MessageInput onSendMessage={handleSendMessage} disabled={isPending} />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Select a chat to start messaging</h3>
              <p className="text-muted-foreground">Choose from your existing conversations or start a new one</p>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateGroupModal
        open={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        onCreateGroup={handleCreateGroup}
      />

      <UserSearchModal
        open={isUserSearchOpen}
        onClose={() => setIsUserSearchOpen(false)}
        onSelectUser={handleStartDirectChat}
      />
    </div>
  )
}
