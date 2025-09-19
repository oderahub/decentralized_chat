import { type NextRequest, NextResponse } from 'next/server'
import { createPublicClient, http } from 'viem'
import { sepolia } from 'viem/chains'
import { CONTRACT_ADDRESSES } from '@/lib/contracts'

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http()
})

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json()

    if (!query) {
      return NextResponse.json({ users: [] })
    }

    // Get ProfileRegistered events to find users
    const events = await publicClient.getLogs({
      address: CONTRACT_ADDRESSES.USER_REGISTRY as `0x${string}`,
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

    // Filter users by query
    const users = events
      .map((event) => {
        const { user, usernameOs, cid } = event.args as {
          user: string
          usernameOs: string
          cid: string
        }

        return {
          username: usernameOs,
          avatarCID: cid,
          address: user
        }
      })
      .filter((user) => user.username.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 10) // Limit to 10 results

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Error searching users:', error)
    return NextResponse.json({ error: 'Failed to search users' }, { status: 500 })
  }
}
