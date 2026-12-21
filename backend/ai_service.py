
import os
import json
import time

from google import genai
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing. Check your .env file.")

client = genai.Client(api_key=API_KEY)


def generate_project_brief(request):

    prompt = f"""
You are BriefReady, an expert project analyst.

Your job is to convert a client's vague request into a detailed,
clear and useful project brief.

CLIENT'S ORIGINAL REQUEST:
{request}

IMPORTANT INSTRUCTIONS:

1. Preserve the client's original meaning.
2. Never invent information or pretend the client confirmed something.
3. Project overview must ALWAYS contain a short summary.
4. Confirmed requirements must list every requirement explicitly
   mentioned by the client.
5. Unclear requirements must identify vague words and phrases.
6. Missing decisions must identify important details the client
   has not specified.
7. Deliverables must contain practical project outputs based on
   the request. These are suggested outputs, not confirmed promises.
8. Client questions must ask useful questions about unclear and
   missing information.
9. Do not convert ASAP into a specific date.
10. Do not leave a section empty if the client's request provides
    information relevant to that section.
11. If a section genuinely has no relevant information, return [].
12. Return valid JSON only. No Markdown or explanations outside JSON.

Return exactly this structure:

{{
    "original_request": "Exact original client request",
    "project_overview": "A meaningful summary of the project",
    "confirmed_requirements": [
        "Requirement explicitly stated by the client"
    ],
    "unclear_requirements": [
        "Vague phrase and why it needs clarification"
    ],
    "missing_decisions": [
        "Important decision not provided by the client"
    ],
    "deliverables": [
        "Practical suggested project output"
    ],
    "client_questions": [
        "A clear question to ask the client"
    ]
}}
"""

    for attempt in range(3):

        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=prompt,
                config={
                    "temperature": 0.2,
                    "response_mime_type": "application/json"
                }
            )

            result = json.loads(response.text)
            print("\n========== GEMINI RESPONSE ==========")
            print(json.dumps(result, indent=4))
            print("=====================================\n")

            required_fields = [
                "original_request",
                "project_overview",
                "confirmed_requirements",
                "unclear_requirements",
                "missing_decisions",
                "deliverables",
                "client_questions"
            ]

            for field in required_fields:
                if field not in result:
                    raise ValueError(f"AI response is missing: {field}")

            # Ensure the original request is preserved exactly.
            result["original_request"] = request

            # Check that list fields contain valid lists.
            list_fields = [
                "confirmed_requirements",
                "unclear_requirements",
                "missing_decisions",
                "deliverables",
                "client_questions"
            ]

            for field in list_fields:
                if not isinstance(result[field], list):
                    raise ValueError(f"{field} must be a list.")

            print("Project brief generated successfully!")

            return result

        except Exception as error:

            error_message = str(error)

            if "503" in error_message and attempt < 2:

                wait_time = 2 ** (attempt + 1)

                print(
                    f"Gemini temporarily unavailable. "
                    f"Retrying in {wait_time} seconds..."
                )

                time.sleep(wait_time)

            else:
                print("Brief generation failed:", repr(error))
                raise
