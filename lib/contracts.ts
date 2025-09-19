// Smart contract addresses and ABIs
export const CONTRACT_ADDRESSES = {
  USER_REGISTRY:
    process.env.NEXT_PUBLIC_USER_REGISTRY || '0x9FAb24bfB54Ab777f5AA1FAD113209D0b6BD361f',
  CHAT_MANAGER:
    process.env.NEXT_PUBLIC_CHAT_MANAGER || '0xD5A809d4B9BD37c65ee7e5216838f74035E3bc02',
  TRUSTED_FORWARDER: process.env.NEXT_PUBLIC_TRUSTED_FORWARDER || '' // TODO: Add for meta-transactions
} as const

// UserRegistry ABI (simplified for MVP)
export const USER_REGISTRY_ABI = [
  {
    inputs: [{ internalType: 'address', name: 'trustedForwarder', type: 'address' }],
    stateMutability: 'nonpayable',
    type: 'constructor'
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'string', name: 'usernameOs', type: 'string' },
      { indexed: false, internalType: 'string', name: 'cid', type: 'string' }
    ],
    name: 'ProfileRegistered',
    type: 'event'
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'string', name: 'cid', type: 'string' }
    ],
    name: 'ProfileUpdated',
    type: 'event'
  },
  {
    inputs: [],
    name: 'MAX_NAME_LENGTH',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'address', name: 'addr', type: 'address' }],
    name: 'getProfile',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'user', type: 'address' },
          { internalType: 'string', name: 'username', type: 'string' },
          { internalType: 'string', name: 'cid', type: 'string' },
          { internalType: 'uint256', name: 'registeredAt', type: 'uint256' }
        ],
        internalType: 'struct UserRegistry.Profile',
        name: '',
        type: 'tuple'
      }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'address', name: 'forwarder', type: 'address' }],
    name: 'isTrustedForwarder',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'string', name: '', type: 'string' }],
    name: 'nameToAddress',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'address', name: '', type: 'address' }],
    name: 'profiles',
    outputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'string', name: 'username', type: 'string' },
      { internalType: 'string', name: 'cid', type: 'string' },
      { internalType: 'uint256', name: 'registeredAt', type: 'uint256' }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [
      { internalType: 'string', name: 'chosenName', type: 'string' },
      { internalType: 'string', name: 'cid', type: 'string' }
    ],
    name: 'registerUsername',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'string', name: 'usernameOs', type: 'string' }],
    name: 'resolveName',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'trustedForwarder',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'string', name: 'cid', type: 'string' }],
    name: 'updatePicture',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  }
] as const

// ChatManager ABI (simplified for MVP)
// ChatManager ABI (full, correct ABI)
export const CHAT_MANAGER_ABI = [
  {
    type: 'constructor',
    inputs: [{ name: 'trustedForwarder', type: 'address', internalType: 'address' }],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'MAX_MESSAGE_LENGTH',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'RING_SIZE',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'addMember',
    inputs: [
      { name: 'groupId', type: 'bytes32', internalType: 'bytes32' },
      { name: 'member', type: 'address', internalType: 'address' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'createGroup',
    inputs: [
      { name: 'name', type: 'string', internalType: 'string' },
      { name: 'members', type: 'address[]', internalType: 'address[]' }
    ],
    outputs: [{ name: 'groupId', type: 'bytes32', internalType: 'bytes32' }],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'getOneToOneChatId',
    inputs: [
      { name: 'a', type: 'address', internalType: 'address' },
      { name: 'b', type: 'address', internalType: 'address' }
    ],
    outputs: [{ name: '', type: 'bytes32', internalType: 'bytes32' }],
    stateMutability: 'pure'
  },
  {
    type: 'function',
    name: 'getRecentMessages',
    inputs: [{ name: 'chatId', type: 'bytes32', internalType: 'bytes32' }],
    outputs: [
      {
        name: '',
        type: 'tuple[]',
        internalType: 'struct ChatManager.Message[]',
        components: [
          { name: 'sender', type: 'address', internalType: 'address' },
          { name: 'ts', type: 'uint256', internalType: 'uint256' },
          { name: 'content', type: 'string', internalType: 'string' }
        ]
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'groupCreator',
    inputs: [{ name: '', type: 'bytes32', internalType: 'bytes32' }],
    outputs: [{ name: '', type: 'address', internalType: 'address' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'groupMembers',
    inputs: [
      { name: '', type: 'bytes32', internalType: 'bytes32' },
      { name: '', type: 'uint256', internalType: 'uint256' }
    ],
    outputs: [{ name: '', type: 'address', internalType: 'address' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'isMember',
    inputs: [
      { name: '', type: 'bytes32', internalType: 'bytes32' },
      { name: '', type: 'address', internalType: 'address' }
    ],
    outputs: [{ name: '', type: 'bool', internalType: 'bool' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'isTrustedForwarder',
    inputs: [{ name: 'forwarder', type: 'address', internalType: 'address' }],
    outputs: [{ name: '', type: 'bool', internalType: 'bool' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'messageCount',
    inputs: [{ name: '', type: 'bytes32', internalType: 'bytes32' }],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'messageIndex',
    inputs: [{ name: '', type: 'bytes32', internalType: 'bytes32' }],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'sendMessage',
    inputs: [
      { name: 'chatId', type: 'bytes32', internalType: 'bytes32' },
      { name: 'content', type: 'string', internalType: 'string' }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  },
  {
    type: 'function',
    name: 'trustedForwarder',
    inputs: [],
    outputs: [{ name: '', type: 'address', internalType: 'address' }],
    stateMutability: 'view'
  },
  {
    type: 'event',
    name: 'GroupCreated',
    inputs: [
      { name: 'groupId', type: 'bytes32', indexed: true, internalType: 'bytes32' },
      { name: 'creator', type: 'address', indexed: true, internalType: 'address' },
      { name: 'name', type: 'string', indexed: false, internalType: 'string' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'MemberAdded',
    inputs: [
      { name: 'groupId', type: 'bytes32', indexed: true, internalType: 'bytes32' },
      { name: 'member', type: 'address', indexed: true, internalType: 'address' }
    ],
    anonymous: false
  },
  {
    type: 'event',
    name: 'MessageSent',
    inputs: [
      { name: 'chatId', type: 'bytes32', indexed: true, internalType: 'bytes32' },
      { name: 'seq', type: 'uint256', indexed: false, internalType: 'uint256' },
      { name: 'sender', type: 'address', indexed: true, internalType: 'address' },
      { name: 'ts', type: 'uint256', indexed: false, internalType: 'uint256' },
      { name: 'content', type: 'string', indexed: false, internalType: 'string' }
    ],
    anonymous: false
  }
] as const
