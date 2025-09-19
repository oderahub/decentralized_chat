// lib/wagmi.ts
import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { http } from 'wagmi'
import { mainnet, sepolia } from 'wagmi/chains'

// Use `as const` to treat the array elements as literal types
const chains = [mainnet, sepolia] as const

// Define projectId and transports outside the function
const projectId = process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || 'your-project-id'
const transports = {
  [mainnet.id]: http('https://eth-mainnet.g.alchemy.com/v2/LnncsyF1iDv1LaiAtXIia'),
  [sepolia.id]: http('https://eth-sepolia.g.alchemy.com/v2/LnncsyF1iDv1LaiAtXIia')
}

export const getConfig = () => {
  if (typeof window === 'undefined') {
    return null
  }
  return getDefaultConfig({
    appName: 'OnChain Chat',
    projectId,
    chains,
    transports,
    ssr: true
  })
}
