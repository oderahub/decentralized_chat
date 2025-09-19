// Frontend rate limiting for messages
export class RateLimiter {
  private static readonly STORAGE_KEY = "chat_rate_limit"
  private static readonly MAX_MESSAGES_PER_DAY = 500

  static canSendMessage(): boolean {
    const today = new Date().toDateString()
    const stored = localStorage.getItem(this.STORAGE_KEY)

    if (!stored) {
      return true
    }

    const data = JSON.parse(stored)
    if (data.date !== today) {
      return true
    }

    return data.count < this.MAX_MESSAGES_PER_DAY
  }

  static recordMessage(): void {
    const today = new Date().toDateString()
    const stored = localStorage.getItem(this.STORAGE_KEY)

    let data = { date: today, count: 0 }
    if (stored) {
      const parsed = JSON.parse(stored)
      if (parsed.date === today) {
        data = parsed
      }
    }

    data.count += 1
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data))
  }

  static getRemainingMessages(): number {
    const today = new Date().toDateString()
    const stored = localStorage.getItem(this.STORAGE_KEY)

    if (!stored) {
      return this.MAX_MESSAGES_PER_DAY
    }

    const data = JSON.parse(stored)
    if (data.date !== today) {
      return this.MAX_MESSAGES_PER_DAY
    }

    return Math.max(0, this.MAX_MESSAGES_PER_DAY - data.count)
  }
}
