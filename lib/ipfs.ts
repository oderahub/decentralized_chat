// IPFS/Pinata integration for avatar uploads
export class IPFSService {
  private static readonly PINATA_API_URL = "https://api.pinata.cloud"

  static async uploadFile(file: File): Promise<string> {
    const jwt = process.env.NEXT_PUBLIC_PINATA_JWT
    if (!jwt) {
      throw new Error("Pinata JWT not configured")
    }

    const formData = new FormData()
    formData.append("file", file)

    const metadata = JSON.stringify({
      name: `avatar-${Date.now()}`,
      keyvalues: {
        type: "avatar",
      },
    })
    formData.append("pinataMetadata", metadata)

    const options = JSON.stringify({
      cidVersion: 1,
    })
    formData.append("pinataOptions", options)

    try {
      const response = await fetch(`${this.PINATA_API_URL}/pinning/pinFileToIPFS`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Failed to upload to IPFS")
      }

      const result = await response.json()
      return result.IpfsHash
    } catch (error) {
      console.error("IPFS upload error:", error)
      throw new Error("Failed to upload avatar to IPFS")
    }
  }

  static getIPFSUrl(cid: string): string {
    return `https://gateway.pinata.cloud/ipfs/${cid}`
  }
}
