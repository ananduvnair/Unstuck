import { Goal, Action } from '../types'

export class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = 'http://localhost:8000') {
    this.baseUrl = baseUrl
  }

  private getToken(): string {
    const token = localStorage.getItem('token')
    console.log('🔑 Token check:', {
      exists: !!token,
      length: token?.length,
      preview: token ? `${token.substring(0, 20)}...` : 'NULL',
      allKeys: Object.keys(localStorage)
    })
    return token || ''
  }

  async getNextAction(goal: string, timeAvailable: number): Promise<{ goal: Goal; steps: string[]; next_action: string }> {
    const token = this.getToken()

    console.log('🚀 Sending getNextAction request:', { goal, timeAvailable, token: token ? '✓ exists' : '✗ missing' })

    const response = await fetch(`${this.baseUrl}/actions?token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        goal_text: goal,
        time_available: timeAvailable.toString()
      })
    })

    console.log('📊 Response status:', response.status, response.statusText)

    if (!response.ok) {
      let errorDetail = ''
      try {
        const errorData = await response.json()
        console.error('📋 Error response body:', errorData)
        errorDetail = errorData.detail || JSON.stringify(errorData)
      } catch (e) {
        errorDetail = await response.text()
        console.error('📋 Error response text:', errorDetail)
      }
      console.error('❌ API Error:', errorDetail)
      throw new Error(errorDetail || `Failed to get next action: ${response.statusText}`)
    }

    const data = await response.json()
    console.log('✅ Got next action:', data)
    return data
  }

  async createGoal(goal_text: string, time_available: number): Promise<Goal> {
    const token = this.getToken()

    const response = await fetch(`${this.baseUrl}/goals?token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        goal_text,
        time_available: time_available.toString()
      })
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.detail || `Failed to create goal: ${response.statusText}`)
    }

    return response.json()
  }

  async getGoals(): Promise<Goal[]> {
    const token = this.getToken()

    const response = await fetch(`${this.baseUrl}/goals?token=${encodeURIComponent(token)}`)

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.detail || `Failed to get goals: ${response.statusText}`)
    }

    return response.json()
  }

  async getGoal(id: number): Promise<Goal> {
    const token = this.getToken()

    const response = await fetch(`${this.baseUrl}/goals/${id}?token=${encodeURIComponent(token)}`)

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.detail || `Failed to get goal: ${response.statusText}`)
    }

    return response.json()
  }

  async getActions(): Promise<Action[]> {
    const token = this.getToken()

    const response = await fetch(`${this.baseUrl}/actions?token=${encodeURIComponent(token)}`)

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.detail || `Failed to get actions: ${response.statusText}`)
    }

    return response.json()
  }
}
