import os
import io
import time
import json
import numpy as np
from PIL import Image

import pillow_heif
pillow_heif.register_heif_opener()
try:
    import pillow_avif
except Exception:
    pass

import tensorflow as tf
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input
from tensorflow.keras import layers, models

CLASSES = ['Glass', 'Metal', 'Organic', 'Paper', 'Plastic']

RECOMMENDATIONS = {
    'Plastic': {
        'title': 'Recyclable Plastic Waste',
        'badge': 'Recyclable',
        'color': '#3b82f6',
        'bin_color': 'Blue Bin',
        'steps': [
            'Rinse and clean before recycling to eliminate food residue.',
            'Separate bottle caps and pumps if made of different plastics.',
            'Crush bottles and containers to save space in the recycling bin.',
            'Check local municipality guidelines for rigid vs soft plastics.'
        ],
        'eco_tip': 'Recycling 1 ton of plastic saves approx 5,774 kWh of electricity and 16.3 barrels of oil.'
    },
    'Paper': {
        'title': 'Recyclable Paper & Cardboard',
        'badge': 'Recyclable',
        'color': '#10b981',
        'bin_color': 'Green Bin',
        'steps': [
            'Keep paper completely dry; wet paper cannot be recycled properly.',
            'Flatten cardboard boxes to maximize collection capacity.',
            'Remove plastic tape, bubble wraps, and metallic clips.',
            'Compost or dispose soiled food wrappers (greasy pizza boxes) separately.'
        ],
        'eco_tip': 'Recycling 1 ton of paper saves 17 mature trees and 7,000 gallons of water.'
    },
    'Glass': {
        'title': 'Recyclable Glass Material',
        'badge': 'Recyclable',
        'color': '#06b6d4',
        'bin_color': 'Teal Bin',
        'steps': [
            'Handle broken glass carefully using protective gloves or wrap in newspaper.',
            'Rinse glass jars and bottles to remove all organic residues.',
            'Separate metal caps and cork stoppers into their respective bins.',
            'Do not mix ceramic dishes, mirrors, or lightbulbs with container glass.'
        ],
        'eco_tip': 'Glass can be recycled indefinitely without losing its purity or structural quality.'
    },
    'Metal': {
        'title': 'Recyclable Metal & Aluminum',
        'badge': 'Recyclable',
        'color': '#f59e0b',
        'bin_color': 'Yellow Bin',
        'steps': [
            'Empty and rinse metal beverage cans and food tins.',
            'Crush soda cans to optimize bin storage.',
            'Aluminum foil can be recycled if clean of grease and food residue.',
            'Keep non-ferrous metals separate where facilities permit.'
        ],
        'eco_tip': 'Recycling aluminum uses 95% less energy than producing aluminum from bauxite ore.'
    },
    'Organic': {
        'title': 'Biodegradable Organic Waste',
        'badge': 'Compostable',
        'color': '#84cc16',
        'bin_color': 'Brown / Organic Bin',
        'steps': [
            'Segregate food scraps, fruit/vegetable peels, and leftovers from plastic bags.',
            'Ideal for home composting or municipal organic waste digestion.',
            'Do not mix plastic cutlery, treated wood, or packaging with organic material.',
            'Keep organic bins sealed to prevent odors and insect intrusion.'
        ],
        'eco_tip': 'Composting organic waste reduces methane emissions from landfills and generates natural soil fertilizer.'
    }
}

MODEL_PATH_KERAS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'waste_classifier.keras')
MODEL_META_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'model_meta.json')

class WasteClassifier:
    def __init__(self):
        self.model = None
        self.meta = {}
        self.is_trained = False
        self.load_or_build_model()

    def build_mobilenet_model(self):
        base_model = MobileNetV2(
            weights='imagenet',
            include_top=False,
            input_shape=(224, 224, 3)
        )
        base_model.trainable = False

        inputs = tf.keras.Input(shape=(224, 224, 3))
        x = base_model(inputs, training=False)
        x = layers.GlobalAveragePooling2D()(x)
        x = layers.BatchNormalization()(x)
        x = layers.Dense(128, activation='relu')(x)
        x = layers.Dropout(0.3)(x)
        outputs = layers.Dense(len(CLASSES), activation='softmax')(x)

        model = models.Model(inputs=inputs, outputs=outputs, name='SmartWaste_MobileNetV2')
        model.compile(
            optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        return model

    def load_or_build_model(self):
        if os.path.exists(MODEL_PATH_KERAS):
            try:
                print(f"Loading trained model from {MODEL_PATH_KERAS}...")
                self.model = tf.keras.models.load_model(MODEL_PATH_KERAS, compile=False)
                self.is_trained = True
                print("Trained model loaded successfully.")
            except Exception as e:
                print(f"Error loading trained model: {e}. Building fresh model...")
                self.model = self.build_mobilenet_model()
                self.is_trained = False
        else:
            print("No saved trained model found. Initializing MobileNetV2 transfer learning backbone...")
            self.model = self.build_mobilenet_model()
            self.is_trained = False

        if os.path.exists(MODEL_META_PATH):
            try:
                with open(MODEL_META_PATH, 'r') as f:
                    self.meta = json.load(f)
            except Exception as e:
                print("Could not load model_meta.json:", e)

    def preprocess_image(self, image_bytes_or_pil):
        if isinstance(image_bytes_or_pil, bytes):
            img = Image.open(io.BytesIO(image_bytes_or_pil))
        else:
            img = image_bytes_or_pil

        if img.mode != 'RGB':
            img = img.convert('RGB')
        img = img.resize((224, 224))
        arr = np.array(img, dtype=np.float32)
        arr = preprocess_input(arr)
        arr = np.expand_dims(arr, axis=0)
        return arr

    def predict(self, image_bytes_or_pil, filename='uploaded_image.jpg'):
        start_time = time.time()
        try:
            processed_arr = self.preprocess_image(image_bytes_or_pil)
        except Exception as e:
            raise ValueError(f"Invalid or corrupted image format: {str(e)}")

        raw_preds = self.model.predict(processed_arr, verbose=0)[0]
        elapsed_ms = (time.time() - start_time) * 1000.0

        probs = {}
        for idx, cls_name in enumerate(CLASSES):
            probs[cls_name] = round(float(raw_preds[idx]) * 100.0, 2)

        pred_idx = int(np.argmax(raw_preds))
        pred_category = CLASSES[pred_idx]
        pred_confidence = round(float(raw_preds[pred_idx]) * 100.0, 2)

        rec_info = RECOMMENDATIONS.get(pred_category, {
            'title': f'{pred_category} Waste',
            'badge': 'Recyclable',
            'color': '#10b981',
            'bin_color': 'Designated Bin',
            'steps': ['Follow general waste sorting protocol.'],
            'eco_tip': 'Segregate properly to protect the ecosystem.'
        })

        model_status_str = "Trained MobileNetV2 Model" if self.is_trained else "Pretrained MobileNetV2 (Base)"

        return {
            'category': pred_category,
            'confidence': pred_confidence,
            'probabilities': probs,
            'recommendation': rec_info['steps'][0],
            'recommendation_details': rec_info,
            'processing_time_ms': round(elapsed_ms, 2),
            'timestamp': time.strftime('%Y-%m-%d %H:%M:%S'),
            'model_status': model_status_str,
            'filename': filename
        }

classifier_instance = WasteClassifier()
