import os
import sys
import json
import time
import shutil
import numpy as np
from PIL import Image

import pillow_heif
pillow_heif.register_heif_opener()
try:
    import pillow_avif
except Exception:
    pass

from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, precision_recall_fscore_support

import tensorflow as tf
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input
from tensorflow.keras import layers, models, callbacks

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_DIR = os.path.join(BASE_DIR, 'dataset')
MODEL_SAVE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'waste_classifier.keras')
META_SAVE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'model_meta.json')

CLASSES = ['Glass', 'Metal', 'Organic', 'Paper', 'Plastic']
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 6

def check_and_gather_dataset():
    print(f"Scanning dataset directory: {DATASET_DIR}")
    image_paths = []
    labels = []
    class_counts = {}

    for idx, c in enumerate(CLASSES):
        class_folder = os.path.join(DATASET_DIR, c)
        if not os.path.exists(class_folder):
            os.makedirs(class_folder, exist_ok=True)
        files = [
            os.path.join(class_folder, f)
            for f in os.listdir(class_folder)
            if f.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.webp'))
        ]
        class_counts[c] = len(files)
        for f in files:
            image_paths.append(f)
            labels.append(idx)

    print("Class Counts:", class_counts)
    total_imgs = len(image_paths)
    print(f"Total Images Found: {total_imgs}")
    if total_imgs < 10:
        raise ValueError(f"Dataset too small ({total_imgs} images). Please ensure dataset images are downloaded.")

    return image_paths, labels, class_counts

def build_dataset_generator(image_paths, labels, is_training=False):
    def generator():
        for path, lbl in zip(image_paths, labels):
            try:
                img = Image.open(path)
                if img.mode != 'RGB':
                    img = img.convert('RGB')
                img = img.resize(IMG_SIZE)
                arr = np.array(img, dtype=np.float32)
                arr = preprocess_input(arr)
                one_hot = np.zeros(len(CLASSES), dtype=np.float32)
                one_hot[lbl] = 1.0
                yield arr, one_hot
            except Exception:
                continue

    output_signature = (
        tf.TensorSpec(shape=(IMG_SIZE[0], IMG_SIZE[1], 3), dtype=tf.float32),
        tf.TensorSpec(shape=(len(CLASSES),), dtype=tf.float32)
    )

    ds = tf.data.Dataset.from_generator(generator, output_signature=output_signature)
    
    if is_training:
        ds = ds.shuffle(buffer_size=min(len(image_paths), 1000))

    ds = ds.batch(BATCH_SIZE).prefetch(tf.data.AUTOTUNE)
    return ds

def create_waste_cnn_model():
    print("Building MobileNetV2 Transfer Learning Architecture...")
    base_model = MobileNetV2(
        weights='imagenet',
        include_top=False,
        input_shape=(IMG_SIZE[0], IMG_SIZE[1], 3)
    )
    base_model.trainable = False

    data_augmentation = tf.keras.Sequential([
        layers.RandomFlip("horizontal"),
        layers.RandomRotation(0.15),
        layers.RandomZoom(0.15),
    ], name="data_augmentation")

    inputs = tf.keras.Input(shape=(IMG_SIZE[0], IMG_SIZE[1], 3))
    x = data_augmentation(inputs)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D(name="global_avg_pool")(x)
    x = layers.BatchNormalization(name="batch_norm")(x)
    x = layers.Dense(128, activation='relu', name="dense_features")(x)
    x = layers.Dropout(0.35, name="dropout")(x)
    outputs = layers.Dense(len(CLASSES), activation='softmax', name="waste_probabilities")(x)

    model = models.Model(inputs=inputs, outputs=outputs, name="SmartWaste_MobileNetV2")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    return model

def run_training():
    start_train_time = time.time()
    paths, labels, class_counts = check_and_gather_dataset()

    # Stratified Train/Val/Test Split (70% train, 15% val, 15% test)
    X_train, X_temp, y_train, y_temp = train_test_split(
        paths, labels, test_size=0.30, random_state=42, stratify=labels
    )
    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.50, random_state=42, stratify=y_temp
    )

    print(f"Dataset Split: Train={len(X_train)}, Val={len(X_val)}, Test={len(X_test)}")

    train_ds = build_dataset_generator(X_train, y_train, is_training=True)
    val_ds = build_dataset_generator(X_val, y_val, is_training=False)

    model = create_waste_cnn_model()

    es = callbacks.EarlyStopping(
        monitor='val_loss',
        patience=3,
        restore_best_weights=True,
        verbose=1
    )
    rlr = callbacks.ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=2,
        min_lr=1e-5,
        verbose=1
    )

    print(f"\nBeginning training for up to {EPOCHS} epochs...")
    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=EPOCHS,
        callbacks=[es, rlr],
        verbose=1
    )

    print(f"\nSaving trained model to {MODEL_SAVE_PATH}...")
    model.save(MODEL_SAVE_PATH)

    # Fast Batch Evaluation on Test Set
    print("\nRunning comprehensive evaluation on independent Test Set...")
    test_ds = build_dataset_generator(X_test, y_test, is_training=False)
    raw_preds = model.predict(test_ds, verbose=1)
    y_pred = [int(np.argmax(p)) for p in raw_preds]
    y_true = y_test[:len(y_pred)]

    acc = float(accuracy_score(y_true, y_pred))
    p_prec, p_rec, p_f1, _ = precision_recall_fscore_support(y_true, y_pred, average='weighted', zero_division=0)
    cm = confusion_matrix(y_true, y_pred).tolist()

    report_dict = classification_report(y_true, y_pred, target_names=CLASSES, output_dict=True, zero_division=0)

    # Class-wise metrics
    class_metrics = {}
    for c in CLASSES:
        if c in report_dict:
            class_metrics[c] = {
                'precision': round(float(report_dict[c]['precision']) * 100.0, 2),
                'recall': round(float(report_dict[c]['recall']) * 100.0, 2),
                'f1_score': round(float(report_dict[c]['f1-score']) * 100.0, 2),
                'support': int(report_dict[c]['support'])
            }

    history_dict = {
        'loss': [float(x) for x in history.history.get('loss', [])],
        'accuracy': [float(x) for x in history.history.get('accuracy', [])],
        'val_loss': [float(x) for x in history.history.get('val_loss', [])],
        'val_accuracy': [float(x) for x in history.history.get('val_accuracy', [])]
    }

    train_duration = round(time.time() - start_train_time, 2)

    metadata = {
        'model_name': 'MobileNetV2 Transfer Learning',
        'backbone': 'MobileNetV2 (ImageNet Pretrained)',
        'image_size': [IMG_SIZE[0], IMG_SIZE[1], 3],
        'classes': CLASSES,
        'dataset': {
            'total_samples': len(paths),
            'class_distribution': class_counts,
            'split': {
                'train': len(X_train),
                'val': len(X_val),
                'test': len(X_test)
            }
        },
        'training': {
            'epochs_completed': len(history.history.get('loss', [])),
            'batch_size': BATCH_SIZE,
            'learning_rate': 0.001,
            'optimizer': 'Adam',
            'duration_seconds': train_duration,
            'timestamp': time.strftime('%Y-%m-%d %H:%M:%S'),
            'history': history_dict
        },
        'evaluation': {
            'test_accuracy': round(acc * 100.0, 2),
            'weighted_precision': round(float(p_prec) * 100.0, 2),
            'weighted_recall': round(float(p_rec) * 100.0, 2),
            'weighted_f1_score': round(float(p_f1) * 100.0, 2),
            'confusion_matrix': cm,
            'class_metrics': class_metrics
        },
        'status': 'Trained and Evaluated'
    }

    with open(META_SAVE_PATH, 'w') as f:
        json.dump(metadata, f, indent=2)

    print("\n================ TRAINING COMPLETE ================")
    print(f"Accuracy : {metadata['evaluation']['test_accuracy']}%")
    print(f"Precision: {metadata['evaluation']['weighted_precision']}%")
    print(f"Recall   : {metadata['evaluation']['weighted_recall']}%")
    print(f"F1-Score : {metadata['evaluation']['weighted_f1_score']}%")
    print(f"Metadata saved to: {META_SAVE_PATH}")
    print("===================================================\n")
    return metadata

if __name__ == '__main__':
    run_training()
