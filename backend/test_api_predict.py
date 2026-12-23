import requests
import json
import os

url = 'http://localhost:5000/api/predict'
sample_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'test_samples', 'Plastic', 'plastic_plastic1.jpg')

print("Sending request to", url, "with", sample_path)
with open(sample_path, 'rb') as f:
    files = {'image': ('plastic_plastic1.jpg', f, 'image/jpeg')}
    res = requests.post(url, files=files)

print("Response status:", res.status_code)
print(json.dumps(res.json(), indent=2))
