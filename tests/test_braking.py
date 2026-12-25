import pytest

from physics.braking import G, RHO, simulate, velocity_profile

# 200 t train whose brake force is equivalent to 0.9 m/s²
REFERENCE = dict(speed_kmh=160, mass_t=200, brake_force_kn=0.9 * 200 * RHO,
                 grade_permille=0, mu=0.15, response_time_s=2)


def run(**changes):
    return simulate(**{**REFERENCE, **changes})


def test_reference_case():
    r = run()
    assert r.net_deceleration == pytest.approx(0.9)
    assert r.total_distance == pytest.approx(1186, abs=1)
    assert r.stop_time == pytest.approx(51.38, abs=0.01)


def test_downhill():
    r = run(grade_permille=-10)
    assert r.net_deceleration == pytest.approx(0.802, abs=0.001)
    assert r.total_distance == pytest.approx(1321, abs=1)


def test_uphill_helps():
    assert run(grade_permille=10).total_distance < run().total_distance


def test_more_mass_same_force_needs_more_distance():
    assert run(mass_t=400).total_distance > run().total_distance


def test_adhesion_limit():
    r = run(mu=0.08)
    assert r.adhesion_limited
    assert r.net_deceleration == pytest.approx(0.08 * G / RHO)


def test_zero_speed():
    r = run(speed_kmh=0)
    assert (r.total_distance, r.stop_time) == (0, 0)


@pytest.mark.parametrize("changes", [
    dict(brake_force_kn=G / 100 * 200 * RHO, grade_permille=-10),  # exactly cancels
    dict(mu=0.03, grade_permille=-60),                             # adhesion too low
])
def test_never_stops(changes):
    r = run(**changes)
    assert not r.stops and r.total_distance is None and r.stop_time is None


@pytest.mark.parametrize("changes", [
    dict(speed_kmh=-1), dict(mass_t=0), dict(mu=0), dict(response_time_s=-1),
    dict(brake_force_kn=float("nan")),
])
def test_invalid_input(changes):
    with pytest.raises(ValueError):
        run(**changes)


def test_profile_ends_at_stop():
    r = run()
    distance, speed = velocity_profile(160, 2, r)[-1]
    assert distance == pytest.approx(r.total_distance)
    assert speed == pytest.approx(0, abs=1e-4)
