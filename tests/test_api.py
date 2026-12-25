import pytest

from app import app

VALID = dict(speed_kmh=160, mass_t=200, brake_force_kn=194.4, grade_permille=0, mu=0.15)


def post(payload):
    return app.test_client().post("/api/simulate", json=payload)


def test_valid_request_uses_default_response_time():
    body = post(VALID).get_json()
    assert body["total_distance"] == pytest.approx(1186, abs=1)


@pytest.mark.parametrize("field,value", [
    ("speed_kmh", 0), ("speed_kmh", "160"), ("mass_t", 5000), ("mu", None),
])
def test_invalid_field(field, value):
    response = post({**VALID, field: value})
    assert response.status_code == 400
    assert field in response.get_json()["errors"]


def test_body_must_be_object():
    assert post([1]).status_code == 400


def test_page_loads():
    assert app.test_client().get("/").status_code == 200
