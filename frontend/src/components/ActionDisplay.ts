export class ActionDisplay extends HTMLElement {
  constructor() {
    super()
    this.render()
  }

  private render() {
    this.innerHTML = `
      <div class="action-display">
        <div class="action-placeholder">
          <p>Your next action will appear here</p>
        </div>
      </div>
    `
  }

  showLoading() {
    this.innerHTML = `
      <div class="action-display loading">
        <div class="spinner"></div>
        <p>Generating your next action...</p>
      </div>
    `
  }

  showAction(action: string, timeEstimate: number) {
    this.innerHTML = `
      <div class="action-display active">
        <h3>Your Next Action</h3>
        <div class="action-content">
          <div class="action-icon">✨</div>
          <p class="action-text">${this.escapeHtml(action)}</p>
          <div class="action-meta">
            <span class="time-badge">⏱️ ${timeEstimate} minutes</span>
          </div>
        </div>
        <button class="btn-secondary" id="done-btn">Mark as Done</button>
      </div>
    `

    const doneBtn = this.querySelector('#done-btn')
    if (doneBtn) {
      doneBtn.addEventListener('click', () => {
        this.showSuccess()
      })
    }
  }

  showSuccess() {
    this.innerHTML = `
      <div class="action-display success">
        <div class="success-icon">🎉</div>
        <h3>Great job!</h3>
        <p>Ready for your next action?</p>
      </div>
    `
  }

  showError(message: string) {
    this.innerHTML = `
      <div class="action-display error">
        <p class="error-message">❌ ${this.escapeHtml(message)}</p>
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
