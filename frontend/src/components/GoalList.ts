import { Goal } from '../types'

export class GoalList extends HTMLElement {
  private goals: Goal[] = []

  constructor() {
    super()
    this.render()
  }

  setGoals(goals: Goal[]) {
    this.goals = goals.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    this.render()
  }

  private render() {
    if (this.goals.length === 0) {
      this.innerHTML = `
        <div class="empty-state">
          <p>No goals yet. Create your first one above!</p>
        </div>
      `
      return
    }

    const goalsHtml = this.goals.slice(0, 10).map(goal => `
      <div class="goal-card">
        <div class="goal-header">
          <span class="goal-time">⏱️ ${goal.time_available} min</span>
          <span class="goal-date">${this.formatDate(goal.created_at)}</span>
        </div>
        <p class="goal-text">${this.escapeHtml(goal.goal_text)}</p>
      </div>
    `).join('')

    this.innerHTML = `
      <div class="goal-list">
        ${goalsHtml}
      </div>
    `
  }

  private formatDate(dateString: string): string {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays < 7) return `${diffDays}d ago`
    
    return date.toLocaleDateString()
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }
}

customElements.define('goal-list', GoalList)
