# L'appât du gain

A 3D first-person fishing game that runs in the browser, with online multiplayer. The game itself is in Quebec French.

Eight maps, 42 fish species, 14 boats, 7 vehicles, a fish market, quests, tournaments, and a casino that uses in-game money only. Keyboard and mouse, gamepad, or touch.

## Run it

```bash
docker compose up -d
```

Then open `http://SERVER-IP:8420`. The image is built for `linux/amd64` and `linux/arm64`.

If the package is private, log in first with a token that has the `read:packages` scope:

```bash
docker login ghcr.io -u YOUR_GITHUB_USERNAME
```

## Play with friends

Everyone opens the same address, presses **U**, and enters the same room code. No account is needed. **B** boards a friend's boat, **L** asks for or hands over the helm.

Behind a reverse proxy, forward WebSockets on `/ws` and use HTTPS, which browsers require for gamepads.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8420` | Listening port |
| `MAX_JOUEURS` | `12` | Players per room |
| `MAX_CONNEXIONS` | `100` | Total connections |
| `MAX_PAR_IP` | `100` | Connections per IP address |

The server stores nothing. Each player's progress is saved in their own browser.

## Development

```bash
npm install
npm run build
npm start
```

Sources are in `src/`. `build.js` concatenates them into `public/index.html`.

## Credits

- [three.js](https://threejs.org), MIT, including the water normal map
- Character models by [Quaternius](https://quaternius.com), CC0
