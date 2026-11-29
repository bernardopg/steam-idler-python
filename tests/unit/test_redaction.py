"""Tests for the shared log-redaction helper."""

from __future__ import annotations

import pytest

from steam_idle_bot.utils.redaction import mask_username


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        (None, "***"),
        ("", "***"),
        ("abc", "***"),
        ("ab", "***"),
        ("steambot", "ste***t"),
        ("bernardo", "ber***o"),
    ],
)
def test_mask_username(value, expected):
    assert mask_username(value) == expected
