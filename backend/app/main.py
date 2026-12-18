from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import stores, menu, orders

# Initialise the FastAPI application
app = FastAPI(
    title="Pedros Order-Ahead API",
    description="Backend API for the Pedros Order-Ahead System",
    version="1.0.0"
)

# Configure CORS
# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://pedros-order-ahead-frontend.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(stores.router)
app.include_router(menu.router)
app.include_router(orders.router)


# Root endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to the Pedros Order-Ahead API!",
        "status": "Running"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Pedros Order-Ahead System"
    }