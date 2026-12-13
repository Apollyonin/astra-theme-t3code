# Ad Astra // LONE TRAIL for T3 Code — Release & Engineering Policy

## 1. Beta Channel (`beta` branch — default for all upcoming updates)

- Use the four-segment display version `X.Y.Z.N` (`0.1.0.1`, `0.1.0.2`, and so on), mapped to npm SemVer `X.Y.Z-beta.N` in `package.json`.
- Run `python scripts/release_sync.py --channel beta --build --push`. Add `--create-repo` when creating the repository for the first time.
- Push to the `beta` branch only.
- Publish the GitHub Pre-release `vX.Y.Z.N-beta` with `prerelease: true` and `make_latest: "false"`.
- Include `ad-astra-orbital.json`, `ad-astra-survey.json`, `ad-astra-crt.json`, `ad-astra-t3-bundle-vX.Y.Z.N.zip`, and `ad-astra-t3-manifest.json`.

## 2. Official Stable Channel (`main` branch — explicit user confirmation only)

Run `python scripts/release_sync.py --channel stable --bump minor --build --push`, or use `--bump patch` when appropriate. The command pushes to `main`, creates the official Latest GitHub Release `vX.Y.Z`, and fast-forwards `beta` to `main`.

## 3. Ad Astra & T3 Code Guardrails

- Use 100% of the official T3 Code `EnvironmentThemeFile` API through `~/.t3/userdata/themes/` and `t3 theme set`. Never patch `app.asar`.
- Target only official `THEME_CSS_HOOKS` stable selectors. Do not use `@import`, `image-set()`, `src()`, external `url()`, or raw CSS backslashes.
- Maintain strict visual redlines: zero emojis, zero `#000000`, zero `Inter`, and zero glassmorphism blur popovers.
- Keep `survey` (`rhine` and `stasis`) free of teal.
- Keep `crt` (`monochrome` and `cathode`) strictly achromatic grayscale.
- Use GPU-only `transform` and `opacity` keyframes with `prefers-reduced-motion: reduce` support.
