"""Steam Idle Bot - A modern Steam game idling tool with trading card support."""

__version__ = "2.0.0"
__author__ = "Steam Idle Bot Team"
__description__ = "Steam Idle Bot with Trading Card Support"

import warnings
from typing import Any

from .config.settings import Settings
from .main import main
from .steam.native import NativeSteamClient

__all__ = ["NativeSteamClient", "Settings", "main"]


def __getattr__(name: str) -> Any:
    # SteamClientWrapper (legacy `steam` library backend) was removed; keep the
    # old import working for one more release by pointing it at the native client.
    if name == "SteamClientWrapper":
        warnings.warn("SteamClientWrapper was removed; use steam_idle_bot.NativeSteamClient", DeprecationWarning, stacklevel=2)
        return NativeSteamClient
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
