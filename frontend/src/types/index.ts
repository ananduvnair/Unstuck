export interface Goal {
  id: number
  goal_text: string
  time_available: number
  created_at: string
}

export interface Action {
  id: number
  goal_id: number
  action_text: string
  time_estimate: number
  created_at: string
  completed: number
}
