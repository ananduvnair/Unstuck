import { GoalInput } from './components/GoalInput'
import { GoalList } from './components/GoalList'
import { ActionDisplay } from './components/ActionDisplay'
import { ApiClient } from './api/client'
import { Goal, Action } from './types'

export class App extends HTMLElement {
  private apiClient: ApiClient
  private goalInput: GoalInput
  private goalList: GoalList
  private actionDisplay: ActionDisplay

  constructor() {
    super()
    this.apiClient = new ApiClient()
    this.goalInput = new GoalInput()
    this.goalList = new GoalList()
    this.actionDisplay = new ActionDisplay()
    
    this.render()
    this.setupEventListeners()
    this.loadGoals()
  }

  private render() {
    this.innerHTML = `
      <div class="container">
        <header>
          <h1>🎯 Unstuck</h1>
          <p class="tagline">Find your next actionable step</p>
        </header>
        <main>
          <section class="input-section">
            <div id="goal-input-container"></div>
          </section>
          <section class="action-section">
            <div id="action-display-container"></div>
          </section>
          <section class="goals-section">
            <h2>Recent Goals</h2>
            <div id="goal-list-container"></div>
          </section>
        </main>
      </div>
    `

    const goalInputContainer = this.querySelector('#goal-input-container')
    const actionDisplayContainer = this.querySelector('#action-display-container')
    const goalListContainer = this.querySelector('#goal-list-container')

    if (goalInputContainer) goalInputContainer.appendChild(this.goalInput)
    if (actionDisplayContainer) actionDisplayContainer.appendChild(this.actionDisplay)
    if (goalListContainer) goalListContainer.appendChild(this.goalList)
  }

  private setupEventListeners() {
    this.goalInput.addEventListener('submit', async (e: Event) => {
      const customEvent = e as CustomEvent
      const { goal, time } = customEvent.detail
      await this.handleGoalSubmit(goal, time)
    })
  }

  private async handleGoalSubmit(goal: string, time: number) {
    try {
      this.actionDisplay.showLoading()
      
      const response = await this.apiClient.getNextAction(goal, time)
      
      this.actionDisplay.showAction(response.next_action, time)
      
      await this.loadGoals()
    } catch (error) {
      console.error('Error getting next action:', error)
      this.actionDisplay.showError('Failed to get next action. Please try again.')
    }
  }

  private async loadGoals() {
    try {
      const goals = await this.apiClient.getGoals()
      this.goalList.setGoals(goals)
    } catch (error) {
      console.error('Error loading goals:', error)
    }
  }
}

customElements.define('unstuck-app', App)
