export class ActionDisplay extends HTMLElement {
  private completedSteps: Set<number> = new Set()
  private totalSteps: number = 0

  constructor() {
    super()
    this.render()
  }

  private render() {
    this.innerHTML = `
      <div class="action-display">
        <div class="action-placeholder">
          <div class="placeholder-icon">🎯</div>
          <p>Enter a goal above to get your step-by-step action plan</p>
        </div>
      </div>
    `
  }

  showLoading() {
    this.innerHTML = `
      <div class="action-display loading">
        <div class="spinner"></div>
        <p>Building your action plan...</p>
      </div>
    `
  }

  showPlan(steps: string[], goal: string, timeEstimate: number) {
    this.completedSteps = new Set()
    this.totalSteps = steps.length

    const stepsHtml = steps.map((step, i) => {
      const isMotivational = step.startsWith('💪')
      const cardClass = isMotivational ? 'step-card motivational' : 'step-card'
      const checkboxHtml = isMotivational
        ? `<span style="min-width:20px;"></span>`
        : `<input type="checkbox" class="step-checkbox" data-index="${i}" />`
      return `
      <div class="${cardClass}" id="step-card-${i}">
        <label class="step-label">
          ${checkboxHtml}
          <span class="step-number">${isMotivational ? '✦' : i + 1}</span>
          <span class="step-text">${this.escapeHtml(step)}</span>
        </label>
      </div>
    `}).join('')


    this.innerHTML = `
      <div class="action-display active">
        <div class="plan-header">
          <h3>📋 Your Action Plan</h3>
          <div class="plan-meta">
            <span class="goal-badge">🎯 ${this.escapeHtml(goal)}</span>
            <span class="time-badge">⏱️ ${timeEstimate} min</span>
          </div>
          <div class="progress-bar-wrap">
            <div class="progress-bar" id="progress-bar" style="width: 0%"></div>
          </div>
          <span class="progress-label" id="progress-label">0 / ${steps.length} done</span>
        </div>
        <div class="steps-list">
          ${stepsHtml}
        </div>
      </div>
    `

    this.querySelectorAll('.step-checkbox').forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement
        const index = parseInt(target.dataset.index || '0')
        const card = this.querySelector(`#step-card-${index}`)

        if (target.checked) {
          this.completedSteps.add(index)
          card?.classList.add('completed')
        } else {
          this.completedSteps.delete(index)
          card?.classList.remove('completed')
        }

        this.updateProgress()

        if (this.completedSteps.size === this.totalSteps) {
          setTimeout(() => this.showSuccess(), 600)
        }
      })
    })
  }

  private updateProgress() {
    const pct = Math.round((this.completedSteps.size / this.totalSteps) * 100)
    const bar = this.querySelector('#progress-bar') as HTMLElement
    const label = this.querySelector('#progress-label')
    if (bar) bar.style.width = `${pct}%`
    if (label) label.textContent = `${this.completedSteps.size} / ${this.totalSteps} done`
  }

  showSuccess() {
    this.innerHTML = `
      <div class="action-display success">
        <div class="success-icon">🎉</div>
        <h3>All done — great work!</h3>
        <p>Ready for your next goal?</p>
      </div>
    `
  }

  showError(message: string | Error | unknown) {
    let errorText = ''
    if (typeof message === 'string') {
      errorText = message
    } else if (message instanceof Error) {
      errorText = message.message
    } else if (typeof message === 'object' && message !== null) {
      errorText = JSON.stringify(message)
    } else {
      errorText = String(message)
    }

    this.innerHTML = `
      <div class="action-display error">
        <p class="error-message">❌ ${this.escapeHtml(errorText)}</p>
      </div>
    `
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }
}

customElements.define('action-display', ActionDisplay)
