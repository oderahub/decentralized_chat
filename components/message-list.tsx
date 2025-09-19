'use client'

import { useEffect, useRef, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { useUserRegistry } from '@/hooks/use-user-registry'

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

interface MessageListProps {
  messages: Message[]
}

export function MessageList({ messages }: MessageListProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const { getUserProfile } = useUserRegistry()
  const [profileCache, setProfileCache] = useState<
    Record<string, { username: string; avatarCID: string }>
  >({})

  useEffect(() => {
    // Fetch profiles for all senders in messages
    const uniqueAddresses = Array.from(new Set(messages.map((msg) => msg.sender)))
    uniqueAddresses.forEach(async (address) => {
      if (!profileCache[address]) {
        const profile = await getUserProfile(address)
        if (profile) {
          setProfileCache((prev) => ({
            ...prev,
            [address]: { username: profile.username, avatarCID: profile.avatarCID }
          }))
        }
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector(
        '[data-radix-scroll-area-viewport]'
      )
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (date: Date) => {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString()
    }
  }

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const dateKey = message.timestamp.toDateString()
    if (!groups[dateKey]) {
      groups[dateKey] = []
    }
    groups[dateKey].push(message)
    return groups
  }, {} as Record<string, Message[]>)

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">No messages yet</p>
          <p className="text-sm text-muted-foreground mt-1">Start the conversation!</p>
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
      <div className="space-y-6">
        {Object.entries(groupedMessages).map(([dateKey, dayMessages]) => (
          <div key={dateKey}>
            {/* Date Separator */}
            <div className="flex items-center justify-center mb-4">
              <div className="bg-muted px-3 py-1 rounded-full text-xs text-muted-foreground">
                {formatDate(new Date(dateKey))}
              </div>
            </div>

            {/* Messages for this date */}
            <div className="space-y-4">
              {dayMessages.map((message, index) => {
                const showAvatar =
                  index === 0 || dayMessages[index - 1].sender !== message.sender || !message.isOwn
                const senderProfile = profileCache[message.sender]
                const avatarUrl = senderProfile?.avatarCID
                  ? `https://gateway.pinata.cloud/ipfs/${senderProfile.avatarCID}`
                  : message.senderAvatar || '/placeholder.svg'
                const displayName = senderProfile?.username || message.senderName

                return (
                  <div
                    key={message.id}
                    className={cn(
                      'flex items-end space-x-2',
                      message.isOwn ? 'justify-end' : 'justify-start'
                    )}
                  >
                    {!message.isOwn && (
                      <Avatar className={cn('w-8 h-8', showAvatar ? 'opacity-100' : 'opacity-0')}>
                        <AvatarImage src={avatarUrl} alt={displayName} />
                        <AvatarFallback className="text-xs">
                          {displayName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}

                    <div
                      className={cn(
                        'max-w-[70%] rounded-2xl px-4 py-2 break-words',
                        message.isOwn
                          ? 'bg-primary text-primary-foreground rounded-br-md'
                          : 'bg-muted text-muted-foreground rounded-bl-md'
                      )}
                    >
                      {!message.isOwn && showAvatar && (
                        <p className="text-xs font-medium mb-1 opacity-70">{displayName}</p>
                      )}
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      <p
                        className={cn(
                          'text-xs mt-1 opacity-70',
                          message.isOwn ? 'text-primary-foreground' : 'text-muted-foreground'
                        )}
                      >
                        {formatTime(message.timestamp)}
                      </p>
                    </div>

                    {message.isOwn && <div className="w-8" />}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
