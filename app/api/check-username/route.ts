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
    const { username } = await request.json()

    if (!username) {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 })
    }

    const resolvedAddress = await publicClient.readContract({
      address: CONTRACT_ADDRESSES.USER_REGISTRY as `0x${string}`,
      abi: USER_REGISTRY_ABI,
      functionName: 'resolveName',
      args: [username]
    })

    const available = resolvedAddress === '0x0000000000000000000000000000000000000000'

    return NextResponse.json({ available })
  } catch (error) {
    console.error('Error checking username:', error)
    return NextResponse.json({ error: 'Failed to check username availability' }, { status: 500 })
  }
}
