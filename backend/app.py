import os
import io
import sys
import json
import time
import threading
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from PIL import Image

# Ensure backend directory is in path
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(CURRENT_DIR)
sys.path.insert(0, CURRENT_DIR)

import pillow_heif
pillow_heif.register_heif_opener()
try:
    import pillow_avif
except Exception:
    pass

from model import WasteClassifier, CLASSES, RECOMMENDATIONS, MODEL_META_PATH, MODEL_PATH_KERAS
from database import insert_classification, get_all_classifications, get_stats, clear_history

app = Flask(__name__)
CORS(app)

classifier = WasteClassifier()

# Training state tracking
training_state = {
    'is_training': False,
    'progress': 'Idle',
    'start_time': None,
    'error': None
}

@app.route('/', methods=['GET'])
def root():
    return jsonify({
        'service': 'Smart Waste Segregation API',
        'status': 'running',
        'model_loaded': classifier.model is not None,
        'model_trained': classifier.is_trained,
        'endpoints': ['/api/health', '/api/predict', '/api/history', '/api/stats', '/api/model-info', '/api/dataset-info', '/api/samples']
    })

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'Smart Waste Segregation API',
        'classes': CLASSES,
        'model_loaded': classifier.model is not None,
        'model_trained': classifier.is_trained,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    start_time = time.time()
    
    # Check if image file is in request
    if 'image' not in request.files and 'file' not in request.files:
        return jsonify({'error': 'No image file provided in request (use form-data key "image")'}), 400

    file = request.files.get('image') or request.files.get('file')
    filename = file.filename or 'uploaded_waste.jpg'
    
    # Support all image formats (AVIF, HEIC, WebP, JPG, PNG, BMP, TIFF, JFIF, GIF, etc.)
    allowed_exts = {'.jpg', '.jpeg', '.png', '.bmp', '.webp', '.gif', '.avif', '.heic', '.heif', '.tiff', '.tif', '.jfif', '.ico'}
    _, ext = os.path.splitext(filename.lower())
    if ext and ext not in allowed_exts:
        # Check if it starts with image or try anyway
        pass

    try:
        image_bytes = file.read()
        if len(image_bytes) == 0:
            return jsonify({'error': 'Uploaded file is empty.'}), 400

        # Validate and open with PIL (pillow_heif/pillow_avif handles AVIF/HEIC)
        try:
            pil_img = Image.open(io.BytesIO(image_bytes))
        except Exception as pil_err:
            # Fallback to OpenCV if available
            import cv2
            import numpy as np
            nparr = np.frombuffer(image_bytes, np.uint8)
            cv_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if cv_img is not None:
                cv_img_rgb = cv2.cvtColor(cv_img, cv2.COLOR_BGR2RGB)
                pil_img = Image.fromarray(cv_img_rgb)
            else:
                raise ValueError(f"Could not decode image: {str(pil_err)}")

        # Run prediction
        result = classifier.predict(pil_img, filename=filename)
        
        # Save to SQLite history
        new_id = insert_classification(
            filename=filename,
            category=result['category'],
            confidence=result['confidence'],
            probabilities=result['probabilities'],
            recommendation=result['recommendation'],
            processing_time_ms=result['processing_time_ms'],
            model_status=result['model_status']
        )
        result['id'] = new_id

        return jsonify(result), 200

    except Exception as e:
        return jsonify({
            'error': f'Prediction failed: {str(e)}',
            'model_status': 'error'
        }), 500

@app.route('/api/history', methods=['GET'])
def history():
    category = request.args.get('category', None)
    search = request.args.get('search', None)
    limit = int(request.args.get('limit', 100))
    sort_order = request.args.get('sort', 'desc')

    records = get_all_classifications(category=category, search=search, limit=limit, sort_order=sort_order)
    return jsonify({
        'total': len(records),
        'records': records
    })

@app.route('/api/history', methods=['DELETE'])
def delete_history():
    clear_history()
    return jsonify({'message': 'Classification history successfully cleared', 'success': True})

@app.route('/api/stats', methods=['GET'])
def stats():
    st = get_stats()
    return jsonify(st)

@app.route('/api/model-info', methods=['GET'])
def model_info():
    meta = {}
    if os.path.exists(MODEL_META_PATH):
        try:
            with open(MODEL_META_PATH, 'r') as f:
                meta = json.load(f)
        except Exception as e:
            meta = {'error': str(e)}

    return jsonify({
        'model_name': 'SmartWaste MobileNetV2 Transfer Learning',
        'architecture': 'MobileNetV2 + GlobalAveragePooling2D + Dense(128) + Dropout(0.35) + Softmax(5)',
        'framework': 'TensorFlow / Keras',
        'input_shape': [224, 224, 3],
        'classes': CLASSES,
        'is_trained': classifier.is_trained,
        'model_file_exists': os.path.exists(MODEL_PATH_KERAS),
        'metadata': meta,
        'training_state': training_state
    })

@app.route('/api/dataset-info', methods=['GET'])
def dataset_info():
    dataset_dir = os.path.join(PARENT_DIR, 'dataset')
    counts = {}
    total = 0
    source = 'live_directory'

    for c in CLASSES:
        folder = os.path.join(dataset_dir, c)
        if os.path.exists(folder):
            c_files = [f for f in os.listdir(folder) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.webp'))]
            counts[c] = len(c_files)
            total += len(c_files)
        else:
            counts[c] = 0

    if total == 0 and os.path.exists(MODEL_META_PATH):
        try:
            with open(MODEL_META_PATH, 'r') as f:
                meta = json.load(f)
            ds_meta = meta.get('dataset', {})
            dist = ds_meta.get('class_distribution', {})
            if dist:
                counts = {c: int(dist.get(c, 0)) for c in CLASSES}
                total = int(ds_meta.get('total_samples', sum(counts.values())))
                source = 'trained_metadata'
        except Exception:
            pass

    return jsonify({
        'classes': CLASSES,
        'class_counts': counts,
        'total_images': total,
        'dataset_ready': total > 0,
        'source': source,
        'dataset_path': dataset_dir
    })

@app.route('/api/samples', methods=['GET'])
def get_sample_images():
    samples_dir = os.path.join(PARENT_DIR, 'test_samples')
    samples = {}
    for c in CLASSES:
        folder = os.path.join(samples_dir, c)
        if os.path.exists(folder):
            files = [f for f in os.listdir(folder) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
            samples[c] = files
        else:
            samples[c] = []
    return jsonify(samples)

@app.route('/api/sample-image/<category>/<filename>', methods=['GET'])
def serve_sample(category, filename):
    samples_dir = os.path.join(PARENT_DIR, 'test_samples', category)
    return send_from_directory(samples_dir, filename)

def async_train_worker():
    global training_state
    try:
        training_state['is_training'] = True
        training_state['progress'] = 'Training in progress...'
        training_state['start_time'] = datetime.now().isoformat()
        training_state['error'] = None

        from train import run_training
        meta = run_training()

        classifier.load_or_build_model()
        training_state['is_training'] = False
        training_state['progress'] = 'Completed successfully'
    except Exception as e:
        training_state['is_training'] = False
        training_state['progress'] = 'Failed'
        training_state['error'] = str(e)

@app.route('/api/train', methods=['POST'])
def trigger_training():
    if training_state['is_training']:
        return jsonify({'message': 'Training is already in progress', 'state': training_state}), 409

    t = threading.Thread(target=async_train_worker, daemon=True)
    t.start()
    return jsonify({
        'message': 'Training pipeline initiated successfully in background.',
        'status': 'started'
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print(f"Starting Smart Waste Segregation API server on http://localhost:{port} ...")
    app.run(host='0.0.0.0', port=port, debug=False)
