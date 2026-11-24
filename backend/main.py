from fastapi import FastAPI

app = FastAPI(title ="Life tracker")

@app.get("/health")
def health():
    return {"Status": "ok"}

@app.get("/greeting/{name}")
def greeting(name = "Samuel"):
    return {"message": f"Hello {name}! study hard for your big dreams."}
