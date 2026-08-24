"""
NexusAI - Production Entrypoint for Render / Cloud Deployment
Launches:
1. Python FastAPI ML Service on localhost:8001 (Background)
2. Node.js Express Backend on os.environ['PORT'] (Serves API + React frontend build)
"""

import sys
import os
import subprocess
import time

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

def main():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    ml_dir = os.path.join(root_dir, "ml_service")
    backend_dir = os.path.join(root_dir, "backend")

    port = os.environ.get("PORT", "5000")
    print(f"[*] Starting NexusAI Production Server on Port {port}...")

    # 1. Start Python FastAPI ML Service
    print("[1/2] Launching Python ML Engine on 127.0.0.1:8001...")
    ml_cmd = [sys.executable, "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8001"]
    ml_proc = subprocess.Popen(ml_cmd, cwd=ml_dir)
    time.sleep(2)

    # 2. Start Express Backend
    print(f"[2/2] Launching Node.js Server on 0.0.0.0:{port}...")
    node_cmd = ["node", "src/server.js"]
    node_proc = subprocess.Popen(node_cmd, cwd=backend_dir, env={**os.environ, "PORT": str(port)})

    try:
        node_proc.wait()
    except KeyboardInterrupt:
        print("Shutting down...")
        ml_proc.terminate()
        node_proc.terminate()

if __name__ == "__main__":
    main()
