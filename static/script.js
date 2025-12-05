// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// State Management
let currentMode = 'webcam';
let webcamStream = null;
let currentImage = null;

// DOM Elements
const modeBtns = document.querySelectorAll('.mode-btn');
const modeContents = document.querySelectorAll('.mode-content');
const webcamVideo = document.getElementById('webcam');
const webcamCanvas = document.getElementById('webcam-canvas');
const startWebcamBtn = document.getElementById('start-webcam');
const stopWebcamBtn = document.getElementById('stop-webcam');
const uploadArea = document.getElementById('upload-area');
const imageUpload = document.getElementById('image-upload');
const uploadedContainer = document.getElementById('uploaded-container');
const uploadedImage = document.getElementById('uploaded-image');
const uploadCanvas = document.getElementById('upload-canvas');
const colorDisplay = document.getElementById('color-display');
const colorDetails = document.getElementById('color-details');
const cursor = document.getElementById('cursor');
const uploadCursor = document.getElementById('upload-cursor');
const numColorsSlider = document.getElementById('num-colors');
const numColorsValue = document.getElementById('num-colors-value');
const paletteGrid = document.getElementById('palette-grid');
const statsPanel = document.getElementById('stats-panel');
const statsGrid = document.getElementById('stats-grid');

// Mode Switching
modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        switchMode(mode);
    });
});

function switchMode(mode) {
    currentMode = mode;
    
    // Update buttons
    modeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    // Update content
    modeContents.forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${mode}-mode`).classList.add('active');
    
    // Mode-specific setup
    if (mode === 'palette' && currentImage) {
        extractPalette();
    }
    
    // Hide stats panel for webcam mode
    if (mode === 'webcam') {
        statsPanel.style.display = 'none';
    }
}

// Webcam Functions
startWebcamBtn.addEventListener('click', startWebcam);
stopWebcamBtn.addEventListener('click', stopWebcam);

async function startWebcam() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 1280, height: 720 } 
        });
        webcamStream = stream;
        webcamVideo.srcObject = stream;
        
        startWebcamBtn.style.display = 'none';
        stopWebcamBtn.style.display = 'flex';
        
        // Enable color picking
        webcamVideo.addEventListener('click', handleWebcamClick);
        webcamVideo.addEventListener('mousemove', handleWebcamMouseMove);
    } catch (error) {
        console.error('Error accessing webcam:', error);
        showError('Could not access webcam. Please check permissions.');
    }
}

function stopWebcam() {
    if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
        webcamStream = null;
        webcamVideo.srcObject = null;
        
        startWebcamBtn.style.display = 'flex';
        stopWebcamBtn.style.display = 'none';
        
        cursor.classList.remove('active');
        webcamVideo.removeEventListener('click', handleWebcamClick);
        webcamVideo.removeEventListener('mousemove', handleWebcamMouseMove);
    }
}

function handleWebcamMouseMove(e) {
    const rect = webcamVideo.getBoundingClientRect();
    cursor.style.left = e.clientX - rect.left + 'px';
    cursor.style.top = e.clientY - rect.top + 'px';
    cursor.classList.add('active');
}

async function handleWebcamClick(e) {
    const rect = webcamVideo.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (webcamVideo.videoWidth / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (webcamVideo.videoHeight / rect.height));
    
    // Capture frame
    webcamCanvas.width = webcamVideo.videoWidth;
    webcamCanvas.height = webcamVideo.videoHeight;
    const ctx = webcamCanvas.getContext('2d');
    ctx.drawImage(webcamVideo, 0, 0);
    
    const imageData = webcamCanvas.toDataURL('image/jpeg');
    await detectColorAtPoint(imageData, x, y);
}

// Upload Functions
uploadArea.addEventListener('click', () => imageUpload.click());
imageUpload.addEventListener('change', handleImageUpload);

// Drag and Drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'rgba(102, 126, 234, 0.8)';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        loadImage(file);
    }
});

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        loadImage(file);
    }
}

function loadImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        uploadedImage.src = e.target.result;
        currentImage = e.target.result;
        uploadArea.style.display = 'none';
        uploadedContainer.style.display = 'block';
        
        // Enable color picking
        uploadedImage.addEventListener('click', handleUploadClick);
        uploadedImage.addEventListener('mousemove', handleUploadMouseMove);
        
        // Analyze image
        analyzeImage(e.target.result);
    };
    reader.readAsDataURL(file);
}

function handleUploadMouseMove(e) {
    const rect = uploadedImage.getBoundingClientRect();
    uploadCursor.style.left = e.clientX - rect.left + 'px';
    uploadCursor.style.top = e.clientY - rect.top + 'px';
    uploadCursor.classList.add('active');
}

async function handleUploadClick(e) {
    const rect = uploadedImage.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (uploadedImage.naturalWidth / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (uploadedImage.naturalHeight / rect.height));
    
    await detectColorAtPoint(currentImage, x, y);
}

// Palette Functions
numColorsSlider.addEventListener('input', (e) => {
    numColorsValue.textContent = e.target.value;
    if (currentImage) {
        extractPalette();
    }
});

async function extractPalette() {
    if (!currentImage) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/extract-palette`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                image: currentImage,
                numColors: parseInt(numColorsSlider.value)
            })
        });
        
        const data = await response.json();
        displayPalette(data.palette);
    } catch (error) {
        console.error('Error extracting palette:', error);
        showError('Failed to extract color palette');
    }
}

function displayPalette(palette) {
    paletteGrid.innerHTML = '';
    
    palette.forEach(color => {
        const item = document.createElement('div');
        item.className = 'palette-item';
        item.innerHTML = `
            <div class="palette-color" style="background-color: ${color.hex}"></div>
            <div class="palette-info">
                <h3>${color.name}</h3>
                <p>HEX: ${color.hex}</p>
                <p>RGB: ${color.rgb[0]}, ${color.rgb[1]}, ${color.rgb[2]}</p>
                <span class="palette-percentage">${color.percentage.toFixed(1)}%</span>
            </div>
        `;
        
        item.addEventListener('click', () => {
            displayColorInfo(color);
        });
        
        paletteGrid.appendChild(item);
    });
}

// Color Detection
async function detectColorAtPoint(imageData, x, y) {
    try {
        const response = await fetch(`${API_BASE_URL}/detect-color`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: imageData, x, y })
        });
        
        const color = await response.json();
        displayColorInfo(color);
    } catch (error) {
        console.error('Error detecting color:', error);
        showError('Failed to detect color');
    }
}

function displayColorInfo(color) {
    colorDisplay.style.backgroundColor = color.hex;
    colorDisplay.innerHTML = '';
    
    colorDetails.innerHTML = `
        <div class="detail-item">
            <span class="detail-label">Color Name</span>
            <span class="detail-value">${color.name}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">HEX</span>
            <span class="detail-value">${color.hex}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">RGB</span>
            <span class="detail-value">${color.rgb[0]}, ${color.rgb[1]}, ${color.rgb[2]}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">R</span>
            <span class="detail-value">${color.rgb[0]}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">G</span>
            <span class="detail-value">${color.rgb[1]}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">B</span>
            <span class="detail-value">${color.rgb[2]}</span>
        </div>
    `;
}

// Image Analysis
async function analyzeImage(imageData) {
    try {
        const response = await fetch(`${API_BASE_URL}/analyze-image`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: imageData })
        });
        
        const data = await response.json();
        displayStats(data.statistics);
        displayPalette(data.palette);
        
        // Switch to palette mode to show results
        if (currentMode === 'upload') {
            switchMode('palette');
        }
    } catch (error) {
        console.error('Error analyzing image:', error);
        showError('Failed to analyze image');
    }
}

function displayStats(stats) {
    statsPanel.style.display = 'block';
    
    const gradients = [
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    ];
    
    const statItems = [
        { label: 'Average Hue', value: stats.averageHue.toFixed(1), gradient: gradients[0] },
        { label: 'Average Saturation', value: stats.averageSaturation.toFixed(1), gradient: gradients[1] },
        { label: 'Average Brightness', value: stats.averageValue.toFixed(1), gradient: gradients[2] },
        { label: 'Color Tone', value: stats.tone, gradient: gradients[3] },
        { label: 'Brightness Level', value: stats.brightness, gradient: gradients[4] }
    ];
    
    statsGrid.innerHTML = statItems.map(item => `
        <div class="stat-item" style="border-left-color: ${item.gradient}">
            <div class="stat-label">${item.label}</div>
            <div class="stat-value">${item.value}</div>
        </div>
    `).join('');
}

// Error Handling
function showError(message) {
    colorDetails.innerHTML = `<p class="info-text" style="color: #f5576c;">${message}</p>`;
}

// Initialize
console.log('VisionAI Color Detection initialized');
