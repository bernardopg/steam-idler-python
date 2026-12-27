# Releasing

This project releases from `main` via a `vX.Y.Z` git tag. The tag push triggers
[`release.yml`](.github/workflows/release.yml), which:

1. checks that the tag, `pyproject.toml` and `__init__.py` agree, that the commit is on
   `main` and that `CHANGELOG.md` has notes for the version;
2. runs the whole [CI workflow](.github/workflows/ci.yml) on the tagged commit, which also
   builds the wheel, the sdist and the zipped frontend;
3. publishes those same files as a GitHub Release (with signed build provenance) and to PyPI.

The workflow never edits the repo — it only validates and ships what the maintainer already
committed, so every step below must be done *before* tagging.

Follows [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH`.

## Steps

1. **Update `CHANGELOG.md`**: rename `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` and
   add a fresh empty `## [Unreleased]` section above it. The release workflow fails the
   build if it can't find a `## [X.Y.Z]` section matching the tag.
2. **Bump the version** in `pyproject.toml` and `uv.lock` (`uv version X.Y.Z` does both) and in
   `src/steam_idle_bot/__init__.py` (`__version__`).
3. Commit: `git commit -am "chore: release vX.Y.Z"`.
4. Push to `main`, wait for [CI](.github/workflows/ci.yml) to go green.
5. Tag and push: `git tag vX.Y.Z && git push origin vX.Y.Z`.
6. Watch the [Release workflow run](../../actions/workflows/release.yml).
7. Confirm the [GitHub Release](../../releases) looks right (notes, attached wheel/sdist,
   frontend zip). `gh attestation verify <file> --repo bernardopg/steam-idler-python` checks
   where a file was built.

To rehearse a release without publishing, run the workflow from a branch:
`gh workflow run release.yml --ref main`.

If the workflow fails before publishing (e.g. a forgotten changelog section), fix the issue on
`main`, delete and re-push the tag (`git tag -d vX.Y.Z && git push origin :vX.Y.Z`, then repeat
from step 5). If only one publish job failed, use *Re-run failed jobs* on the run. A version
already on PyPI cannot be replaced: release a new patch version instead.

## PyPI

The `publish-pypi` job pushes the built wheel/sdist to PyPI via
[Trusted Publishing](https://docs.pypi.org/trusted-publishers/) (OIDC — no stored token).
It runs independently of the GitHub Release job, so a not-yet-configured trusted publisher
never blocks the release itself; the job just fails and can be re-run later (Actions →
the release run → *Re-run failed jobs*) once PyPI is set up. One-time setup on pypi.org:
add a trusted publisher with owner `bernardopg`, repository `steam-idler-python`, workflow
`release.yml`, environment `pypi`.

## Pre-release versions

Tags like `v1.1.0-rc1` are marked as GitHub pre-releases automatically (any version
containing a `-` suffix). `CHANGELOG.md` sections use the same bracketed version.
