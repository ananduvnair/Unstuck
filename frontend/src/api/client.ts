import { Goal, Action } from '../types'

export class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = 'http://localhost:8000') {
    this.baseUrl = baseUrl
  }

  async getNextAction(goal: string, timeAvailable: number): Promise<{ goal: Goal; action: Action; next_action: string }> {
    const response = await fetch(`${this.baseUrl}/actions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        goal_text: goal,
        time_available: timeAvailable.toString()
      })
    })

    if (!response.ok) {
      throw new Error('Failed to get next action')
    }

    return response.json()
  }

  async getGoals(): Promise<Goal[]> {
    const response = await fetch(`${this.baseUrl}/goals`)
    
    if (!response.ok) {
      throw new Error('Failed to get goals')
    }

    return response.json()
  }

  async getGoal(id: number): Promise<Goal> {
    const response = await fetch(`${this.baseUrl}/goals/${id}`)
    
    if (!response.ok) {
      throw new Error('Failed to get goal')
    }

    return response.json()
  }

  async getActions(): Promise<Action[]> {
    const response = await fetch(`${this.baseUrl}/actions`)
    
    if (!response.ok) {
      throw new Error('Failed to get actions')
    }

    return response.json()
  }
}
