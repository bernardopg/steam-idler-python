"""Steam-related functionality for Steam Idle Bot."""

from .games import GameManager
from .native import NativeSteamClient
from .protocol import IdleBackend
from .trading_cards import TradingCardDetector

__all__ = ["GameManager", "IdleBackend", "NativeSteamClient", "TradingCardDetector"]
