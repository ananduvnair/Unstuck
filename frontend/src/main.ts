import './styles/main.css'
import { App } from './App'

const app = new App()
const appElement = document.getElementById('app')

if (appElement) {
  appElement.appendChild(app)
}

