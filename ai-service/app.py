from flask import Flask, request, jsonify
import pandas as pd
from sklearn.tree import DecisionTreeClassifier
import numpy as np

app = Flask(__name__)

@app.route('/analyze', methods=['POST'])
def analyze():
    # Expects JSON like: {"students": [{"dsa_score": 85, "aptitude": 90, "cgpa": 8.5, "status": "SELECTED"}, ...]}
    try:
        data = request.json.get('students', [])
        
        if len(data) < 10:
            return jsonify({"insight": "Insufficient data to train an AI model. Please gather more student applications."})

        # Convert to DataFrame
        df = pd.DataFrame(data)
        
        # We need numerical data to train the model. 
        # Since this is a minimal mock dataset coming from the Java side, 
        # assume columns: ['dsa_score', 'aptitude', 'cgpa']
        
        features = ['dsa_score', 'aptitude', 'cgpa']
        
        # Check if features exist
        for f in features:
            if f not in df.columns:
                return jsonify({"error": f"Missing required feature: {f}"}), 400
                
        # Target variable "status" -> 1 if SELECTED, 0 if REJECTED
        df['target'] = df['status'].apply(lambda x: 1 if str(x).upper() == 'SELECTED' else 0)
        
        X = df[features]
        y = df['target']
        
        # If everyone got selected or everyone got rejected, model can't learn differences
        if len(y.unique()) < 2:
            return jsonify({"insight": "AI Model cannot find failure patterns because 100% of students in sample had the exact same status result."})
        
        # Train a simple Decision Tree Classifier
        clf = DecisionTreeClassifier(max_depth=3, random_state=42)
        clf.fit(X, y)
        
        # Find feature importance
        importances = clf.feature_importances_
        most_important_idx = np.argmax(importances)
        critical_feature = features[most_important_idx]
        
        # Mapping technical names to readable names
        feature_names = {
            'dsa_score': 'Data Structures & Algorithms',
            'aptitude': 'General Aptitude',
            'cgpa': 'Overall CGPA'
        }
        
        # Generate dynamic insight
        insight = f"AI Machine Learning Analysis complete (Decision Tree Classifier trained on {len(df)} samples). "
        insight += f"The model determined that '{feature_names.get(critical_feature, critical_feature)}' is the #1 leading predictor determining if a student is REJECTED vs SELECTED. "
        insight += "We strongly recommend targeted workshops focusing on this specific metric to improve future placement yields."

        return jsonify({
            "insight": insight,
            "feature_importance": {f: float(imp) for f, imp in zip(features, importances)}
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Run slightly isolated on 5000 so it doesn't conflict with React/Spring
    app.run(port=5000, debug=True)
