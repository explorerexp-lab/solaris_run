# SOLARIS RUN ’89 — Overdrive

Solaris Run is a 3D arcade rail shooter. Fly through hazards, fight sector bosses, and choose upgrades as the run progresses.

## Solo

Open `index.html` in a WebGL-capable browser. Keep the `vendor` folder alongside the game. The bundled Three.js dependency lets you play offline.

| Action | Keyboard |
| --- | --- |
| Steer | WASD or arrow keys |
| Fire | Space |
| Missiles | Q or F |
| Roll | Shift |
| Nova | E |
| Pause or open the guide | Escape or P |

On a touch screen, drag to steer and use the on-screen action buttons. The in-game guide explains the combat mechanics.

## Local co-op prototype

Two phones can share one ship. The **pilot** steers and rolls. The **gunner** fires the laser, launches missiles, and triggers Nova. The computer runs the game and displays the shared view.

1. On the computer, open a terminal in this folder and run `node lan.mjs` with Node.js 20 or newer.
2. Open the printed **Host screen** URL in the computer's browser and start a run.
3. Connect both phones to the same local network as the computer. Open the printed **pilot** link on one phone and the **gunner** link on the other. Share those links only with the players. Restarting the server generates fresh links.
4. If port 8080 is occupied, start with `PORT=8081 node lan.mjs`. If a phone cannot reach the host, check that the computer's firewall allows the port and that the Wi-Fi network permits devices to communicate.

The host keeps keyboard controls and runs the simulation. The phones send input only, and the host clears held inputs after a controller stops reporting. Use a trusted local network.

## Multiplayer development

Test this two-role mode first. Watch whether both players stay engaged, especially between enemy waves, and whether both phones can join and reconnect without interrupting the run. If the roles play well, add pairing from the host screen, controller connection indicators, and a rematch flow.

Two independent ships would need separate movement, health, hit detection, and scoring. A shared-screen version could keep those systems on the host and reuse the phone input transport. Separate screens would also need synchronized game state and interpolation. Validate shared-screen co-op before committing to that larger scope.
