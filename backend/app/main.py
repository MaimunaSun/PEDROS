from fastapi import FastAPI
#from app.database import engine, Base
#import app.models
from app.routers import stores, menu, orders

# Create database tables
#Base.metadata.create_all(bind=engine)

# Initialise the FastAPI application
app = FastAPI(
    title="Pedros Order-Ahead API",
    description="Backend API for the Pedros Order-Ahead System",
    version="1.0.0"
)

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