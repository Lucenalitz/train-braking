"""Flask API and page for the train braking simulator."""
from dataclasses import asdict

from flask import Flask, jsonify, render_template, request

from physics.braking import simulate, velocity_profile

# name: (min, max), in the units shown in the interface
LIMITS = {
    "speed_kmh": (10, 200),
    "mass_t": (50, 2000),
    "brake_force_kn": (10, 3000),
    "grade_permille": (-60, 60),
    "mu": (0.03, 0.4),
    "response_time_s": (0, 10),
}

app = Flask(__name__)


@app.get("/")
def index():
    return render_template("index.html", limits=LIMITS)


@app.post("/api/simulate")
def api_simulate():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(errors={"body": "envie um objeto JSON"}), 400
    data = {"response_time_s": 2, **data}
    values, errors = {}, {}
    for name, (low, high) in LIMITS.items():
        value = data.get(name)
        if type(value) not in (int, float) or not low <= value <= high:
            errors[name] = f"informe um número entre {low} e {high}"
        else:
            values[name] = value
    if errors:
        return jsonify(errors=errors), 400
    result = simulate(**values)
    profile = velocity_profile(values["speed_kmh"], values["response_time_s"], result)
    return jsonify(**asdict(result), profile=profile)


if __name__ == "__main__":
    app.run()
