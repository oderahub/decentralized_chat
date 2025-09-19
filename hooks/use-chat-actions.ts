'use client'

import { useState } from 'react'
import { useWriteContract, useAccount } from 'wagmi'
import { CONTRACT_ADDRESSES, CHAT_MANAGER_ABI } from '@/lib/contracts'
import { RateLimiter } from '@/lib/rate-limiter'

export function useChatActions() {
  const { address } = useAccount()
  const { writeContract, isPending } = useWriteContract()
  const [error, setError] = useState<string | null>(null)

  // Send a direct message using sendMessage(chatId, content)
  const sendDirectMessage = async (recipientAddress: string, message: string) => {
    if (!address) throw new Error('Wallet not connected')
    if (!RateLimiter.canSendMessage()) {
      throw new Error(
        `Rate limit exceeded. You can send ${RateLimiter.getRemainingMessages()} more messages today.`
      )
    }
    if (message.length > 280) {
      throw new Error('Message too long. Maximum 280 characters allowed.')
    }
    setError(null)
    try {
      // Generate one-to-one chatId using contract function
      // You may want to call this on-chain, but for now, use wagmi publicClient
      // This assumes you have a publicClient available, otherwise use viem directly
      const { publicClient } = require('wagmi')
      const chatId = await publicClient.readContract({
        address: CONTRACT_ADDRESSES.CHAT_MANAGER as `0x${string}`,
        abi: CHAT_MANAGER_ABI,
        functionName: 'getOneToOneChatId',
        args: [address, recipientAddress]
      })
      const result = await writeContract({
        address: CONTRACT_ADDRESSES.CHAT_MANAGER as `0x${string}`,
        abi: CHAT_MANAGER_ABI,
        functionName: 'sendMessage',
        args: [chatId, message]
      })
      RateLimiter.recordMessage()
      return result
    } catch (err: any) {
      const errorMessage = parseContractError(err)
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Send a group message using sendMessage(chatId, content)
  const sendGroupMessage = async (groupId: string, message: string) => {
    if (!address) throw new Error('Wallet not connected')
    if (!RateLimiter.canSendMessage()) {
      throw new Error(
        `Rate limit exceeded. You can send ${RateLimiter.getRemainingMessages()} more messages today.`
      )
    }
    if (message.length > 280) {
      throw new Error('Message too long. Maximum 280 characters allowed.')
    }
    setError(null)
    try {
      // groupId should be bytes32 string
      const result = await writeContract({
        address: CONTRACT_ADDRESSES.CHAT_MANAGER as `0x${string}`,
        abi: CHAT_MANAGER_ABI,
        functionName: 'sendMessage',
        args: [groupId as `0x${string}`, message]
      })
      RateLimiter.recordMessage()
      return result
    } catch (err: any) {
      const errorMessage = parseContractError(err)
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  const createGroup = async (groupName: string, members: string[]) => {
    if (!address) throw new Error('Wallet not connected')

    setError(null)

    try {
      // Convert member addresses to correct type
      const memberAddresses = members.map((m) => m as `0x${string}`)

      const result = await writeContract({
        address: CONTRACT_ADDRESSES.CHAT_MANAGER as `0x${string}`,
        abi: CHAT_MANAGER_ABI,
        functionName: 'createGroup',
        args: [groupName, memberAddresses]
      })

      return result
    } catch (err: any) {
      const errorMessage = parseContractError(err)
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  const parseContractError = (error: any): string => {
    if (error?.message?.includes('User rejected')) {
      return 'Transaction was rejected by user'
    }
    if (error?.message?.includes('insufficient funds')) {
      return 'Insufficient funds for transaction'
    }
    if (error?.message?.includes('message too long')) {
      return 'Message exceeds 280 character limit'
    }
    if (error?.message?.includes('rate limit')) {
      return 'Rate limit exceeded. Please wait before sending another message'
    }
    if (error?.message?.includes('not authorized')) {
      return 'You are not authorized to perform this action'
    }

    return error?.message || 'Transaction failed. Please try again.'
  }

  return {
    sendDirectMessage,
    sendGroupMessage,
    createGroup,
    isPending,
    error
  }
}
