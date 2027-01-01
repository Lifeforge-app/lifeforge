export class PageSessionStore {
  private readonly PAGE_SESSION_HEADER = 'X-Page-Session'

  private pageSessionId: string | null = null

  appendToHeader(headers: Record<string, unknown>): void {
    const hasPageSession = Object.keys(headers).some(
      key => key.toLowerCase() === this.PAGE_SESSION_HEADER.toLowerCase()
    )

    if (!hasPageSession) {
      headers[this.PAGE_SESSION_HEADER] = this.getPageSessionId()
    }
  }

  private getPageSessionId(): string {
    if (!this.pageSessionId) {
      this.pageSessionId =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2)
    }

    return this.pageSessionId
  }
}

export const pageSessionStore = new PageSessionStore()
