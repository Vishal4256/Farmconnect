import os
import sys
import time
import subprocess
import urllib.request
import json

PYTHON_EXE = r"C:\Users\visha\AppData\Local\Python\bin\python.exe"
CHROME_EXE = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
BACKEND_DIR = r"C:\Users\visha\OneDrive\Desktop\farmer\FarmConnect\backend"
FRONTEND_DIR = r"C:\Users\visha\OneDrive\Desktop\farmer\FarmConnect\frontend"
ARTIFACT_DIR = r"C:\Users\visha\.gemini\antigravity\brain\c41b932c-5d8f-4701-91ce-95ea17a7d33f"

def wait_for_url(url, timeout=20):
    start = time.time()
    while time.time() - start < timeout:
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=2) as response:
                if response.status == 200:
                    return True
        except Exception:
            time.sleep(0.5)
    return False

def run_audit():
    print("Starting Django backend server on 127.0.0.1:8000...")
    back_proc = subprocess.Popen(
        [PYTHON_EXE, "manage.py", "runserver", "127.0.0.1:8000"],
        cwd=BACKEND_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )

    print("Starting Vite preview server on 127.0.0.1:4173...")
    front_proc = subprocess.Popen(
        ["cmd.exe", "/c", "npm run preview -- --port 4173 --host 127.0.0.1"],
        cwd=FRONTEND_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )

    try:
        print("Waiting for backend API...")
        if not wait_for_url("http://127.0.0.1:8000/api/homepage/stats/", 15):
            print("ERROR: Backend did not start in time.")
            return False

        print("Waiting for frontend server...")
        if not wait_for_url("http://127.0.0.1:4173/", 15):
            print("ERROR: Frontend did not start in time.")
            return False

        print("Both servers listening! Verifying API response from homepage...")
        with urllib.request.urlopen("http://127.0.0.1:8000/api/homepage/stats/") as resp:
            data = json.loads(resp.read().decode('utf-8'))
            print("Backend Stats Data:", data)

        # Allow extra 2 seconds for client-side React hydration
        time.sleep(2)

        desktop_shot = os.path.join(ARTIFACT_DIR, "homepage_desktop.png")
        mobile_shot = os.path.join(ARTIFACT_DIR, "homepage_mobile.png")

        print(f"Capturing Desktop Screenshot: {desktop_shot}")
        cmd_desktop = [
            CHROME_EXE,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            f"--screenshot={desktop_shot}",
            "--window-size=1440,900",
            "--virtual-time-budget=6000",
            "http://127.0.0.1:4173/"
        ]
        res1 = subprocess.run(cmd_desktop, capture_output=True, timeout=20)
        print("Desktop exit code:", res1.returncode)

        print(f"Capturing Mobile Screenshot: {mobile_shot}")
        cmd_mobile = [
            CHROME_EXE,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            f"--screenshot={mobile_shot}",
            "--window-size=390,844",
            "--virtual-time-budget=6000",
            "http://127.0.0.1:4173/"
        ]
        res2 = subprocess.run(cmd_mobile, capture_output=True, timeout=20)
        print("Mobile exit code:", res2.returncode)

        # Verify sizes
        if os.path.exists(desktop_shot):
            size_desk = os.path.getsize(desktop_shot)
            print(f"✓ Desktop Screenshot generated successfully: {size_desk} bytes")
        else:
            print("❌ Desktop Screenshot not found")

        if os.path.exists(mobile_shot):
            size_mob = os.path.getsize(mobile_shot)
            print(f"✓ Mobile Screenshot generated successfully: {size_mob} bytes")
        else:
            print("❌ Mobile Screenshot not found")

        return True

    finally:
        print("Cleaning up background server processes...")
        try:
            subprocess.run(["taskkill", "/F", "/T", "/PID", str(back_proc.pid)], capture_output=True)
            subprocess.run(["taskkill", "/F", "/T", "/PID", str(front_proc.pid)], capture_output=True)
        except Exception as e:
            print("Cleanup exception:", e)

if __name__ == '__main__':
    run_audit()
