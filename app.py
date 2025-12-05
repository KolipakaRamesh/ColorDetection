from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import cv2
import numpy as np
from PIL import Image
import io
import base64
from sklearn.cluster import KMeans
import webcolors
import os

app = Flask(__name__, static_folder='static')
CORS(app)

def get_color_name(rgb):
    """Convert RGB to closest color name"""
    try:
        color_name = webcolors.rgb_to_name(rgb)
        return color_name
    except ValueError:
        # Find closest color name
        min_colors = {}
        for key, name in webcolors.CSS3_HEX_TO_NAMES.items():
            r_c, g_c, b_c = webcolors.hex_to_rgb(key)
            rd = (r_c - rgb[0]) ** 2
            gd = (g_c - rgb[1]) ** 2
            bd = (b_c - rgb[2]) ** 2
            min_colors[(rd + gd + bd)] = name
        return min_colors[min(min_colors.keys())]

def rgb_to_hex(rgb):
    """Convert RGB tuple to hex string"""
    return '#{:02x}{:02x}{:02x}'.format(int(rgb[0]), int(rgb[1]), int(rgb[2]))

def extract_dominant_colors(image, num_colors=5):
    """Extract dominant colors from image using K-means clustering"""
    # Reshape image to be a list of pixels
    pixels = image.reshape(-1, 3)
    
    # Apply K-means clustering
    kmeans = KMeans(n_clusters=num_colors, random_state=42, n_init=10)
    kmeans.fit(pixels)
    
    # Get the colors
    colors = kmeans.cluster_centers_
    
    # Get the percentage of each color
    labels = kmeans.labels_
    counts = np.bincount(labels)
    percentages = counts / len(labels) * 100
    
    # Sort by percentage
    sorted_indices = np.argsort(percentages)[::-1]
    
    color_info = []
    for idx in sorted_indices:
        rgb = tuple(int(c) for c in colors[idx])
        color_info.append({
            'rgb': rgb,
            'hex': rgb_to_hex(rgb),
            'name': get_color_name(rgb),
            'percentage': float(percentages[idx])
        })
    
    return color_info

def detect_color_at_point(image, x, y, sample_size=10):
    """Detect color at a specific point with sampling"""
    h, w = image.shape[:2]
    
    # Ensure coordinates are within bounds
    x = max(sample_size, min(w - sample_size, x))
    y = max(sample_size, min(h - sample_size, y))
    
    # Sample area around the point
    sample = image[y-sample_size:y+sample_size, x-sample_size:x+sample_size]
    
    # Get average color
    avg_color = np.mean(sample, axis=(0, 1))
    rgb = tuple(int(c) for c in avg_color)
    
    return {
        'rgb': rgb,
        'hex': rgb_to_hex(rgb),
        'name': get_color_name(rgb)
    }

@app.route('/')
def index():
    return send_from_directory('static', 'index.html')

@app.route('/api/detect-color', methods=['POST'])
def detect_color():
    """Detect color at a specific point in the image"""
    try:
        data = request.json
        image_data = data['image'].split(',')[1]
        x = int(data['x'])
        y = int(data['y'])
        
        # Decode image
        image_bytes = base64.b64decode(image_data)
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Detect color
        color_info = detect_color_at_point(image, x, y)
        
        return jsonify(color_info)
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/extract-palette', methods=['POST'])
def extract_palette():
    """Extract color palette from image"""
    try:
        data = request.json
        image_data = data['image'].split(',')[1]
        num_colors = int(data.get('numColors', 5))
        
        # Decode image
        image_bytes = base64.b64decode(image_data)
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Extract palette
        palette = extract_dominant_colors(image, num_colors)
        
        return jsonify({'palette': palette})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/analyze-image', methods=['POST'])
def analyze_image():
    """Comprehensive image color analysis"""
    try:
        data = request.json
        image_data = data['image'].split(',')[1]
        
        # Decode image
        image_bytes = base64.b64decode(image_data)
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Convert to HSV for analysis
        hsv = cv2.cvtColor(image, cv2.COLOR_RGB2HSV)
        
        # Calculate statistics
        avg_hue = np.mean(hsv[:, :, 0])
        avg_saturation = np.mean(hsv[:, :, 1])
        avg_value = np.mean(hsv[:, :, 2])
        
        # Extract dominant colors
        palette = extract_dominant_colors(image, 8)
        
        # Determine overall color tone
        if avg_saturation < 50:
            tone = "Muted/Desaturated"
        elif avg_saturation > 150:
            tone = "Vibrant/Saturated"
        else:
            tone = "Moderate"
            
        if avg_value < 85:
            brightness = "Dark"
        elif avg_value > 170:
            brightness = "Bright"
        else:
            brightness = "Medium"
        
        return jsonify({
            'palette': palette,
            'statistics': {
                'averageHue': float(avg_hue),
                'averageSaturation': float(avg_saturation),
                'averageValue': float(avg_value),
                'tone': tone,
                'brightness': brightness
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    # Create static directory if it doesn't exist
    os.makedirs('static', exist_ok=True)
    app.run(debug=True, port=5000)
