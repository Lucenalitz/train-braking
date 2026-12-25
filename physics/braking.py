"""Educational train braking model (pure Python, SI units unless stated)."""
import math
from dataclasses import dataclass

G = 9.81    # gravity, m/s²
RHO = 1.08  # rotating mass factor


@dataclass(frozen=True)
class BrakingResult:
    stops: bool
    adhesion_limited: bool
    net_deceleration: float          # m/s²
    reaction_distance: float         # m
    braking_distance: float | None   # m, None if the train never stops
    total_distance: float | None     # m
    stop_time: float | None          # s


def simulate(speed_kmh, mass_t, brake_force_kn, grade_permille, mu, response_time_s=2.0):
    """Compute stopping figures. grade_permille: positive uphill, negative downhill."""
    values = (speed_kmh, mass_t, brake_force_kn, grade_permille, mu, response_time_s)
    if not all(math.isfinite(v) for v in values):
        raise ValueError("all inputs must be finite numbers")
    if speed_kmh < 0 or response_time_s < 0 or brake_force_kn < 0:
        raise ValueError("speed, response time and brake force cannot be negative")
    if mass_t <= 0 or mu <= 0:
        raise ValueError("mass and adhesion must be positive")

    v0 = speed_kmh / 3.6
    brake = brake_force_kn / (mass_t * RHO)  # kN / t equals m/s²
    limit = mu * G / RHO
    downhill_permille = -grade_permille
    net = min(brake, limit) - G * downhill_permille / 1000
    reaction = v0 * response_time_s
    limited = brake > limit

    if v0 == 0:  # already standing
        return BrakingResult(True, limited, net, 0.0, 0.0, 0.0, 0.0)
    if net <= 1e-9:
        return BrakingResult(False, limited, net, reaction, None, None, None)
    braking = v0**2 / (2 * net)
    return BrakingResult(True, limited, net, reaction, braking,
                         reaction + braking, response_time_s + v0 / net)


def velocity_profile(speed_kmh, response_time_s, result, points=60, horizon_m=2000.0):
    """List of (distance m, speed km/h). If the train never stops, covers horizon_m."""
    v0 = speed_kmh / 3.6
    start = result.reaction_distance
    length = result.braking_distance if result.stops else horizon_m
    profile = [(0.0, speed_kmh)]
    for n in range(points + 1):
        x = length * n / points
        v = math.sqrt(max(v0**2 - 2 * result.net_deceleration * x, 0.0))
        profile.append((start + x, v * 3.6))
    return profile
