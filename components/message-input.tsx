"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, AlertCircle, Loader2 } from "lucide-react"
import { RateLimiter } from "@/lib/rate-limiter"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/components/toast-provider"

interface MessageInputProps {
  onSendMessage: (content: string) => Promise<void>
  disabled?: boolean
}

export function MessageInput({ onSendMessage, disabled }: MessageInputProps) {
  const [message, setMessage] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [showRateLimit, setShowRateLimit] = useState(false)
  const { showToast } = useToast()

  const remainingMessages = RateLimiter.getRemainingMessages()
  const canSend = RateLimiter.canSendMessage()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!message.trim() || isSending || disabled) return

    if (message.length > 280) {
      showToast({
        type: "error",
        message: "Message too long. Maximum 280 characters allowed.",
      })
      return
    }

    if (!canSend) {
      setShowRateLimit(true)
      setTimeout(() => setShowRateLimit(false), 3000)
      showToast({
        type: "error",
        message: `Rate limit exceeded. You can send ${remainingMessages} more messages today.`,
      })
      return
    }

    setIsSending(true)
    try {
      await onSendMessage(message.trim())
      setMessage("")
      showToast({
        type: "success",
        message: "Message sent successfully!",
      })
    } catch (error: any) {
      console.error("Failed to send message:", error)
      showToast({
        type: "error",
        title: "Failed to send message",
        message: error.message || "Please try again.",
      })
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="space-y-2">
      {showRateLimit && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Rate limit exceeded. You can send {remainingMessages} more messages today.
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex space-x-2">
        <div className="flex-1 relative">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={disabled ? "Connecting..." : "Type a message... (max 280 characters)"}
            maxLength={280}
            className="pr-16"
            disabled={disabled || isSending}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            {message.length}/280
          </div>
        </div>

        <Button type="submit" disabled={!message.trim() || message.length > 280 || !canSend || disabled || isSending}>
          {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </form>

      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">Messages remaining today: {remainingMessages}</span>
        <span className="text-amber-600 font-medium">⚠️ All messages are public on-chain</span>
      </div>
    </div>
  )
}
