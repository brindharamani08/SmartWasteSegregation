import os
import io
import json
import urllib.request
import zipfile
import shutil
from PIL import Image
from concurrent.futures import ThreadPoolExecutor

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, 'dataset')
SAMPLES_DIR = os.path.join(BASE_DIR, 'test_samples')

CLASSES = ['Glass', 'Metal', 'Organic', 'Paper', 'Plastic']

def setup_directories():
    for c in CLASSES:
        os.makedirs(os.path.join(DATASET_DIR, c), exist_ok=True)
        os.makedirs(os.path.join(SAMPLES_DIR, c), exist_ok=True)
    print("Directories initialized at:", DATASET_DIR)

def download_and_extract_trashnet():
    print("Checking TrashNet...")
    url = 'https://raw.githubusercontent.com/garythung/trashnet/master/data/dataset-resized.zip'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    print("Downloading TrashNet (42.8 MB)...")
    with urllib.request.urlopen(req) as resp:
        data = resp.read()
    print("Downloaded. Extracting categories...")
    
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        for file_info in z.infolist():
            filename = file_info.filename
            if not filename.endswith('.jpg') and not filename.endswith('.jpeg') and not filename.endswith('.png'):
                continue
            
            parts = filename.split('/')
            if len(parts) < 2:
                continue
            folder = parts[1].lower()
            img_name = parts[-1]
            
            target_class = None
            if folder == 'glass':
                target_class = 'Glass'
            elif folder == 'metal':
                target_class = 'Metal'
            elif folder in ['paper', 'cardboard']:
                target_class = 'Paper'
            elif folder == 'plastic':
                target_class = 'Plastic'
            
            if target_class:
                target_path = os.path.join(DATASET_DIR, target_class, f"{folder}_{img_name}")
                with z.open(file_info) as source, open(target_path, 'wb') as dest:
                    dest.write(source.read())

    print("TrashNet extracted for Glass, Metal, Paper, Plastic.")

def download_organic():
    print("Fetching Organic waste images list from alphatrash-dataset...")
    url = 'https://api.github.com/repos/Patipol-BKK/alphatrash-dataset/contents/trash_dataset/train/organic'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as resp:
        items = json.loads(resp.read())
    
    print(f"Found {len(items)} organic images in repository. Downloading 400 images for balance...")
    selected_items = items[:400]
    
    def download_one(item):
        name = item['name']
        d_url = item.get('download_url')
        if not d_url:
            return
        dest_path = os.path.join(DATASET_DIR, 'Organic', f"organic_{name}")
        if os.path.exists(dest_path):
            return
        try:
            r = urllib.request.Request(d_url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(r, timeout=10) as response:
                content = response.read()
                # Verify valid image with PIL
                img = Image.open(io.BytesIO(content))
                img.verify()
                with open(dest_path, 'wb') as f:
                    f.write(content)
        except Exception as e:
            pass

    with ThreadPoolExecutor(max_workers=16) as pool:
        pool.map(download_one, selected_items)
    
    print(f"Organic downloaded: {len(os.listdir(os.path.join(DATASET_DIR, 'Organic')))} images.")

def create_sample_test_images():
    print("Creating quick test sample images for UI...")
    for c in CLASSES:
        src_dir = os.path.join(DATASET_DIR, c)
        dst_dir = os.path.join(SAMPLES_DIR, c)
        files = [f for f in os.listdir(src_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
        for f in files[:4]:
            shutil.copy2(os.path.join(src_dir, f), os.path.join(dst_dir, f))
    print("Sample test images created in:", SAMPLES_DIR)

def print_summary():
    print("\n================ DATASET SUMMARY ================")
    total = 0
    for c in CLASSES:
        count = len(os.listdir(os.path.join(DATASET_DIR, c)))
        print(f"  {c:10}: {count} images")
        total += count
    print(f"Total Dataset Images: {total}")
    print("=================================================\n")

if __name__ == '__main__':
    setup_directories()
    download_and_extract_trashnet()
    download_organic()
    create_sample_test_images()
    print_summary()
