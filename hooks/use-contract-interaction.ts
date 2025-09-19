"use client"

import { useState } from "react"
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { RateLimiter } from "@/lib/rate-limiter"

export function useContractInteraction() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { writeContract, data: hash } = useWriteContract()
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash,
  })

  const sendTransaction = async (config: any, options?: { requireRateLimit?: boolean }) => {
    setIsLoading(true)
    setError(null)

    try {
      // Check rate limiting for messages
      if (options?.requireRateLimit && !RateLimiter.canSendMessage()) {
        throw new Error(`Rate limit exceeded. You can send ${RateLimiter.getRemainingMessages()} more messages today.`)
      }

      // TODO: Add meta-transaction support via Biconomy trusted forwarder
      // For now, use direct wallet transactions
      const result = await writeContract(config)

      // Record message for rate limiting
      if (options?.requireRateLimit) {
        RateLimiter.recordMessage()
      }

      return result
    } catch (err: any) {
      console.error("Transaction error:", err)
      setError(err.message || "Transaction failed")
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  return {
    sendTransaction,
    isLoading: isLoading || isConfirming,
    error,
    hash,
  }
}
