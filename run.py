import os
import sys
import subprocess

def check_and_install_dependencies():
    print("[Launcher] Verifying library dependencies...")
    required_packages = ["streamlit", "google-genai", "httpx", "langchain", "langchain-google-genai", "python-dotenv", "pydantic"]
    missing_packages = []

    for pkg in required_packages:
        # Check standard module names
        module_name = pkg.replace("-", "_")
        try:
            __import__(module_name)
        except ImportError:
            missing_packages.append(pkg)

    if missing_packages:
        print(f"[Launcher] Discovered missing dependencies: {missing_packages}")
        print("[Launcher] Auto-installing from backend/requirements.txt...")
        requirements_path = os.path.join(os.getcwd(), "backend", "requirements.txt")
        
        if os.path.exists(requirements_path):
            try:
                subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", requirements_path])
                print("[Launcher] Successfully installed all packages!")
            except Exception as e:
                print(f"[Launcher] Critical error installing dependencies: {e}")
                sys.exit(1)
        else:
            print("[Launcher] ERROR: backend/requirements.txt not found. Cannot auto-install.")
            sys.exit(1)
    else:
        print("[Launcher] All dependencies successfully verified.")

def main():
    print("\n" + "="*50)
    print("      DR. ASHU WELLNESS ASSISTANT LAUNCHER      ")
    print("="*50 + "\n")
    
    # 1. Verify and auto-resolve pip requirements
    check_and_install_dependencies()
    
    # 2. Setup Streamlit startup arguments
    app_path = os.path.join(os.getcwd(), "frontend", "app.py")
    if not os.path.exists(app_path):
        print(f"[Launcher] ERROR: app.py not found at {app_path}")
        sys.exit(1)

    print("\n[Launcher] Launching Streamlit web interface...")
    
    # 3. Boot Streamlit natively
    try:
        # Executes 'streamlit run frontend/app.py' in the current subprocess shell
        subprocess.run(["streamlit", "run", os.path.join("frontend", "app.py")])
    except FileNotFoundError:
        # Fallback if streamlit is installed but not on system PATH
        print("[Launcher] Streamlit command not found on system PATH. Booting via python module...")
        subprocess.run([sys.executable, "-m", "streamlit", "run", os.path.join("frontend", "app.py")])
    except KeyboardInterrupt:
        print("\n[Launcher] Dr. Ashu Wellness Assistant terminated successfully.")

if __name__ == "__main__":
    main()
