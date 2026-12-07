"""Serve the built UI and API in a temporary directory without Steam credentials."""

import os
import sys
from tempfile import TemporaryDirectory

import uvicorn

from steam_idle_bot.config.settings import Settings
from steam_idle_bot.webapi.server import create_app

if __name__ == "__main__":
    for key in list(os.environ):
        if key.lower() in Settings.model_fields:
            del os.environ[key]

    with TemporaryDirectory(prefix="steam-idle-e2e-") as directory:
        os.chdir(directory)
        uvicorn.run(create_app(), host="127.0.0.1", port=int(sys.argv[1]))
