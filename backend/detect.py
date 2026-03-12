from ultralytics import YOLO
import cv2
import requests
import time
import threading
import os
from dotenv import load_dotenv

load_dotenv()

model = YOLO("yolov8n.pt")
cap = cv2.VideoCapture(0)

# ── Config ──────────────────────────────────────────────
API_URL   = os.getenv("API_URL", "http://localhost:5000/api/buses/update")
BUS_NO    = os.getenv("BUS_NO", "70V")          # Default bus number
LATITUDE  = float(os.getenv("LATITUDE", 13.0674))        # Default CMBT coords
LONGITUDE = float(os.getenv("LONGITUDE", 80.2052))
POST_INTERVAL = int(os.getenv("POST_INTERVAL", 3))          # Send data to server every 3 seconds
# ────────────────────────────────────────────────────────

last_post_time = 0
current_count  = 0

def post_to_server(count):
    """Send headcount to backend in a background thread (non-blocking)."""
    try:
        status = "active"
        payload = {
            "busNo":     BUS_NO,
            "latitude":  LATITUDE,
            "longitude": LONGITUDE,
            "headCount": count,
            "status":    status,
        }
        requests.post(API_URL, json=payload, timeout=3)
        print(f"[POST] busNo={BUS_NO}  headCount={count}  status={status}")
    except Exception as e:
        print(f"[POST ERROR] {e}")

while True:
    ret, frame = cap.read()
    if not ret:
        break

    # Detect persons only (class 0)
    results = model(frame, classes=[0], verbose=False)
    current_count = len(results[0].boxes)

    # Draw bounding boxes
    annotated_frame = results[0].plot()

    # ── Passenger Count Overlay (Top Right) ───────────────
    label     = f"Passengers: {current_count}"
    font      = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = 0.9
    thickness = 2
    padding   = 12

    (text_w, text_h), _ = cv2.getTextSize(label, font, font_scale, thickness)
    frame_width = annotated_frame.shape[1]
    x1 = frame_width - text_w - padding * 2 - 10
    y1 = 10
    x2 = frame_width - 10
    y2 = y1 + text_h + padding * 2

    cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), (30, 30, 30), -1)
    cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), (99, 102, 241), 2)
    cv2.putText(annotated_frame, label, (x1 + padding, y2 - padding),
                font, font_scale, (255, 255, 255), thickness, cv2.LINE_AA)
    # ──────────────────────────────────────────────────────

    # POST to backend every POST_INTERVAL seconds (non-blocking)
    now = time.time()
    if now - last_post_time >= POST_INTERVAL:
        last_post_time = now
        threading.Thread(target=post_to_server, args=(current_count,), daemon=True).start()

    cv2.imshow("Busify - Bus Crowd Detection", annotated_frame)

    if cv2.waitKey(1) & 0xFF == 27:   # Esc to quit
        break

cap.release()
cv2.destroyAllWindows()