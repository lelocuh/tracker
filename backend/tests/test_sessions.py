from fastapi.testclient import TestClient


def test_health(client: TestClient):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_start_session(client: TestClient):
    response = client.post("/sessions/start", json={"subject": "ciberseguridad", "topic": "introduccion a la ciberseguridad", "energy": 3})

    assert response.status_code == 201
    data = response.json()
    assert data["subject"] == "ciberseguridad"
    assert data["topic"] == "introduccion a la ciberseguridad"
    assert data["energy"] == 3
    assert data["id"] is not None
    assert data["ended_at"] is None


def test_cannot_start_two_sessions(client: TestClient):
    client.post("/sessions/start", json={"subject": "ciberseguridad", "energy": 3})

    response = client.post("/sessions/start", json={"subject": "inteligencia artificial", "energy": 4})

    assert response.status_code == 409


def test_start_without_subject_fails(client: TestClient):
    response = client.post("/sessions/start", json={"topic": "introduccion a la ciberseguridad", "energy": 3})

    assert response.status_code == 422

def test_stop_session(client: TestClient):
    start_response = client.post("/sessions/start", json={"subject": "ciberseguridad", "energy": 3})
    session_id = start_response.json()["id"]

    stop_response = client.post("/sessions/stop", json={"notes": "session notes"})

    assert stop_response.status_code == 200
    data = stop_response.json()
    assert data["id"] == session_id
    assert data["ended_at"] is not None
    assert data["notes"] == "session notes"



def test_stop_without_active_session(client: TestClient):
    response = client.post("/sessions/stop", json={})

    assert response.status_code == 404



def test_session_not_found(client: TestClient):
    response = client.get("/sessions/999")

    assert response.status_code == 404

def test_stats_week_has_seven_days(client: TestClient):
    response = client.get("/stats/week")
    
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 7

def test_update_changes_only_sent_fields(client: TestClient):
    start_response = client.post("/sessions/start", json={"subject": "Cálculo", "topic": "Derivadas", "energy": 4})
    session_id = start_response.json()["id"]
    client.post("/sessions/stop", json={"notes": "Buena sesión"})

    response = client.patch(f"/sessions/{session_id}", json={"topic": "Integrales"})

    assert response.status_code == 200
    data = response.json()
    assert data["topic"] == "Integrales"
    assert data["subject"] == "Cálculo"
    assert data["notes"] == "Buena sesión"


def test_start_without_energy_fails(client: TestClient):
    response = client.post("/sessions/start", json={"subject": "Cálculo"})
    assert response.status_code == 422


def test_start_with_energy_out_of_range_fails(client: TestClient):
    response = client.post("/sessions/start", json={"subject": "Cálculo", "energy": 6})
    assert response.status_code == 422


def test_profile_default_and_update(client: TestClient):
    response = client.get("/profile")
    assert response.status_code == 200
    assert response.json()["weekly_goal_hours"] == 20

    response = client.patch("/profile", json={"name": "Lelouch", "weekly_goal_hours": 30})
    assert response.status_code == 200
    assert response.json()["name"] == "Lelouch"
    assert response.json()["weekly_goal_hours"] == 30


def test_upload_rejects_non_image(client: TestClient):
    response = client.post(
        "/profile/photo",
        files={"file": ("nota.txt", b"hola", "text/plain")},
    )
    assert response.status_code == 422

def test_mission_can_be_created_and_completed(client: TestClient):
    response = client.post(
        "/missions",
        json={"title": "Terminar curso de ciberseguridad", "subject": "Ciberseguridad"},
    )
    assert response.status_code == 201
    mission_id = response.json()["id"]
    assert response.json()["completed_at"] is None

    response = client.patch(f"/missions/{mission_id}", json={"completed": True})
    assert response.status_code == 200
    assert response.json()["completed_at"] is not None