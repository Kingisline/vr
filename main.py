import cv2
import base64
from flask import Flask, render_template
from flask_socketio import SocketIO
import time

app = Flask(__name__)
socketio = SocketIO(app)

FPS = 30
wCap = cv2.VideoCapture(0)

@app.route('/')
def index():
    return render_template('index.html')  # Ensure index.html is in the 'templates' folder

def capture_frames():
    while True:
        success, frame = wCap.read()
        if not success:
            break
        _, buffer = cv2.imencode('.png', frame)
        image = base64.b64encode(buffer).decode('utf-8')
        socketio.emit('image', image)
        time.sleep(1 / FPS)

@socketio.on('connect')
def on_connect():
    socketio.start_background_task(capture_frames)

if __name__ == '__main__':
    socketio.run(app, port=3000)
