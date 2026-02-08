export class TimeSelector extends HTMLElement {
  private selectedTime: number = 0
  private timeOptions = [5, 10, 15, 30, 60, 120]

  constructor() {
    super()
    this.render()
  }

  private render() {
    this.innerHTML = `
      <div class="time-selector">
        <label>How much time do you have?</label>
        <div class="time-options">
          ${this.timeOptions.map(time => `
            <button 
              class="time-option" 
              data-time="${time}"
            >
              ${this.formatTime(time)}
            </button>
          `).join('')}
        </div>
      </div>
    `

    this.querySelectorAll('.time-option').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault()
        this.selectTime(btn as HTMLElement)
      })
    })
  }

  private selectTime(button: HTMLElement) {
    this.querySelectorAll('.time-option').forEach(btn => {
      btn.classList.remove('selected')
    })
    
    button.classList.add('selected')
    this.selectedTime = parseInt(button.dataset.time || '0')
  }

  private formatTime(minutes: number): string {
    if (minutes < 60) {
      return `${minutes}m`
    }
    return `${minutes / 60}h`
  }

  getSelectedTime(): number {
    return this.selectedTime
  }
}

customElements.define('time-selector', TimeSelector)
