from openai import AsyncOpenAI
from typing import Optional


class ActionEngine:
    def __init__(self, api_key: Optional[str] = None):
        self.client = AsyncOpenAI(api_key=api_key) if api_key else None
    
    async def generate_action(self, goal: str, time_available: int) -> str:
        if not self.client:
            return self._generate_fallback_action(goal, time_available)
        
        try:
            prompt = f"""Given the following goal and time constraint, suggest ONE specific, actionable next step that can be completed within the time limit.

Goal: {goal}
Available time: {time_available} minutes

Provide a clear, concise action that:
1. Is specific and actionable
2. Can be completed in {time_available} minutes or less
3. Makes meaningful progress toward the goal
4. Doesn't require extensive setup or preparation

Return only the action itself, no additional explanation."""

            response = await self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a helpful productivity assistant that breaks down goals into actionable steps."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=150,
                temperature=0.7
            )
            
            return response.choices[0].message.content.strip()
        
        except Exception as e:
            print(f"Error calling OpenAI API: {e}")
            return self._generate_fallback_action(goal, time_available)
    
    def _generate_fallback_action(self, goal: str, time_available: int) -> str:
        if time_available <= 5:
            return f"Spend {time_available} minutes researching the first step needed for: {goal}"
        elif time_available <= 15:
            return f"Create a quick outline or plan for: {goal}"
        elif time_available <= 30:
            return f"Complete the first small task related to: {goal}"
        else:
            return f"Work on the most important aspect of: {goal}"
