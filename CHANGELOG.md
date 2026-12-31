# CHANGELOG

## v1.0.0 - 2026-12-31

+ [Added] The @charaorigin/openvn package provides two equivalent CLI commands, openvn and openvn-cli.
+ [Added] openvn init creates a standalone project based on Letters from the Lighthouse and generates a unique product ID and save key.
+ [Added] openvn install installs project dependencies. openvn dev starts a local preview that refreshes when scripts are saved.
+ [Added] openvn doctor checks the build environment, openvn typecheck checks TypeScript types, and openvn inspect analyzes scenes and asset references and reports issues by file and line number.
+ [Added] Plain-text scripts support dialogue, narration, chapter titles, variable interpolation, conditional execution, text box visibility, and timed pauses.
+ [Added] Choices can be hidden or disabled based on conditions. Text prompts support default values, validation rules, and custom error messages.
+ [Added] Local, game, and persistent global variables track player decisions and preserve unlocks across playthroughs.
+ [Added] Story branching supports jumps to labels, scene changes, and subscene calls with arguments and return values.
+ [Added] Stage commands switch backgrounds, position multiple character sprites, and swap sprite variants. The Pixi stage includes rain, heavy snow, and falling cherry blossom effects.
+ [Added] Media playback supports looping background music, sound effects, and video clips.
+ [Added] The built-in React interface and Pixi stage support typewriter text, auto-play, fast-forward, and adjustable font size and volume.
+ [Added] Local save slots include thumbnails. Players can quick-save and quick-load, or select Continue on the title screen to restore the latest regular save.
+ [Added] Players can rewind to earlier dialogue from the backlog and revisit unlocked nodes in games with a flowchart.
+ [Added] Scripts can unlock artwork and music with unlockCg and unlockBgm for players to view and play in the gallery.
+ [Added] The engine supports separate scene directories for each language. setLanguage preserves the current story position when switching between structurally matching scenes.
+ [Added] The standalone parser reads scripts and game configuration and extracts commands, arguments, line numbers, and references to assets and subscenes.
+ [Added] The createEngine API supports independent story sessions, state snapshot subscriptions, and custom storage, stage, and media drivers.
+ [Added] React screen slots let developers replace the title screen, text box, choices, and save and load screens. Standalone DOM components and a DOM stage are also available.
+ [Added] The player verifies asset packs, caches them in IndexedDB, and supports cancellation and retries that reuse verified packs.
+ [Added] openvn build compiles the project's player, including custom changes, into dist/. openvn preview serves the finished site locally.
+ [Added] openvn export uses the standard player and can export multiple targets in one run, including editable projects, static sites, single-HTML players, Windows x64 Electron apps, and debug or signed release APKs for Android.
+ [Added] The web target with --static-js lets players open index.html offline in supported browsers when the adjacent content/ directory is present. The single-html player requires a network connection on first launch to fetch the HTTPS manifest and download asset packs.
