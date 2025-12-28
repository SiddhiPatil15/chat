import os
from flask import Flask, request, jsonify, send_from_directory
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

app = Flask(__name__, static_folder=".", static_url_path="")

# Read API key from environment
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

if not OPENAI_API_KEY:
    raise RuntimeError("OPENAI_API_KEY not found in environment variables")

client = OpenAI(api_key=OPENAI_API_KEY)

# Serve frontend
@app.route("/")
def index():
    return send_from_directory(".", "index.html")

# Chat endpoint
@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    user_message = data.get("message", "")

    if not user_message:
        return jsonify({"reply": "I did not receive any message."}), 400

    try:
        completion = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a friendly financial coach. "
                        "Give general educational guidance on budgeting, saving, debt management "
                        "and long-term investing basics. "
                        "Do not give personalized stock tips or high-risk trading advice."
                    ),
                },
                {"role": "user", "content": user_message},
            ],
            temperature=0.6,
        )

        reply_text = completion.choices[0].message.content.strip()
        return jsonify({"reply": reply_text})

    except Exception as e:
        print("Error calling OpenAI:", e)
        return jsonify({"reply": "Sorry, I could not process that right now."}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
