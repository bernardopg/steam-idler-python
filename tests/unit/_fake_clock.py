"""Scripted clock for modules that call ``time.time()``."""

from __future__ import annotations

import time
from collections.abc import Callable
from types import ModuleType, SimpleNamespace

import pytest


def patch_clock(monkeypatch: pytest.MonkeyPatch, module: ModuleType, now: Callable[[], float]) -> None:
    """Replace ``time.time`` only as seen by ``module``.

    Patching the global ``time.time`` lets any other caller consume a scripted
    sequence of ticks: ``logging`` calls it for every record up to Python 3.12.
    """
    monkeypatch.setattr(module, "time", SimpleNamespace(**{**vars(time), "time": now}))
