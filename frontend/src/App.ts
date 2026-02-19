import { GoalInput } from './components/GoalInput'
import { GoalList } from './components/GoalList'
import { ActionDisplay } from './components/ActionDisplay'
import './components/Login'
import './components/SignUp'
import { ApiClient } from './api/client'


export class App extends HTMLElement {
  private apiClient: ApiClient
  private goalInput?: GoalInput
  private goalList?: GoalList
  private actionDisplay?: ActionDisplay
  private isAuthenticated: boolean = false
  private _userId?: number
  private isDark: boolean = true

  constructor() {
    super()
    this.apiClient = new ApiClient()
    this.style.display = 'block'
    this.style.width = '100%'
    // Load saved theme
    const saved = localStorage.getItem('theme')
    this.isDark = saved !== 'light'
    document.documentElement.setAttribute('data-theme', this.isDark ? 'dark' : 'light')
    this.checkAuthentication()
  }

  private checkAuthentication() {
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('userId')

    if (token && userId) {
      this.isAuthenticated = true
      this._userId = parseInt(userId)
      this.renderMain()
      this.setupMainApp()
    } else {
      this.isAuthenticated = false
      this.renderLogin()
    }
  }

  private renderLogin() {
    this.innerHTML = ''

    const login = document.createElement('login-element') as any
    login.setOnLogin((_token: string, userId: number) => {
      this.isAuthenticated = true
      this._userId = userId
      this.renderMain()
      this.setupMainApp()
    })
    login.setOnSwitchToSignup(() => this.renderSignUp())

    this.appendChild(login)
  }

  private renderSignUp() {
    this.innerHTML = ''

    const signUp = document.createElement('signup-element') as any
    signUp.setOnSignUp((_token: string, userId: number) => {
      this.isAuthenticated = true
      this._userId = userId
      this.renderMain()
      this.setupMainApp()
    })
    signUp.setOnSwitchToLogin(() => this.renderLogin())

    this.appendChild(signUp)
  }

  private renderMain() {
    this.goalInput = new GoalInput()
    this.goalList = new GoalList()
    this.actionDisplay = new ActionDisplay()

    this.innerHTML = `
      <div class="container">
        <header>
          <h1>⚡ UNSTUCK</h1>
          <p class="tagline">// Your AI-powered action engine</p>
          <div class="header-controls">
            <button id="theme-toggle" class="theme-toggle">${this.isDark ? '☀️ Light' : '🌙 Dark'}</button>
            <button id="logout-btn" class="logout-btn">⏻ Logout</button>
          </div>
        </header>
        <main>
          <section class="input-section">
            <div id="goal-input-container"></div>
          </section>
          <section class="action-section">
            <div id="action-display-container"></div>
          </section>
          <section class="goals-section">
            <h2>// Recent Goals</h2>
            <div id="goal-list-container"></div>
          </section>
        </main>
      </div>
    `

    const goalInputContainer = this.querySelector('#goal-input-container')
    const actionDisplayContainer = this.querySelector('#action-display-container')
    const goalListContainer = this.querySelector('#goal-list-container')
    const logoutBtn = this.querySelector('#logout-btn')
    const themeToggle = this.querySelector('#theme-toggle')

    if (goalInputContainer && this.goalInput) goalInputContainer.appendChild(this.goalInput)
    if (actionDisplayContainer && this.actionDisplay) actionDisplayContainer.appendChild(this.actionDisplay)
    if (goalListContainer && this.goalList) goalListContainer.appendChild(this.goalList)

    themeToggle?.addEventListener('click', () => {
      this.isDark = !this.isDark
      const theme = this.isDark ? 'dark' : 'light'
      document.documentElement.setAttribute('data-theme', theme)
      localStorage.setItem('theme', theme)
        ; (themeToggle as HTMLButtonElement).textContent = this.isDark ? '☀️ Light' : '🌙 Dark'
    })

    logoutBtn?.addEventListener('click', () => {
      localStorage.removeItem('token')
      localStorage.removeItem('userId')
      this.isAuthenticated = false
      this.renderLogin()
    })
  }

  private setupMainApp() {
    this.setupEventListeners()
    this.loadGoals()
  }

  private setupEventListeners() {
    if (!this.goalInput) return

    this.goalInput.addEventListener('submit', async (e: Event) => {
      const customEvent = e as CustomEvent
      const { goal, time } = customEvent.detail
      await this.handleGoalSubmit(goal, time)
    })
  }

  private async handleGoalSubmit(goal: string, time: number) {
    try {
      if (this.actionDisplay) {
        this.actionDisplay.showLoading()
      }

      console.log('📝 Submitting goal:', goal, 'time:', time)
      const response = await this.apiClient.getNextAction(goal, time)
      console.log('✅ Got response:', response)

      if (this.actionDisplay) {
        this.actionDisplay.showPlan(response.steps, goal, time)
      }

      await this.loadGoals()
    } catch (error) {
      console.error('❌ Error in handleGoalSubmit:', error)
      let errorMessage = 'Failed to get next action. Please try again.'

      if (error instanceof Error) {
        errorMessage = error.message
      } else if (typeof error === 'object' && error !== null) {
        errorMessage = JSON.stringify(error)
      } else if (typeof error === 'string') {
        errorMessage = error
      }

      console.error('📋 Final error message:', errorMessage)

      if (this.actionDisplay) {
        this.actionDisplay.showError(errorMessage)
      }
    }
  }

  private async loadGoals() {
    try {
      const goals = await this.apiClient.getGoals()
      if (this.goalList) {
        this.goalList.setGoals(goals)
      }
    } catch (error) {
      console.error('Error loading goals:', error)
    }
  }
}

customElements.define('unstuck-app', App)
