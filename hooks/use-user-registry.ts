'use client'

import { useState } from 'react'
import { useWriteContract, useClient } from 'wagmi'
import { CONTRACT_ADDRESSES, USER_REGISTRY_ABI } from '@/lib/contracts'
import { type Address } from 'viem'
import { readContract, getLogs } from 'viem/actions'

interface UserProfile {
  username: string
  avatarCID: string
  address: Address
}

export function useUserRegistry() {
  const { writeContract, isPending: isRegistering } = useWriteContract()
  const [error, setError] = useState<string | null>(null)
  const publicClient = useClient() // Use the wagmi useClient hook

  const checkUsernameAvailability = async (username: string): Promise<boolean> => {
    if (!publicClient) {
      console.warn('Public client not available.')
      return false
    }
    try {
      // Use contract's resolveName function
      const result = (await readContract(publicClient, {
        address: CONTRACT_ADDRESSES.USER_REGISTRY as Address,
        abi: USER_REGISTRY_ABI,
        functionName: 'resolveName',
        args: [username]
      })) as string
      // If returned address is zero, username is available
      return result === '0x0000000000000000000000000000000000000000'
    } catch (err) {
      console.error('Error checking username availability:', err)
      // If error, assume not available to be safe
      return false
    }
  }

  const registerUser = async (username: string, avatarCID: string) => {
    setError(null)
    if (!publicClient) {
      const errorMessage = 'Web3 connection not established.'
      setError(errorMessage)
      throw new Error(errorMessage)
    }

    try {
      const available = await checkUsernameAvailability(username)
      if (!available) {
        const errorMessage = 'Username is no longer available'
        setError(errorMessage)
        throw new Error(errorMessage)
      }

      const txHash = await writeContract({
        address: CONTRACT_ADDRESSES.USER_REGISTRY as Address,
        abi: USER_REGISTRY_ABI,
        functionName: 'registerUsername',
        args: [username, avatarCID]
      })

      return txHash
    } catch (err: any) {
      let errorMessage = 'Registration failed. Please try again.'

      if (err.message?.includes('User rejected')) {
        errorMessage = 'Transaction was rejected by user'
      } else {
        console.error('Unknown registration error:', err)
      }

      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  return {
    registerUser,
    checkUsernameAvailability,
    isRegistering,
    error
  }
}

export function useGetUserProfile() {
  const publicClient = useClient()
  return async (address: Address): Promise<UserProfile | null> => {
    try {
      if (!publicClient) {
        return null
      }
      const result = (await readContract(publicClient, {
        address: CONTRACT_ADDRESSES.USER_REGISTRY as Address,
        abi: USER_REGISTRY_ABI,
        functionName: 'getProfile',
        args: [address]
      })) as { user: string; username: string; cid: string; registeredAt: bigint }
      if (!result || result.user === '0x0000000000000000000000000000000000000000') {
        return null
      }
      return {
        username: result.username,
        avatarCID: result.cid,
        address: address
      }
    } catch (err) {
      console.error('Error fetching user profile:', err)
      return null
    }
  }
}

export function useSearchUsers() {
  const publicClient = useClient()
  return async (query: string): Promise<UserProfile[]> => {
    try {
      if (!publicClient) {
        return []
      }
      const events = await getLogs(publicClient, {
        address: CONTRACT_ADDRESSES.USER_REGISTRY as Address,
        event: {
          type: 'event',
          name: 'ProfileRegistered',
          inputs: [
            { indexed: true, name: 'user', type: 'address' },
            { indexed: false, name: 'usernameOs', type: 'string' },
            { indexed: false, name: 'cid', type: 'string' }
          ]
        },
        fromBlock: 'earliest',
        toBlock: 'latest'
      })
      const users = events
        .map((event: any) => {
          const { user, usernameOs, cid } = event.args as {
            user: string
            usernameOs: string
            cid: string
          }
          return {
            username: usernameOs,
            avatarCID: cid,
            address: user as Address
          }
        })
        .filter((user: { username: string }) =>
          user.username.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 10)
      return users
    } catch (err) {
      console.error('Error searching users:', err)
      return []
    }
  }
}
