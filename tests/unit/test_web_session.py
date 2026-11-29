"""Tests for the shared cookie -> requests.Session builder."""

from __future__ import annotations

import warnings

import requests

from steam_idle_bot.steam.web_session import STEAM_WEB_DOMAINS, build_web_session_from_cookies


def _cookie(session: requests.Session, name: str, domain: str):
    return next((c for c in session.cookies if c.name == name and c.domain == domain), None)


def test_cookie_map_is_set_on_every_steam_domain():
    session = build_web_session_from_cookies({"steamLoginSecure": "76561198000000000%7C%7Ctok", "sessionid": "abc"}, language="portuguese")
    for domain in STEAM_WEB_DOMAINS:
        login = _cookie(session, "steamLoginSecure", domain)
        assert login is not None and login.value == "76561198000000000%7C%7Ctok" and login.secure
        assert _cookie(session, "sessionid", domain).value == "abc"
        assert _cookie(session, "Steam_Language", domain).value == "portuguese"
        assert _cookie(session, "birthtime", domain).value == "-3333"


def test_missing_sessionid_gets_one_shared_random_value():
    session = build_web_session_from_cookies({"steamLoginSecure": "tok"})
    values = {_cookie(session, "sessionid", domain).value for domain in STEAM_WEB_DOMAINS}
    assert len(values) == 1 and len(values.pop()) == 32


def test_browser_export_list_keeps_domain_path_and_secure():
    session = build_web_session_from_cookies(
        [
            {"name": "steamLoginSecure", "value": "tok", "domain": ".steamcommunity.com", "path": "/", "secure": True},
            {"name": "sessionid", "value": 123},
            {"name": "", "value": "skipped"},
            {"name": "novalue", "value": None},
        ]
    )
    login = _cookie(session, "steamLoginSecure", ".steamcommunity.com")
    assert login is not None and login.secure
    assert _cookie(session, "sessionid", "steamcommunity.com").value == "123"
    assert {c.name for c in session.cookies} == {"steamLoginSecure", "sessionid"}


def test_legacy_wrapper_name_points_to_native_client():
    import steam_idle_bot
    from steam_idle_bot.steam.native import NativeSteamClient

    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always")
        assert steam_idle_bot.SteamClientWrapper is NativeSteamClient
    assert any(issubclass(w.category, DeprecationWarning) for w in caught)
