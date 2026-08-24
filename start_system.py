"""
NexusAI - Full Stack System Launcher
Launches and orchestrates:
1. Python FastAPI ML Service (Port 8001)
2. Node.js Express Backend API (Port 5000)
3. Vite React Frontend (Port 3000)
"""

import sys
import os
import subprocess
import time

# Ensure UTF-8 output encoding on Windows
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

def main():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    ml_dir = os.path.join(root_dir, "ml_service")
    backend_dir = os.path.join(root_dir, "backend")
    frontend_dir = os.path.join(root_dir, "frontend")

    print("=" * 65)
    print("  [*] NexusAI Customer Analytics & Recommendation Engine")
    print("=" * 65)
    print(f" Root Directory: {root_dir}\n")

    processes = []

    try:
        # 1. Start Python ML Service (Port 8001)
        print(" [1/3] Starting Python FastAPI ML Service (Port 8001)...")
        ml_cmd = [sys.executable, "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8001"]
        ml_proc = subprocess.Popen(ml_cmd, cwd=ml_dir)
        processes.append(("Python ML Service", ml_proc))
        time.sleep(2)

        # 2. Start Node.js Express Backend (Port 5000)
        print(" [2/3] Starting Node.js Express API (Port 5000)...")
        node_cmd = ["node", "src/server.js"]
        backend_proc = subprocess.Popen(node_cmd, cwd=backend_dir)
        processes.append(("Express Backend", backend_proc))
        time.sleep(2)

        # 3. Start Vite React Frontend (Port 3000)
        print(" [3/3] Starting React Vite Frontend (Port 3000)...")
        npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
        frontend_cmd = [npm_cmd, "run", "dev", "--", "--port", "3000", "--host"]
        frontend_proc = subprocess.Popen(frontend_cmd, cwd=frontend_dir)
        processes.append(("React Frontend", frontend_proc))

        print("\n" + "=" * 65)
        print("  [+] All services launched successfully!")
        print("  [>] Frontend Storefront: http://localhost:3000")
        print("  [>] Admin Intelligence:  http://localhost:3000/admin/dashboard")
        print("  [>] Backend REST API:    http://localhost:5000/api")
        print("  [>] Python ML Service:   http://127.0.0.1:8001/docs")
        print("=" * 65)
        print("  Press Ctrl+C to stop all servers.\n")

        while True:
            time.sleep(1)

    except KeyboardInterrupt:
        print("\n Shutting down all services...")
        for name, p in processes:
            print(f" Stopping {name}...")
            p.terminate()
        sys.exit(0)

if __name__ == "__main__":
    main()
