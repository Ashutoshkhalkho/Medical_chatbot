import os
import uvicorn
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv

from .services.vectorStore import initialize_vector_store
from .api.chat_routes import router as chat_router

# Load environment configurations
load_dotenv()

app = FastAPI(title="Dr. Ashu Wellness Assistant Backend")

# Enable CORS for cross-origin frontend queries
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Seed and initialize clinical index database
initialize_vector_store()

# Mount API endpoints
app.include_router(chat_router, prefix="/api/chat")

# Setup static files for production vs dev reverse-proxy
dist_path = os.path.join(os.getcwd(), "dist")

if os.environ.get("NODE_ENV") == "production" and os.path.exists(dist_path):
    print("[Server] Production mode: Serving static files directly from dist/...")
    
    # Mount assets folder
    assets_dir = os.path.join(dist_path, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")
        
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Fallback to index.html for SPA React routing
        target_file = os.path.join(dist_path, full_path)
        if os.path.exists(target_file) and os.path.isfile(target_file):
            return FileResponse(target_file)
        return FileResponse(os.path.join(dist_path, "index.html"))
else:
    # Development mode reverse-proxy to allow Vite to serve assets transparently on port 3000
    print("[Server] Development mode: Reverse-proxy to Vite on port 5173 enabled.")
    
    import httpx
    
    @app.api_route("/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD", "PATCH"])
    async def proxy_to_vite(request: Request, path: str):
        vite_url = f"http://localhost:5173/{path}"
        if request.url.query:
            vite_url += f"?{request.url.query}"
            
        async with httpx.AsyncClient() as client:
            method = request.method
            headers = dict(request.headers)
            headers.pop("host", None) # Clear host header
            content = await request.body()
            
            try:
                res = await client.request(
                    method,
                    vite_url,
                    headers=headers,
                    content=content,
                    timeout=10.0
                )
                return Response(
                    content=res.content,
                    status_code=res.status_code,
                    headers=dict(res.headers)
                )
            except Exception as e:
                return HTMLResponse(
                    content=(
                        "<h3>Vite development server not detected on port 5173.</h3>"
                        "<p>Please ensure you start your React frontend via <b>npm run dev</b>!</p>"
                        f"<small>Proxy error detail: {str(e)}</small>"
                    ),
                    status_code=502
                )

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 3000))
    # Run the server on port 3000
    uvicorn.run("backend.src.server:app", host="0.0.0.0", port=port, reload=True)
