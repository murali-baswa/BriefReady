
from flask import Flask, request, jsonify
from flask_cors import CORS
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


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "BriefReady backend is running!"
    })


@app.route("/api/generate", methods=["POST"])
def generate():
    try:
        data = request.get_json(silent=True) or {}

        client_request = data.get("request", "").strip()

        if not client_request:
            return jsonify({
                "error": "Please provide a project request."
            }), 400

        if len(client_request) > 10000:
            return jsonify({
                "error": "Project request is too long. Maximum 10,000 characters."
            }), 400

        result = generate_project_brief(client_request)

        return jsonify(result), 200

    except Exception as error:
        print("Backend error:", str(error))

        return jsonify({
            "error": "Unable to generate the project brief. Please check your API key and try again."
        }), 500


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
