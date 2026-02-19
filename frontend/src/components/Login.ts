export class Login extends HTMLElement {
  private onLogin?: (token: string, userId: number) => void
  private onSwitchToSignup?: () => void

  connectedCallback() {
    this.style.display = 'block'
    this.style.width = '100%'
    this.style.height = '100%'
    this.render()
    this.setupEventListeners()
  }

  constructor(onLogin?: (token: string, userId: number) => void, onSwitchToSignup?: () => void) {
    super()
    this.onLogin = onLogin
    this.onSwitchToSignup = onSwitchToSignup
  }

  setOnLogin(callback: (token: string, userId: number) => void) {
    this.onLogin = callback
  }

  setOnSwitchToSignup(callback: () => void) {
    this.onSwitchToSignup = callback
  }

  private render() {
    this.innerHTML = `
      <div class="auth-container">
        <div class="auth-box">
          <h1>Unstuck</h1>
          <h2>Login</h2>
          <form id="login-form">
            <div class="form-group">
              <label for="email">Email</label>
              <input 
                type="email" 
                id="email" 
                name="email" 
                placeholder="you@example.com" 
                required
              />
            </div>
            <div class="form-group">
              <label for="password">Password</label>
              <input 
                type="password" 
                id="password" 
                name="password" 
                placeholder="••••••••" 
                required
              />
            </div>
            <button type="submit" class="submit-btn">Sign In</button>
          </form>
          <div class="error-message" id="error-message"></div>
          <p class="switch-auth">
            New here? <a href="#" id="switch-signup">Create an account</a>
          </p>
        </div>
      </div>
    `
  }

  private setupEventListeners() {
    const form = this.querySelector('#login-form') as HTMLFormElement
    const switchBtn = this.querySelector('#switch-signup') as HTMLElement
    const errorDiv = this.querySelector('#error-message') as HTMLElement

    form?.addEventListener('submit', async (e) => {
      e.preventDefault()
      errorDiv.textContent = ''
      
      const email = (this.querySelector('#email') as HTMLInputElement).value
      const password = (this.querySelector('#password') as HTMLInputElement).value

      try {
        const response = await fetch('http://localhost:8000/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password })
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.detail || 'Login failed')
        }

        const data = await response.json()
        localStorage.setItem('token', data.access_token)
        localStorage.setItem('userId', data.user_id)
        
        if (this.onLogin) {
          this.onLogin(data.access_token, data.user_id)
        }
      } catch (error) {
        errorDiv.textContent = error instanceof Error ? error.message : 'Login failed'
      }
    })

    switchBtn?.addEventListener('click', (e) => {
      e.preventDefault()
      if (this.onSwitchToSignup) {
        this.onSwitchToSignup()
      }
    })
  }
}

customElements.define('login-element', Login)
