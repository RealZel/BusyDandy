# BusyDandy

**English** · [Русский](README.ru.md)

Six original 8-bit shorts for BUSY Bar. Turn the wheel to pick a scene and press **Start** to play its animation. Press **OK** to loop through the whole reel.

![Sky Courier on the BUSY Bar front display](screenshots/cover.png)

| Scene | Emulator frame |
| --- | :---: |
| **Sky Courier** · A delivery bot bounds across rooftops at dusk. | ![Sky Courier](screenshots/sky.png) |
| **Steel Convoy** · Two tanks meet on a desert road. | ![Steel Convoy](screenshots/steel.png) |
| **Comet Patrol** · A spacecraft slips through a meteor swarm and boosts away. | ![Comet Patrol](screenshots/space.png) |
| **Neon Drift** · An amber car speeds through a neon city. | ![Neon Drift](screenshots/neon.png) |
| **Reef Run** · A submarine follows a signal to the seafloor. | ![Reef Run](screenshots/reef.png) |
| **Signal Maze** · A spark races along a circuit and wakes up three terminals. | ![Signal Maze](screenshots/signal.png) |

The rear display shows the current scene and playback progress. **Start** replays the selected scene, **OK** starts or stops the reel, and **Back** exits. Turning the wheel selects another scene and stops playback. BusyDandy runs offline.

![Arcade scene and playback progress on the rear display](screenshots/dashboard.png)

## Build and run

Use Node.js 22.12 or later and start the [official BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator).

```sh
npm ci
npm test
npm run build
npm run app:install -- --addr 127.0.0.1:8640
npm run app:run -- --addr 127.0.0.1:8640
```

You can upload `dist/io.github.realzel.busydandy.tgz` from the Apps tab in your BUSY Bar's web interface.
