# 🎨 VisionAI - Color Detection Project

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-3.0.0-green.svg)
![OpenCV](https://img.shields.io/badge/OpenCV-4.8.1-red.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![Status](https://img.shields.io/badge/Status-Active-success.svg)

A comprehensive computer vision application for real-time color detection and analysis using OpenCV and Flask. Extract dominant colors, analyze images, and detect colors from webcam or uploaded images with an intuitive web interface.

## 📸 Screenshots

> **Note**: Add screenshots of your application here to showcase the features

### Webcam Mode
![Webcam Mode](docs/screenshots/webcam-mode.png)

### Image Upload & Analysis
![Image Upload](docs/screenshots/upload-mode.png)

### Color Palette Extraction
![Color Palette](docs/screenshots/palette-mode.png)

---

## ✨ Features

### 🎥 Webcam Mode
- Real-time color detection from your webcam
- Click anywhere on the video feed to identify colors
- Live preview with color picker cursor

### 🖼️ Image Upload Mode
- Upload images (PNG, JPG, JPEG)
- Drag and drop support
- Click any point to detect specific colors
- Automatic image analysis on upload

### 🎨 Color Palette Mode
- Extract dominant colors from images
- Customizable number of colors (3-10)
- Shows color percentages
- K-means clustering for accurate color extraction

### 📊 Image Analysis
- Average hue, saturation, and brightness
- Color tone classification
- Brightness level analysis
- Comprehensive statistics panel

### 🎯 Color Information
- Color names (closest CSS3 color name)
- HEX values
- RGB values
- Individual R, G, B components

## Technology Stack

### Backend
- **Python 3.x**
- **Flask** - Web framework
- **OpenCV** - Computer vision
- **NumPy** - Numerical computing
- **scikit-learn** - K-means clustering
- **Pillow** - Image processing
- **webcolors** - Color name conversion

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling with modern design
- **Vanilla JavaScript** - Interactive functionality
- **Canvas API** - Image processing

## 📋 Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- Webcam (optional, for webcam mode)
- Modern web browser (Chrome, Firefox, Safari, or Edge)

## 🚀 Installation

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/VisionAI-ColorDetection.git
cd VisionAI-ColorDetection
```

### 2. Create a virtual environment (recommended)
```bash
python -m venv venv
```

### 3. Activate the virtual environment
```bash
# Windows
.\venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

### 4. Install dependencies
```bash
pip install -r requirements.txt
```

### 5. Verify installation
```bash
python -c "import cv2; import flask; print('Installation successful!')"
```

## Usage

1. **Start the Flask server**:
```bash
python app.py
```

2. **Open your browser** and navigate to:
```
http://localhost:5000
```

3. **Choose your mode**:
   - **Webcam**: Click "Start Camera" and click anywhere on the video
   - **Upload**: Drag and drop or click to upload an image
   - **Palette**: View extracted color palette from uploaded images

## API Endpoints

### POST `/api/detect-color`
Detect color at a specific point in an image.

**Request Body**:
```json
{
  "image": "base64_encoded_image",
  "x": 100,
  "y": 150
}
```

**Response**:
```json
{
  "rgb": [255, 128, 64],
  "hex": "#ff8040",
  "name": "coral"
}
```

### POST `/api/extract-palette`
Extract dominant colors from an image.

**Request Body**:
```json
{
  "image": "base64_encoded_image",
  "numColors": 5
}
```

**Response**:
```json
{
  "palette": [
    {
      "rgb": [255, 128, 64],
      "hex": "#ff8040",
      "name": "coral",
      "percentage": 35.2
    }
  ]
}
```

### POST `/api/analyze-image`
Comprehensive image color analysis.

**Request Body**:
```json
{
  "image": "base64_encoded_image"
}
```

**Response**:
```json
{
  "palette": [...],
  "statistics": {
    "averageHue": 120.5,
    "averageSaturation": 85.3,
    "averageValue": 150.2,
    "tone": "Vibrant/Saturated",
    "brightness": "Medium"
  }
}
```

## 📁 Project Structure

```
ColorDetection/
├── app.py                     # Flask backend server
├── requirements.txt           # Python dependencies
├── README.md                  # Project documentation
├── .gitignore                 # Git ignore rules
├── venv/                      # Virtual environment (not in repo)
└── static/                    # Frontend files
    ├── index.html             # Main HTML page
    ├── styles.css             # CSS styling
    └── script.js              # JavaScript logic
```

### File Descriptions

- **app.py**: Main Flask application with API endpoints for color detection, palette extraction, and image analysis
- **requirements.txt**: Lists all Python package dependencies with version numbers
- **static/index.html**: Single-page application with webcam, upload, and palette modes
- **static/styles.css**: Modern CSS with gradients, animations, and responsive design
- **static/script.js**: Handles user interactions, API calls, and canvas operations

## Features in Detail

### Color Detection Algorithm
- Uses K-means clustering for dominant color extraction
- Samples area around click point for accurate color detection
- Converts RGB to closest named color using CSS3 color library

### Image Analysis
- HSV color space analysis for accurate color statistics
- Brightness and saturation classification
- Color distribution analysis

### User Interface
- Modern, gradient-based design
- Smooth animations and transitions
- Responsive layout for all screen sizes
- Interactive color picker with visual feedback

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Requires webcam access for webcam mode

## Performance Tips

- Use images under 10MB for faster processing
- Higher resolution images take longer to process
- Webcam resolution is set to 1280x720 for optimal performance

## Troubleshooting

### Webcam not working
- Check browser permissions for camera access
- Ensure no other application is using the webcam
- Try a different browser

### Image upload not working
- Check file size (max 10MB recommended)
- Ensure file format is PNG, JPG, or JPEG
- Clear browser cache and reload

### API errors
- Ensure Flask server is running
- Check console for error messages
- Verify CORS is enabled

## 🛠️ Development

### Running in Development Mode

```bash
# Enable debug mode for auto-reload
python app.py
```

The Flask server runs with debug mode enabled by default, which provides:
- Auto-reload on code changes
- Detailed error messages
- Interactive debugger

### Code Style

This project follows:
- **Python**: PEP 8 style guide
- **JavaScript**: ES6+ standards
- **CSS**: BEM naming convention

### Testing

To test the API endpoints:

```bash
# Test color detection endpoint
curl -X POST http://localhost:5000/api/detect-color \
  -H "Content-Type: application/json" \
  -d '{"image": "data:image/png;base64,...", "x": 100, "y": 100}'
```

## 🚢 Deployment

### Production Deployment

For production, disable debug mode:

```python
if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5000)
```

### Docker Deployment

Create a `Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["python", "app.py"]
```

Build and run:

```bash
docker build -t visionai-color-detection .
docker run -p 5000:5000 visionai-color-detection
```

### Heroku Deployment

1. Create a `Procfile`:
```
web: gunicorn app:app
```

2. Add `gunicorn` to requirements.txt

3. Deploy:
```bash
heroku create your-app-name
git push heroku main
```

## 📝 Version History

### v1.0.0 (Current)
- Initial release
- Webcam color detection
- Image upload and analysis
- Color palette extraction
- Real-time color naming
- Modern responsive UI

## 🗺️ Future Enhancements

- [ ] Video file upload and processing
- [ ] Color history tracking
- [ ] Export color palettes (JSON, CSS, SCSS)
- [ ] Color scheme generation (complementary, analogous, triadic)
- [ ] Multi-language support
- [ ] Mobile app version (React Native/Flutter)
- [ ] Color accessibility checker (WCAG compliance)
- [ ] Batch image processing
- [ ] API rate limiting and authentication
- [ ] Database integration for user profiles

## License

MIT License - feel free to use for educational and commercial purposes.

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/AmazingFeature`)
3. **Commit your changes** (`git commit -m 'Add some AmazingFeature'`)
4. **Push to the branch** (`git push origin feature/AmazingFeature`)
5. **Open a Pull Request**

### Contribution Guidelines

- Write clear, descriptive commit messages
- Add comments for complex logic
- Update documentation for new features
- Test your changes thoroughly
- Follow existing code style

## 📞 Support

If you have any questions or run into issues:

- **Issues**: Open an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions
- **Email**: support@visionai.example.com (replace with your email)

## 👥 Authors

**VisionAI Team**
- Created with ❤️ for the computer vision community

## 🙏 Acknowledgments

- OpenCV community for excellent documentation
- Flask team for the lightweight web framework
- scikit-learn for K-means clustering implementation
- webcolors library for color name mapping

## 📚 Resources

- [OpenCV Documentation](https://docs.opencv.org/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Color Theory Basics](https://www.colormatters.com/color-and-design/basic-color-theory)
- [Web Color Names](https://www.w3.org/TR/css-color-3/#svg-color)

---

<div align="center">

**Enjoy exploring colors with VisionAI! 🎨**

Made with 💙 by the VisionAI Team

⭐ Star this repo if you find it helpful!

</div>
