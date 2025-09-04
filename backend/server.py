
# Import necessary libraries
import os
import requests
from flask import Flask, request, jsonify
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables from the .env file
# This ensures your API keys and URLs remain secure
load_dotenv()

# Initialize Flask
app = Flask(__name__)

# Configure the Supabase client with your credentials
# You must create a .env file with these keys
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)  

# Configure the Hugging Face API
# You will need the API URL and an authentication token
HUGGING_FACE_API_URL = os.environ.get("HUGGING_FACE_API_URL")
HUGGING_FACE_TOKEN = os.environ.get("HUGGING_FACE_TOKEN")

headers = {
    "Authorization": f"Bearer {HUGGING_FACE_TOKEN}",
    "Content-Type": "application/json"
}

# --- API Routes ---

@app.route("/generate-flashcards", methods=["POST"])
def generate_flashcards():
    """
    Route to generate flashcards from study notes.
    Receives text from the frontend, sends it to the Hugging Face API, and saves it to Supabase.
    """
    data = request.json
    study_notes = data.get("text", "")

    if not study_notes:
        return jsonify({"error": "Please provide text for the study notes."}), 400

    try:
        # 1. Send the text to the Hugging Face API to generate flashcards
        # The hackathon document mentions the Question-Answering API.
        # The prompt is "Generate 5 quiz questions"
        payload = {
            "inputs": f"Generate 5 quiz questions and answers based on this text: {study_notes}"
        }
        
        response = requests.post(HUGGING_FACE_API_URL, headers=headers, json=payload)
        response.raise_for_status() # Raises an error for bad HTTP status codes
        
        # Assume the API response is a JSON with a list of questions and answers
        # The format may vary, so adjust this part if needed
        ai_response = response.json()
        generated_data = ai_response.get("flashcards", []) # Example of response structure

        # 2. Save the generated flashcards to Supabase
        # The table has 'question', 'answer', and 'learned' columns
        inserted_flashcards = []
        for flashcard in generated_data:
            supabase_response = supabase.table("flashcards").insert({
                "question": flashcard.get("question", ""),
                "answer": flashcard.get("answer", "")
            }).execute()
            inserted_flashcards.append(supabase_response.data)

        # 3. Return the inserted flashcards to the frontend
        return jsonify({"message": "Flashcards successfully generated and saved!", "flashcards": inserted_flashcards}), 201

    except requests.exceptions.RequestException as e:
        # Error in communication with the Hugging Face API
        return jsonify({"error": f"Error connecting with the Hugging Face API: {e}"}), 500
    except Exception as e:
        # Other errors
        return jsonify({"error": f"An unexpected error occurred: {e}"}), 500

if __name__ == "__main__":
    app.run(debug=True)