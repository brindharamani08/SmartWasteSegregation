import os
import sys

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BACKEND_DIR)
sys.path.insert(0, BACKEND_DIR)

from model import WasteClassifier, CLASSES
from database import insert_classification, get_stats, get_all_classifications

def test_pipeline():
    classifier = WasteClassifier()
    print("Classifier initialized. Is trained:", classifier.is_trained)
    
    samples_dir = os.path.join(PROJECT_DIR, 'test_samples')
    for c in CLASSES:
        cat_dir = os.path.join(samples_dir, c)
        if os.path.exists(cat_dir):
            for f in os.listdir(cat_dir)[:2]:
                path = os.path.join(cat_dir, f)
                with open(path, 'rb') as img_f:
                    data = img_f.read()
                    res = classifier.predict(data, filename=f)
                    new_id = insert_classification(
                        filename=f,
                        category=res['category'],
                        confidence=res['confidence'],
                        probabilities=res['probabilities'],
                        recommendation=res['recommendation'],
                        processing_time_ms=res['processing_time_ms'],
                        model_status=res['model_status']
                    )
                    print(f"[{c}] Image '{f}' -> Pred: {res['category']} ({res['confidence']}%) | {res['processing_time_ms']}ms | ID: {new_id}")

    stats = get_stats()
    print("\nVerified Database Stats:")
    print(stats)

if __name__ == '__main__':
    test_pipeline()
