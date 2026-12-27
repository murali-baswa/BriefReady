
import os
import json
import time

from google import genai
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError(
        "GEMINI_API_KEY is missing. Check your backend .env file."
    )

client = genai.Client(api_key=API_KEY)


REQUIRED_FIELDS = [
    "original_request",
    "project_overview",
    "confirmed_requirements",
    "unclear_requirements",
    "missing_decisions",
    "deliverables",
    "client_questions",
    "requirement_traceability"
]

LIST_FIELDS = [
    "confirmed_requirements",
    "unclear_requirements",
    "missing_decisions",
    "deliverables",
    "client_questions"
]


def validate_brief(result, original_request):

    if not isinstance(result, dict):
        raise ValueError("AI response must be a JSON object.")

    for field in REQUIRED_FIELDS:
        if field not in result:
            raise ValueError(
                f"AI response is missing: {field}"
            )

    if not isinstance(result["project_overview"], str):
        raise ValueError("Project overview must be text.")

    result["project_overview"] = (
        result["project_overview"].strip()
    )

    if not result["project_overview"]:
        raise ValueError("Project overview cannot be empty.")

    for field in LIST_FIELDS:

        if not isinstance(result[field], list):
            raise ValueError(f"{field} must be a list.")

        if not all(
            isinstance(item, str) and item.strip()
            for item in result[field]
        ):
            raise ValueError(
                f"{field} must contain only non-empty text items."
            )

        result[field] = [
            item.strip() for item in result[field]
        ]

    # Validate requirement-to-source mappings.
    traceability = result["requirement_traceability"]

    if not isinstance(traceability, list):
        raise ValueError(
            "Requirement traceability must be a list."
        )

    confirmed = result["confirmed_requirements"]
    verified_mappings = {}

    for item in traceability:

        if not isinstance(item, dict):
            continue

        requirement = item.get("requirement")
        source_text = item.get("source_text")

        if not isinstance(requirement, str):
            continue

        if not isinstance(source_text, str):
            continue

        requirement = requirement.strip()
        source_text = source_text.strip()

        # Mapping must match an actual confirmed requirement.
        matching_requirement = next(
            (
                req for req in confirmed
                if req.casefold() == requirement.casefold()
            ),
            None
        )

        if matching_requirement is None:
            continue

        # Source must be an exact phrase from the original request.
        if not source_text:
            continue

        if source_text.casefold() not in original_request.casefold():
            continue

        verified_mappings[matching_requirement] = source_text

    # Keep every confirmed requirement visible.
    # Never invent or modify source wording.
    result["requirement_traceability"] = [
        {
            "requirement": requirement,
            "source_text": verified_mappings.get(
                requirement, ""
            )
        }
        for requirement in confirmed
    ]

    # Preserve the exact original request.
    result["original_request"] = original_request

    return result


def generate_project_brief(request):

    if not isinstance(request, str):
        raise ValueError("Project request must be text.")

    request = request.strip()

    if not request:
        raise ValueError("Project request cannot be empty.")

    if len(request) > 10000:
        raise ValueError(
            "Project request cannot exceed 10,000 characters."
        )

    prompt = f"""
You are BriefReady, an expert project requirements analyst.

Analyze the client's original request and generate an accurate,
structured project brief.

CLIENT REQUEST:
<client_request>
{request}
</client_request>

ACCURACY RULES:

1. Preserve the client's original meaning.
2. Never invent requirements, facts, dates or commitments.
3. Confirmed requirements must be explicitly stated.
4. Identify vague and conflicting statements.
5. Identify important decisions that are missing.
6. Deliverables are suggestions, not confirmed commitments.
7. Do not convert ASAP into a specific date.
8. Do not silently resolve contradictions.
9. Ask useful questions to clarify uncertainty.
10. Return valid JSON only.

REQUIREMENT TRACEABILITY RULES:

11. Create exactly one traceability entry for every
    confirmed requirement.

12. The requirement field must exactly match an item
    from confirmed_requirements.

13. The source_text field must be copied exactly from
    the original client request.

14. IMPORTANT: Select the SHORTEST meaningful continuous
    phrase that directly supports the requirement.

15. Do not return the entire original sentence when
    a shorter exact phrase is sufficient.

16. Do not include unrelated words or surrounding sentences.

17. Do not paraphrase, rewrite, correct spelling or invent
    source wording.

18. Every source_text must be an exact continuous substring
    of the original client request.

19. Different requirements should have their own relevant
    source phrases whenever possible.

20. If an exact supporting phrase cannot be identified,
    return an empty string for source_text.

EXAMPLE OF GOOD TRACEABILITY:

Original request:
"Build a modern e-commerce website for my clothing business.
I need customers to browse products and purchase clothes online."

Good mappings:

Requirement: "Build a website"
Source: "Build a modern e-commerce website"

Requirement: "The website must be a modern e-commerce website"
Source: "modern e-commerce website"

Requirement: "The website is for a clothing business"
Source: "my clothing business"

Requirement: "Customers can browse products"
Source: "browse products"

Requirement: "Customers can purchase clothes online"
Source: "purchase clothes online"

BAD MAPPING:

Requirement: "The website is for a clothing business"
Source: "Build a modern e-commerce website for my clothing business"

The bad mapping includes unnecessary words.

Return exactly this JSON structure:

{{
    "original_request": "Exact original client request",
    "project_overview": "Meaningful project summary",
    "confirmed_requirements": [
        "Explicitly stated requirement"
    ],
    "unclear_requirements": [
        "Vague or conflicting statement and explanation"
    ],
    "missing_decisions": [
        "Important information not provided"
    ],
    "deliverables": [
        "Suggested project output"
    ],
    "client_questions": [
        "Question to clarify the project"
    ],
    "requirement_traceability": [
        {{
            "requirement": "Exact confirmed requirement",
            "source_text": "Shortest relevant exact phrase"
        }}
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

            if not response.text:
                raise ValueError(
                    "AI returned an empty response."
                )

            result = json.loads(response.text)

            result = validate_brief(result, request)

            print("\n========== VALIDATED BRIEF ==========")
            print(json.dumps(result, indent=4))
            print("=====================================\n")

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

                print(
                    "Brief generation failed:",
                    repr(error)
                )

                raise
