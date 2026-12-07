"""Build ``requests`` sessions for steamcommunity.com / store scraping from cookies.

Shared by every idling backend: the native client feeds it the
``steamLoginSecure`` it mints, steam_utility and browser recovery feed it
configured or recovered browser cookies.
"""

from __future__ import annotations

__all__ = ["STEAM_WEB_DOMAINS", "build_web_session_from_cookies"]

import secrets
from typing import Any

import requests

STEAM_WEB_DOMAINS = ("store.steampowered.com", "help.steampowered.com", "steamcommunity.com")


def build_web_session_from_cookies(cookies: dict[str, str] | list[dict[str, Any]], language: str = "english") -> requests.Session:
    """Build a requests session from Steam authentication cookies.

    Accepts either a ``{name: value}`` map (set on every Steam web domain, with
    a shared ``sessionid`` and language/age-gate cookies) or a browser-exported
    list of entries with ``name``/``value``/``domain``/``path``/``secure``
    (kept exactly as exported).
    """
    session = requests.Session()
    if isinstance(cookies, list):
        for item in cookies:
            name = item.get("name")
            value = item.get("value")
            if not name or value is None:
                continue
            session.cookies.set(
                str(name),
                str(value),
                domain=str(item.get("domain", "steamcommunity.com")),
                path=str(item.get("path", "/")),
                secure=bool(item.get("secure", False)),
            )
        return session

    session_id = cookies.get("sessionid") or secrets.token_hex(16)
    for domain in STEAM_WEB_DOMAINS:
        for name, value in cookies.items():
            session.cookies.set(name, value, domain=domain, secure=name == "steamLoginSecure")
        session.cookies.set("Steam_Language", language, domain=domain)
        session.cookies.set("birthtime", "-3333", domain=domain)
        session.cookies.set("sessionid", session_id, domain=domain)
    return session
