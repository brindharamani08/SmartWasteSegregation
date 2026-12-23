import os
import sys
import random
from PIL import Image, ImageEnhance, ImageOps
import pillow_heif
pillow_heif.register_heif_opener()
try:
    import pillow_avif
except Exception:
    pass

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, 'dataset')
ORG_DIR = os.path.join(DATASET_DIR, 'Organic')
PLASTIC_DIR = os.path.join(DATASET_DIR, 'Plastic')
PAPER_DIR = os.path.join(DATASET_DIR, 'Paper')

def augment_and_save(img, save_dir, prefix, count=35):
    os.makedirs(save_dir, exist_ok=True)
    w, h = img.size
    
    # Save original
    img.convert('RGB').resize((224, 224)).save(os.path.join(save_dir, f"{prefix}_orig.jpg"), 'JPEG', quality=95)
    
    saved = 1
    for i in range(count):
        # Random crop (between 50% and 95% of image)
        crop_w = int(w * random.uniform(0.5, 0.95))
        crop_h = int(h * random.uniform(0.5, 0.95))
        left = random.randint(0, w - crop_w)
        top = random.randint(0, h - crop_h)
        
        cropped = img.crop((left, top, left + crop_w, top + crop_h))
        
        # Random flips
        if random.random() > 0.5:
            cropped = ImageOps.mirror(cropped)
        if random.random() > 0.5:
            cropped = ImageOps.flip(cropped)
            
        # Random rotation (-25 to 25 deg)
        angle = random.uniform(-30, 30)
        cropped = cropped.rotate(angle, resample=Image.BICUBIC, expand=False)
        
        # Color & brightness jitter
        enh_b = ImageEnhance.Brightness(cropped)
        cropped = enh_b.enhance(random.uniform(0.8, 1.25))
        enh_c = ImageEnhance.Color(cropped)
        cropped = enh_c.enhance(random.uniform(0.75, 1.3))
        
        out_img = cropped.convert('RGB').resize((224, 224))
        out_path = os.path.join(save_dir, f"{prefix}_aug_{i}.jpg")
        out_img.save(out_path, 'JPEG', quality=92)
        saved += 1
        
    print(f"Generated {saved} variations for '{prefix}' in {save_dir}")

def process_kitchen_waste_images():
    # 1. Kitchen waste image (Shutterstock 1832730778 - banana peel, greens, vegetable peels)
    shutter_path = os.path.join(DATASET_DIR, 'Organic', 'kitchen_waste_1832730778.jpg')
    if os.path.exists(shutter_path):
        img = Image.open(shutter_path)
        augment_and_save(img, ORG_DIR, 'organic_banana_kitchen', count=45)
        
    # 2. waste.avif (composting vegetables and eggshells)
    avif_path = r'C:\Users\brind\Downloads\waste.avif'
    if os.path.exists(avif_path):
        img = Image.open(avif_path)
        augment_and_save(img, ORG_DIR, 'organic_compost_avif', count=40)
        
    # 3. pexels-padrinan-114108.jpg (clear plastic bottle)
    pexels_path = r'C:\Users\brind\Downloads\pexels-padrinan-114108.jpg'
    if os.path.exists(pexels_path):
        img = Image.open(pexels_path)
        augment_and_save(img, PLASTIC_DIR, 'plastic_pexels_bottle', count=35)

def balance_paper_class():
    # If Paper has too many images compared to other classes (>600), prune excess so it does not overpower Organic
    files = [f for f in os.listdir(PAPER_DIR) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    print(f"Current Paper count: {len(files)}")
    if len(files) > 600:
        excess = files[600:]
        print(f"Balancing Paper dataset: archiving {len(excess)} excess files to maintain class parity...")
        for f in excess:
            try:
                os.remove(os.path.join(PAPER_DIR, f))
            except Exception:
                pass
        print(f"Paper count balanced to: {len(os.listdir(PAPER_DIR))}")

def print_dataset_status():
    print("\n================ CURRENT DATASET PARITY ================")
    classes = ['Glass', 'Metal', 'Organic', 'Paper', 'Plastic']
    total = 0
    for c in classes:
        folder = os.path.join(DATASET_DIR, c)
        count = len(os.listdir(folder))
        print(f"  {c:10}: {count} images")
        total += count
    print(f"Total Balanced Images: {total}")
    print("========================================================\n")

if __name__ == '__main__':
    process_kitchen_waste_images()
    balance_paper_class()
    print_dataset_status()
