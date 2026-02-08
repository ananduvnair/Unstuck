import { TimeSelector } from './TimeSelector'

export class GoalInput extends HTMLElement {
  private timeSelector: TimeSelector
  private goalTextarea: HTMLTextAreaElement | null = null

  constructor() {
    super()
    this.timeSelector = new TimeSelector()
    this.render()
  }

  private render() {
    this.innerHTML = `
      <div class="goal-input">
        <h2>What do you want to accomplish?</h2>
        <textarea 
          id="goal-textarea" 
          placeholder="Enter your goal here..."
          rows="4"
        ></textarea>
        <div id="time-selector-container"></div>
        <button id="submit-btn" class="btn-primary">Get Next Action</button>
      </div>
    `

    const container = this.querySelector('#time-selector-container')
    if (container) {
      container.appendChild(this.timeSelector)
    }

    this.goalTextarea = this.querySelector('#goal-textarea')
    const submitBtn = this.querySelector('#submit-btn')

    if (submitBtn) {
      submitBtn.addEventListener('click', () => this.handleSubmit())
    }
  }

  private handleSubmit() {
    const goal = this.goalTextarea?.value.trim()
    const time = this.timeSelector.getSelectedTime()

    if (!goal) {
      alert('Please enter a goal')
      return
    }

    if (time === 0) {
      alert('Please select available time')
      return
    }

    this.dispatchEvent(new CustomEvent('submit', {
      detail: { goal, time },
      bubbles: true
    }))

    if (this.goalTextarea) {
      this.goalTextarea.value = ''
    }
  }
}

customElements.define('goal-input', GoalInput)
