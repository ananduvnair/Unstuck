# Unstuck - Next Action App

A full-stack application that helps you identify your next actionable step based on your goal and available time.

## Features

- Input your goal and available time
- Get AI-powered next action suggestions
- Track your goals and actions
- Clean, modern UI built with TypeScript and Vite

## Tech Stack

### Backend
- Python 3.9+
- FastAPI
- SQLAlchemy
- OpenAI API

### Frontend
- TypeScript
- Vite
- Native Web Components
- CSS3

## Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

The backend will run on `http://localhost:8000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`

## Environment Variables

Create a `.env` file in the backend directory:

```
OPENAI_API_KEY=your_openai_api_key_here
```

## API Endpoints

- `POST /goals` - Create a new goal
- `GET /goals` - Get all goals
- `GET /goals/{goal_id}` - Get a specific goal
- `POST /actions` - Get next action suggestion

## Development

The application uses:
- FastAPI for the REST API backend
- SQLite for data persistence
- OpenAI API for intelligent action suggestions
- Web Components for a modular frontend architecture

## License

MIT
