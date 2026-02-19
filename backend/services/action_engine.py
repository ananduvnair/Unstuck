import google.generativeai as genai
import re
from typing import Optional, List


class ActionEngine:
    def __init__(self, api_key: Optional[str] = None):
        if api_key:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel("gemini-1.5-flash")
        else:
            self.model = None

    async def generate_steps(self, goal: str, time_available: int) -> List[str]:
        if not self.model:
            return self._generate_fallback_steps(goal, time_available)

        try:
            prompt = f"""You are an expert productivity and life coach who gives razor-specific, no-fluff advice. Never give generic advice.

A user has this goal: "{goal}"
They have {time_available} minutes available right now.

Write a step-by-step action plan with exactly 4 steps. RULES — follow them strictly:

RULE 1: Every action step (steps 1-3) must name a REAL, SPECIFIC resource, tool, app, website, or YouTube channel.
  BAD: "Watch a tutorial video"
  GOOD: "Search YouTube for 'Justin Guitar - G chord for absolute beginners' and watch the first 5 minutes"
  BAD: "Practice the skill"
  GOOD: "Open the free app 'Yousician' (iOS/Android), go to the Guitar Beginner path, and complete Lesson 1"
  BAD: "Learn about it online"
  GOOD: "Visit justinguitar.com → Beginner Course → Grade 1, Lesson 1 — read the chord diagram and try placing your fingers"

RULE 2: Steps must be in logical order — setup first, then learning, then doing.

RULE 3: All 3 action steps combined must realistically fit within {time_available} minutes.

RULE 4: Step 4 MUST be a short motivational message (1-2 sentences) starting with exactly "💪 " that:
  - Tells the user specifically WHY this goal matters
  - Reminds them that small, consistent sessions lead to real results

Output ONLY the numbered list below — no intro, no explanations, nothing else:
1. [specific action with named resource]
2. [specific action with named resource]
3. [specific action with named resource]
4. 💪 [motivational message]"""

            response = self.model.generate_content(prompt)
            return self._parse_steps(response.text.strip())

        except Exception as e:
            print(f"Error calling Gemini API: {e}")
            return self._generate_fallback_steps(goal, time_available)

    def _parse_steps(self, text: str) -> List[str]:
        """Parse numbered list from AI response into a clean list of strings."""
        lines = text.strip().split("\n")
        steps = []
        for line in lines:
            line = line.strip()
            if not line:
                continue
            # Strip leading number + dot/paren, e.g. "1." or "1)"
            cleaned = re.sub(r"^\d+[\.\)]\s*", "", line).strip()
            if cleaned:
                steps.append(cleaned)
        if not steps:
            steps = [text]
        return steps[:5]

    def _generate_fallback_steps(self, goal: str, time_available: int) -> List[str]:
        time_per_step = time_available // 3
        return [
            f"Search YouTube for a beginner tutorial specifically about: {goal}",
            f"Write down 3 concrete mini-milestones you'd need to hit to achieve: {goal}",
            f"Spend {time_per_step} minutes taking the very first action toward: {goal}",
            f"💪 Every expert started exactly where you are right now. {time_available} focused minutes today is how big journeys begin.",
        ]
