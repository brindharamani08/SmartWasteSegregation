# SMART WASTE SEGREGATION USING DEEP LEARNING

**Academic Mini-Project Implementation & Review Package**

An intelligent, real-time waste classification system powered by Convolutional Neural Network (CNN) Transfer Learning with **MobileNetV2** and an eco-friendly dark emerald dashboard interface.

---

## 1. System Architecture

```
User / Camera (Image Upload)
           │
           ▼
React 18 + Vite Frontend (Dashboard, Classifier, Analytics, History)
           │ HTTP POST (multipart/form-data)
           ▼
Python Flask REST API (Port 5000)
           │
           ▼
Image Preprocessing Pipeline (224x224 RGB, MobileNetV2 Normalization)
           │
           ▼
MobileNetV2 Transfer Learning Backbone (ImageNet Pretrained)
           │
           ▼
GlobalAveragePooling2D + BatchNormalization + Dense(128) + Dropout(0.35)
           │
           ▼
5-Class Softmax Classification Head (Plastic, Paper, Glass, Metal, Organic)
           │
           ├──► Probability Distribution (%)
           ├──► Category-Specific Disposal Guidance
           └──► Persistent SQLite History Log (smart_waste.db)
```

---

## 2. Five Waste Categories Classified

1. **Plastic** — Polyethylene bottles, caps, bags, rigid containers *(Blue Bin / Recyclable)*
2. **Paper** — Cardboard boxes, newspapers, magazines, office paper *(Green Bin / Recyclable)*
3. **Glass** — Beverage bottles, glass jars, broken glass shards *(Teal Bin / Recyclable)*
4. **Metal** — Aluminum soda cans, tin cans, foil packaging *(Yellow Bin / Recyclable)*
5. **Organic** — Food leftovers, fruit/vegetable peels, organic scraps *(Brown Bin / Compostable)*

---

## 3. Measured Deep Learning Performance

The model was trained on **2,596 verified images** and evaluated on an independent **15% stratified test set** (390 images) never seen during training or validation:

- **Overall Test Accuracy**: **86.67%**
- **Weighted Precision**: **87.29%**
- **Weighted Recall**: **86.67%**
- **Weighted F1-Score**: **86.76%**
- **Average Inference Latency**: ~35–50 ms on CPU

### Class-Wise F1-Scores:
- **Organic**: **100.0%**
- **Paper**: **94.88%**
- **Plastic**: **80.26%**
- **Glass**: **79.50%**
- **Metal**: **76.79%**

---

## 4. Quick Start Commands

### Option A: One-Click Launcher
Double-click `run_project.bat` in the root folder. It starts both servers and opens `http://localhost:3000`.

### Option B: Manual Commands

#### 1. Start Python Backend:
```bash
cd "c:\smart waste\backend"
python app.py
```
*API runs on `http://localhost:5000`*

#### 2. Start React Frontend:
```bash
cd "c:\smart waste\frontend"
npm run dev
```
*Web application runs on `http://localhost:3000`*

#### 3. Re-Train Model (Optional):
```bash
cd "c:\smart waste\backend"
python train.py
```
*Automatically performs stratified split, data augmentation, MobileNetV2 training with early stopping, test evaluation, and saves `waste_classifier.keras` and `model_meta.json`.*

---

## 5. File & Directory Structure

```
c:\smart waste\
├── run_project.bat              # One-click system launcher
├── start_backend.bat            # Backend launcher
├── start_frontend.bat           # Frontend launcher
├── train_model.bat              # Training pipeline launcher
├── prepare_dataset.py           # Dataset downloader & organizer
├── README.md                    # Project documentation
│
├── dataset\                     # 2,596 training/test images
│   ├── Glass\                   # 501 images
│   ├── Metal\                   # 410 images
│   ├── Organic\                 # 206 images
│   ├── Paper\                   # 997 images
│   └── Plastic\                 # 482 images
│
├── test_samples\                # Quick evaluation samples for each category
│   ├── Glass\
│   ├── Metal\
│   ├── Organic\
│   ├── Paper\
│   └── Plastic\
│
├── backend\
│   ├── app.py                   # Flask REST API with CORS
│   ├── model.py                 # MobileNetV2 inference & disposal guidance
│   ├── train.py                 # Training, early stopping, evaluation script
│   ├── database.py              # SQLite persistence layer
│   ├── smart_waste.db           # SQLite database
│   ├── waste_classifier.keras   # Trained model weights (11.66 MB)
│   ├── model_meta.json          # Metrics, confusion matrix, training history
│   └── requirements.txt         # Python dependencies
│
└── frontend\
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── index.html
    └── src\
        ├── types\index.ts       # TypeScript definitions
        ├── services\api.ts      # API communication layer
        ├── components\
        │   ├── Sidebar.tsx      # Emerald navigation sidebar
        │   └── Navbar.tsx       # Live status header
        └── pages\
            ├── Dashboard.tsx    # Live statistics & charts
            ├── Classifier.tsx   # Drag & drop upload, sample test, results
            ├── History.tsx      # Persistent SQLite history with search/filter
            ├── Analytics.tsx    # Recharts data visualizations
            ├── ModelPerformance.tsx # DL architecture, metrics & confusion matrix
            ├── DatasetOverview.tsx  # Class counts & stratification
            └── About.tsx        # Report-aligned project summary
```
