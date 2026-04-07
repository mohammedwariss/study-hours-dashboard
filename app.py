from flask import Flask, request, jsonify
from flask_cors import CORS
import math
import json
import os
import uuid

app = Flask(__name__)
# Enable CORS so the React frontend can communicate with this Flask backend
CORS(app)

DATA_FILE = 'students_data.json'

# --- Data Storage Logic ---

def load_data():
    """Load student data from a JSON file. Returns an empty list if file doesn't exist."""
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    return []

def save_data(data):
    """Save student data to a JSON file."""
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=4)

# --- Statistical Processing Logic ---

def calculate_mean(arr):
    """Calculate the average of a list of numbers."""
    if not arr: return 0
    return sum(arr) / len(arr)

def calculate_correlation(x, y):
    """Calculate Pearson correlation coefficient (r) between two lists."""
    if not x or not y or len(x) != len(y): return 0
    
    mean_x = calculate_mean(x)
    mean_y = calculate_mean(y)
    
    numerator = sum((x[i] - mean_x) * (y[i] - mean_y) for i in range(len(x)))
    denom_x = sum((x[i] - mean_x) ** 2 for i in range(len(x)))
    denom_y = sum((y[i] - mean_y) ** 2 for i in range(len(y)))
    
    if denom_x == 0 or denom_y == 0: return 0
    return numerator / math.sqrt(denom_x * denom_y)

def calculate_regression(x, y):
    """Calculate Linear Regression (y = mx + b). Returns slope (m) and intercept (b)."""
    if not x or not y or len(x) != len(y): return {"slope": 0, "intercept": 0}
    
    mean_x = calculate_mean(x)
    mean_y = calculate_mean(y)
    
    numerator = sum((x[i] - mean_x) * (y[i] - mean_y) for i in range(len(x)))
    denominator = sum((x[i] - mean_x) ** 2 for i in range(len(x)))
    
    slope = numerator / denominator if denominator != 0 else 0
    intercept = mean_y - slope * mean_x
    
    return {"slope": slope, "intercept": intercept}

# --- API Endpoints ---

@app.route('/api/students', methods=['GET'])
def get_students():
    """Endpoint to get all stored student data."""
    data = load_data()
    return jsonify(data)

@app.route('/api/students', methods=['POST'])
def add_student():
    """Endpoint to accept form data and store a new student."""
    new_student = request.json
    
    # Generate a unique ID for the new entry
    new_student['id'] = str(uuid.uuid4())[:8]
    
    data = load_data()
    data.append(new_student)
    save_data(data)
    
    return jsonify({"message": "Student added successfully", "student": new_student}), 201

@app.route('/api/students/<student_id>', methods=['DELETE'])
def delete_student(student_id):
    """Endpoint to delete a student by ID."""
    data = load_data()
    filtered_data = [s for s in data if s.get('id') != student_id]
    save_data(filtered_data)
    return jsonify({"message": "Student deleted successfully"}), 200

@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    """Endpoint to process data and return analytics (probability, correlation, regression, hypothesis)."""
    students = load_data()
    
    if not students:
        return jsonify({"error": "No data available for analysis"}), 400

    # Extract data into lists for math processing
    current_hours = [s['currentHours'] for s in students]
    current_percents = [s['currentPercentage'] for s in students]
    prev_hours = [s['prevHours'] for s in students]
    prev_percents = [s['prevPercentage'] for s in students]
    
    # 1. Calculate Probability of Improvement
    # P = number of students where (current hours > previous hours AND current % > previous %) / total students
    improved_count = sum(
        1 for s in students 
        if s['currentHours'] > s['prevHours'] and s['currentPercentage'] > s['prevPercentage']
    )
    probability = improved_count / len(students)

    # 2. Calculate Correlation
    # Study hours vs percentage
    correlation = calculate_correlation(current_hours, current_percents)

    # 3. Apply Linear Regression
    # Y = a + bX (where 'a' is intercept and 'b' is slope)
    regression = calculate_regression(current_hours, current_percents)

    # 4. Perform Simple Hypothesis Test Logic
    # H0: Study hours do not affect performance
    # H1: Study hours affect performance
    # Logic: We reject H0 if there is a meaningful correlation (e.g., |r| > 0.3)
    reject_h0 = abs(correlation) > 0.3
    
    hypothesis_conclusion = "Reject H0 (Accept H1): Study hours affect performance." if reject_h0 else "Fail to reject H0: Insufficient evidence that study hours affect performance."

    # Calculate averages for the frontend bar chart
    averages = {
        "prevHours": calculate_mean(prev_hours),
        "prevPercent": calculate_mean(prev_percents),
        "currentHours": calculate_mean(current_hours),
        "currentPercent": calculate_mean(current_percents)
    }

    # Package the results in a format usable by the frontend
    results = {
        "total_students": len(students),
        "probability": probability, # Returns as a decimal (e.g., 0.5 for 50%)
        "correlation": correlation,
        "regression": {
            "a": regression["intercept"], # Y-intercept
            "b": regression["slope"]      # Slope
        },
        "hypothesis": {
            "h0": "Study hours do not affect performance",
            "h1": "Study hours affect performance",
            "conclusion": hypothesis_conclusion,
            "is_h0_rejected": reject_h0
        },
        "averages": averages
    }
    
    return jsonify(results)

if __name__ == '__main__':
    # Run the Flask server on port 5000
    app.run(debug=True, port=5000)
