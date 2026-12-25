# Hand Gesture Particle Studio

A browser-based 3D particle animation controlled by your webcam hand gestures.
Django serves the page; JavaScript uses MediaPipe for hand tracking and Three.js
for the 3D particle scene.

## Requirements
- Python 3.10 or newer
- Google Chrome or Microsoft Edge
- Internet connection (the browser loads MediaPipe, Three.js and the hand model from CDNs)
- A working webcam

## 1. Open the project
Extract the ZIP file. Open the `hand_gesture_particle_studio` folder in VS Code.

## 2. Create a virtual environment

Windows (PowerShell):
```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
```
If PowerShell blocks activation, use Command Prompt:
```bat
.venv\Scripts\activate.bat
```

macOS/Linux:
```bash
python3 -m venv .venv
source .venv/bin/activate
```

## 3. Install Django
```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## 4. Start the Django server
```bash
python manage.py migrate
python manage.py runserver
```

## 5. Open the project
Visit: http://127.0.0.1:8000/

Click **Start camera** and allow camera access in your browser.
Keep your hand visible, with reasonable lighting.

## Gesture controls
- Open palm: expands the particle cloud.
- Close your hand into a fist: pulls particles inward.
- Move your hand left/right: rotates the particle cloud.
- Move your hand up/down: changes the particle cloud's vertical position.
- Pinch thumb and index finger: switches to a tighter spiral.
- Use the shape buttons to select Sphere, Spiral, Wave or Galaxy.

## VS Code extensions
Recommended:
- Python (Microsoft)
- Pylance (Microsoft)

These are helpful, but not required. Django does not need a special VS Code extension.

## Troubleshooting
- **Camera does not start:** use Chrome/Edge, visit the localhost URL, and allow camera permission.
- **No hand detected:** improve lighting, keep your whole hand in view, and move closer to the camera.
- **Blank animation:** check your internet connection; the browser loads libraries and the hand model from CDNs.
- **Django command not found:** activate `.venv` and run commands as `python -m pip ...` and `python manage.py ...`.
- **Port 8000 is busy:** run `python manage.py runserver 8001` and open http://127.0.0.1:8001/.

## Important
The webcam processing runs in your browser. This starter project does not upload or save camera footage.
