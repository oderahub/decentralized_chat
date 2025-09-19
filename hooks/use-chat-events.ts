'use client'

import { useEffect, useState } from 'react'
import { usePublicClient, useAccount } from 'wagmi'
import { CONTRACT_ADDRESSES, USER_REGISTRY_ABI } from '@/lib/contracts'

interface Message {
  id: string
  chatId: string
  sender: string
  senderName: string
  senderAvatar?: string
  content: string
  timestamp: Date
  isOwn: boolean
  txHash: string
}

interface Chat {
  id: string
  type: 'direct' | 'group'
  name: string
  avatar?: string
  lastMessage?: string
  lastMessageTime?: Date
  unreadCount?: number
  participants?: string[]
  creator?: string
}

export function useChatEvents() {
  const { address } = useAccount()
  const publicClient = usePublicClient()
  const [messages, setMessages] = useState<Message[]>([])
  const [chats, setChats] = useState<Chat[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!publicClient || !address) {
      setIsLoading(false)
      return
    }

    const loadHistoricalData = async () => {
      try {
        setIsLoading(true)

        // Get latest block number
        const latestBlock = await publicClient.getBlockNumber()
        // Ensure both operands are BigInt
        const fromBlock = latestBlock > 9n ? latestBlock - 9n : 0n
        // Get all GroupCreated events (last 10 blocks)
        const groupEvents = await publicClient.getLogs({
          address: CONTRACT_ADDRESSES.CHAT_MANAGER as `0x${string}`,
          event: {
            type: 'event',
            name: 'GroupCreated',
            inputs: [
              { name: 'groupId', type: 'bytes32', indexed: true },
              { name: 'creator', type: 'address', indexed: true },
              { name: 'name', type: 'string', indexed: false }
            ]
          },
          fromBlock,
          toBlock: latestBlock
        })

        // Get all MessageSent events (last 10 blocks)
        const messageEvents = await publicClient.getLogs({
          address: CONTRACT_ADDRESSES.CHAT_MANAGER as `0x${string}`,
          event: {
            type: 'event',
            name: 'MessageSent',
            inputs: [
              { name: 'chatId', type: 'bytes32', indexed: true },
              { name: 'seq', type: 'uint256', indexed: false },
              { name: 'sender', type: 'address', indexed: true },
              { name: 'ts', type: 'uint256', indexed: false },
              { name: 'content', type: 'string', indexed: false }
            ]
          },
          fromBlock,
          toBlock: latestBlock
        })

        // Build chat map from group events
        const chatMap = new Map<string, Chat>()
        for (const event of groupEvents) {
          const { groupId, creator, name } = event.args as {
            groupId: string
            creator: string
            name: string
          }
          chatMap.set(groupId, {
            id: groupId,
            type: 'group',
            name,
            avatar: `/placeholder.svg?height=40&width=40&query=${name}`,
            creator: await resolveUsername(creator)
          })
        }

        // Build direct chat map from MessageSent events
        for (const event of messageEvents) {
          const { chatId, sender } = event.args as {
            chatId: string
            sender: string
          }
          if (!chatMap.has(chatId)) {
            // Direct chat, get other participant from events
            chatMap.set(chatId, {
              id: chatId,
              type: 'direct',
              name: 'Direct Chat',
              avatar: `/placeholder.svg?height=40&width=40&query=Direct`,
              participants: [sender] // Will be filled in below
            })
          }
        }

        // Fetch recent messages for each chat
        const allMessages: Message[] = []
        for (const [chatId, chat] of chatMap.entries()) {
          let recentMessages: any[] = []
          try {
            recentMessages = (await publicClient.readContract({
              address: CONTRACT_ADDRESSES.CHAT_MANAGER as `0x${string}`,
              abi: require('@/lib/contracts').CHAT_MANAGER_ABI,
              functionName: 'getRecentMessages',
              args: [chatId]
            })) as any[]
          } catch (err) {
            // No messages yet
            continue
          }
          for (let i = 0; i < recentMessages.length; i++) {
            const msg = recentMessages[i]
            const senderName = await resolveUsername(msg.sender)
            allMessages.push({
              id: `${chatId}-${i}`,
              chatId,
              sender: msg.sender,
              senderName,
              content: msg.content,
              timestamp: new Date(Number(msg.ts) * 1000),
              isOwn: msg.sender === address,
              txHash: ''
            })
          }
          // Update chat last message info
          if (recentMessages.length > 0) {
            const lastMsg = recentMessages[recentMessages.length - 1]
            chat.lastMessage = lastMsg.content
            chat.lastMessageTime = new Date(Number(lastMsg.ts) * 1000)
          }
        }

        setMessages(allMessages)
        let chatList = Array.from(chatMap.values())
        // Ensure the current user always has a direct chat
        if (
          address &&
          !chatList.some((chat) => chat.type === 'direct' && chat.participants?.includes(address))
        ) {
          // Fetch user profile from contract
          let username = address.slice(0, 6) + '...' + address.slice(-4)
          let avatar = '/placeholder.svg'
          try {
            const result = (await publicClient.readContract({
              address: CONTRACT_ADDRESSES.USER_REGISTRY as `0x${string}`,
              abi: USER_REGISTRY_ABI,
              functionName: 'getProfile',
              args: [address as `0x${string}`]
            })) as { user: string; username: string; cid: string; registeredAt: bigint }
            console.log('UserRegistry getProfile result:', result)
            if (result.username) username = result.username
            if (result.cid) avatar = `https://gateway.pinata.cloud/ipfs/${result.cid}`
          } catch (err) {
            console.error('Error fetching user profile for chat:', err)
          }
          chatList.unshift({
            id: `direct-${address}`,
            type: 'direct',
            name: username,
            avatar,
            participants: [address],
            lastMessage: 'Welcome to OnChain Chat!',
            lastMessageTime: new Date()
          })
        }
        setChats(chatList)
      } catch (error) {
        console.error('Error loading historical data:', error)
        setIsLoading(false)
      } finally {
        setIsLoading(false)
      }
    }

    const resolveUsername = async (address: string): Promise<string> => {
      try {
        const result = (await publicClient.readContract({
          address: CONTRACT_ADDRESSES.USER_REGISTRY as `0x${string}`,
          abi: USER_REGISTRY_ABI,
          functionName: 'getProfile',
          args: [address as `0x${string}`]
        })) as {
          user: `0x${string}`
          username: string
          cid: string
          registeredAt: bigint
        }
        return result.username || `${address.slice(0, 6)}...${address.slice(-4)}`
      } catch {
        return `${address.slice(0, 6)}...${address.slice(-4)}`
      }
    }

    loadHistoricalData()

    // Set up real-time event listeners
    const unsubscribeMessage = publicClient.watchEvent({
      address: CONTRACT_ADDRESSES.CHAT_MANAGER as `0x${string}`,
      event: {
        type: 'event',
        name: 'MessageSent',
        inputs: [
          { indexed: true, name: 'sender', type: 'address' },
          { indexed: true, name: 'recipient', type: 'address' },
          { indexed: false, name: 'message', type: 'string' },
          { indexed: false, name: 'timestamp', type: 'uint256' }
        ]
      },
      onLogs: async (logs) => {
        for (const log of logs) {
          const { sender, recipient, message, timestamp } = log.args as {
            sender: string
            recipient: string
            message: string
            timestamp: bigint
          }

          const senderName = await resolveUsername(sender)
          const chatId = [sender, recipient].sort().join('-')

          const newMessage: Message = {
            id: log.transactionHash + '-' + log.logIndex,
            chatId,
            sender,
            senderName,
            content: message,
            timestamp: new Date(Number(timestamp) * 1000),
            isOwn: sender === address,
            txHash: log.transactionHash
          }

          setMessages((prev) => {
            const chatMessages = prev.filter((m) => m.chatId === chatId)
            const otherMessages = prev.filter((m) => m.chatId !== chatId)

            // Add new message and keep only last 50 for this chat
            const updatedChatMessages = [...chatMessages, newMessage].slice(-50)

            return [...otherMessages, ...updatedChatMessages]
          })

          // Update chat last message
          setChats((prev) =>
            prev.map((chat) =>
              chat.id === chatId
                ? {
                    ...chat,
                    lastMessage: message,
                    lastMessageTime: new Date(Number(timestamp) * 1000)
                  }
                : chat
            )
          )
        }
      }
    })

    const unsubscribeGroup = publicClient.watchEvent({
      address: CONTRACT_ADDRESSES.CHAT_MANAGER as `0x${string}`,
      event: {
        type: 'event',
        name: 'GroupCreated',
        inputs: [
          { indexed: true, name: 'groupId', type: 'uint256' },
          { indexed: true, name: 'creator', type: 'address' },
          { indexed: false, name: 'groupName', type: 'string' }
        ]
      },
      onLogs: async (logs) => {
        for (const log of logs) {
          const { groupId, creator, groupName } = log.args as {
            groupId: bigint
            creator: string
            groupName: string
          }

          const newChat: Chat = {
            id: `group-${groupId}`,
            type: 'group',
            name: groupName,
            avatar: `/placeholder.svg?height=40&width=40&query=${groupName}`,
            creator: await resolveUsername(creator)
          }

          setChats((prev) => [newChat, ...prev])
        }
      }
    })

    return () => {
      unsubscribeMessage()
      unsubscribeGroup()
    }
  }, [publicClient, address])

  return {
    messages,
    chats,
    isLoading
  }
}
