from fastapi import FastAPI
from databases import create_db_and_tables
from models import studysession

create_db_and_tables()

app = FastAPI(title ="Life tracker")

@app.get("/health")
def health():
    return {"Status": "ok"}

@app.get("/greeting/{name}")
def greeting(name = "Samuel"):
    return {"message": f"Hello {name}! study hard for your big dreams."}

