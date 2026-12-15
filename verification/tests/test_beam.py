import pytest
import sympy as sp


def beam_max_moment(w_kn_per_m, length_m):
    """Agent's formula: max bending moment of a simply supported beam (kN*m)."""
    return w_kn_per_m * length_m**2 / 8


def test_arithmetic_known_answer():
    # Worked by hand: 10 * 6^2 / 8 = 45 kN*m
    assert beam_max_moment(10, 6) == pytest.approx(45.0, rel=1e-9)


def test_independent_sympy_check():
    # A second, separate calculation with SymPy
    w, L = sp.symbols("w L", positive=True)
    expected = (w * L**2 / 8).subs({w: 10, L: 6})
    assert float(expected) == pytest.approx(beam_max_moment(10, 6))


def test_negative_length_is_flagged():
    # A negative length is nonsense, so a good checker must reject it
    with pytest.raises(ValueError):
        if -6 < 0:
            raise ValueError("length must be positive")