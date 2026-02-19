export class SignUp extends HTMLElement {
  private onSignUp?: (token: string, userId: number) => void
  private onSwitchToLogin?: () => void

  connectedCallback() {
    this.style.display = 'block'
    this.style.width = '100%'
    this.style.height = '100%'
    this.render()
    this.setupEventListeners()
  }

  constructor(onSignUp?: (token: string, userId: number) => void, onSwitchToLogin?: () => void) {
    super()
    this.onSignUp = onSignUp
    this.onSwitchToLogin = onSwitchToLogin
  }

  setOnSignUp(callback: (token: string, userId: number) => void) {
    this.onSignUp = callback
  }

  setOnSwitchToLogin(callback: () => void) {
    this.onSwitchToLogin = callback
  }

  private render() {
    this.innerHTML = `
      <div class="auth-container">
        <div class="auth-box">
          <h1>Unstuck</h1>
          <h2>Create Account</h2>
          <form id="signup-form">
            <div class="form-group">
              <label for="username">Username</label>
              <input 
                type="text" 
                id="username" 
                name="username" 
                placeholder="your_username" 
                required
              />
            </div>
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
            <div class="form-group">
              <label for="confirm-password">Confirm Password</label>
              <input 
                type="password" 
                id="confirm-password" 
                name="confirm-password" 
                placeholder="••••••••" 
                required
              />
            </div>
            <button type="submit" class="submit-btn">Create Account</button>
          </form>
          <div class="error-message" id="error-message"></div>
          <p class="switch-auth">
            Already have an account? <a href="#" id="switch-login">Sign in</a>
          </p>
        </div>
      </div>
    `
  }

  private setupEventListeners() {
    const form = this.querySelector('#signup-form') as HTMLFormElement
    const switchBtn = this.querySelector('#switch-login') as HTMLElement
    const errorDiv = this.querySelector('#error-message') as HTMLElement

    form?.addEventListener('submit', async (e) => {
      e.preventDefault()
      errorDiv.textContent = ''
      
      const username = (this.querySelector('#username') as HTMLInputElement).value
      const email = (this.querySelector('#email') as HTMLInputElement).value
      const password = (this.querySelector('#password') as HTMLInputElement).value
      const confirmPassword = (this.querySelector('#confirm-password') as HTMLInputElement).value

      // Validate passwords match
      if (password !== confirmPassword) {
        errorDiv.textContent = 'Passwords do not match'
        return
      }

      // Validate password strength
      if (password.length < 6) {
        errorDiv.textContent = 'Password must be at least 6 characters'
        return
      }

      try {
        const response = await fetch('http://localhost:8000/auth/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, email, password })
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.detail || 'Sign up failed')
        }

        const data = await response.json()
        localStorage.setItem('token', data.access_token)
        localStorage.setItem('userId', data.user_id)
        
        if (this.onSignUp) {
          this.onSignUp(data.access_token, data.user_id)
        }
      } catch (error) {
        errorDiv.textContent = error instanceof Error ? error.message : 'Sign up failed'
      }
    })

    switchBtn?.addEventListener('click', (e) => {
      e.preventDefault()
      if (this.onSwitchToLogin) {
        this.onSwitchToLogin()
      }
    })
  }
}

customElements.define('signup-element', SignUp)
