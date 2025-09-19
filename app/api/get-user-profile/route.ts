import { type NextRequest, NextResponse } from 'next/server'
import { createPublicClient, http } from 'viem'
import { sepolia } from 'viem/chains'
import { CONTRACT_ADDRESSES, USER_REGISTRY_ABI } from '@/lib/contracts'

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http()
})

export async function POST(request: NextRequest) {
  try {
    const { address } = await request.json()

    if (!address) {
      return NextResponse.json({ error: 'Address is required' }, { status: 400 })
    }

    const result = await publicClient.readContract({
      address: CONTRACT_ADDRESSES.USER_REGISTRY as `0x${string}`,
      abi: USER_REGISTRY_ABI,
      functionName: 'getProfile',
      args: [address]
    })

    // result: { user, username, cid, registeredAt }
    const { username, cid } = result as {
      user: string
      username: string
      cid: string
      registeredAt: bigint
    }

    if (!username) {
      return NextResponse.json({ profile: null })
    }

    return NextResponse.json({
      profile: {
        username,
        avatarCID: cid,
        address
      }
    })
  } catch (error) {
    console.error('Error getting user profile:', error)
    return NextResponse.json({ error: 'Failed to get user profile' }, { status: 500 })
  }
}
