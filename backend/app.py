
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.exceptions import BadRequest

from ai_service import generate_project_brief

app = Flask(__name__)

CORS(app, resources={
    r"/api/*": {
        "origins": [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "https://brief-ready-phi-tawny.vercel.app"
        ]
    }
})

MAX_REQUEST_LENGTH = 10000


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "BriefReady backend is running!"
    }), 200


@app.route("/api/generate", methods=["POST"])
def generate():

    # Check whether the request contains JSON.
    if not request.is_json:
        return jsonify({
            "error": "Please send the project request as JSON."
        }), 400

    # Reject malformed JSON.
    try:
        data = request.get_json()
    except BadRequest:
        return jsonify({
            "error": "Invalid JSON format. Please check your request."
        }), 400

    # JSON must contain an object.
    if not isinstance(data, dict):
        return jsonify({
            "error": "Invalid request format. Expected a JSON object."
        }), 400

    # Check that the request field exists.
    if "request" not in data:
        return jsonify({
            "error": "The project request field is required."
        }), 400

    client_request = data["request"]

    # Reject numbers, lists, objects and other non-text values.
    if not isinstance(client_request, str):
        return jsonify({
            "error": "Project request must be text."
        }), 400

    client_request = client_request.strip()

    # Reject empty requests.
    if not client_request:
        return jsonify({
            "error": "Please provide a project request."
        }), 400

    # Reject excessively long requests.
    if len(client_request) > MAX_REQUEST_LENGTH:
        return jsonify({
            "error": (
                "Project request is too long. "
                "Maximum 10,000 characters."
            )
        }), 400

    # Generate the project brief.
    try:
        result = generate_project_brief(client_request)

        return jsonify(result), 200

    except Exception as error:
        # Log the error type without exposing internal details.
        print(
            "Brief generation failed:",
            type(error).__name__
        )

        return jsonify({
            "error": (
                "Unable to generate the project brief. "
                "Please try again later."
            )
        }), 502


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
