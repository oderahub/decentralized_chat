"use client"

import { useEffect, useState } from "react"
import { usePublicClient } from "wagmi"
import { Badge } from "@/components/ui/badge"
import { Wifi, WifiOff } from "lucide-react"

export function ConnectionStatus() {
  const publicClient = usePublicClient()
  const [isConnected, setIsConnected] = useState(true)
  const [blockNumber, setBlockNumber] = useState<bigint | null>(null)

  useEffect(() => {
    if (!publicClient) return

    const checkConnection = async () => {
      try {
        const block = await publicClient.getBlockNumber()
        setBlockNumber(block)
        setIsConnected(true)
      } catch (error) {
        console.error("Connection check failed:", error)
        setIsConnected(false)
      }
    }

    // Check connection immediately
    checkConnection()

    // Check every 30 seconds
    const interval = setInterval(checkConnection, 30000)

    // Listen for new blocks
    const unsubscribe = publicClient.watchBlockNumber({
      onBlockNumber: (blockNumber) => {
        setBlockNumber(blockNumber)
        setIsConnected(true)
      },
      onError: (error) => {
        console.error("Block watch error:", error)
        setIsConnected(false)
      },
    })

    return () => {
      clearInterval(interval)
      unsubscribe()
    }
  }, [publicClient])

  return (
    <Badge variant={isConnected ? "default" : "destructive"} className="fixed bottom-4 left-4 z-40">
      {isConnected ? (
        <>
          <Wifi className="w-3 h-3 mr-1" />
          Connected {blockNumber && `(${blockNumber.toString()})`}
        </>
      ) : (
        <>
          <WifiOff className="w-3 h-3 mr-1" />
          Disconnected
        </>
      )}
    </Badge>
  )
}
