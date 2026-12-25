# L'appât du gain

A 3D first-person fishing game that runs in the browser, with online multiplayer. The game itself is in Quebec French.

21 maps and 335 species, ice fishing, hunting, licences, a black market, clothing, skins, boats and vehicles, NPC quests, secrets, a weekly contest, and a casino that uses in-game money only. Keyboard and mouse, gamepad, or touch.

## Text and voice chat

Text chat is relayed by the server and kept in memory only (last 50 messages per room). Voice is peer to peer (WebRTC), so people in the voice channel can see each other's IP address. When a direct connection fails, the server relays the audio over the existing WebSocket (about 16 KB/s per speaker and listener) and never records it. The microphone needs HTTPS.

| Variable | Default | Purpose |
|---|---|---|
| `STUN_URL` | `stun:stun.l.google.com:19302` | STUN server. Set it empty to disable |
| `TURN_URL`, `TURN_SECRET` | none | Optional TURN relay (coturn with `use-auth-secret`), for players whose network blocks direct connections |
| `MAX_VOCAL` | `8` | People in one voice channel |

## Install

```bash
mkdir -p data && sudo chown 1000:1000 data
docker compose up -d
docker logs appat-du-gain
```

If you set no admin credentials, the first start creates an `admin` account and prints a temporary password once in the logs. You must change it at first sign-in. To choose your own, put this in a `.env` file next to `docker-compose.yml` before the first start, then delete the password from it:

```bash
ADMIN_UTILISATEUR=YourName
ADMIN_MOT_DE_PASSE=a-long-password
```

If the package is private, log in first with a token that has the `read:packages` scope: `docker login ghcr.io -u YOUR_GITHUB_USERNAME`.

## Play with friends

Everyone signs in, opens the friends panel (**U**) and enters the same room code. **B** boards a friend's boat, **L** asks for or hands over the helm.

## Accounts and roles

Everything except the sign-in page requires an account.

| Role | Can do |
| --- | --- |
| `joueur` | Play, manage their own account |
| `moderateur` | Also kick and suspend players |
| `admin` | Also change roles, reset passwords, delete accounts, control sign-ups, set contest prizes, read the log, use the in-game admin tools |

Admins manage players in the game, under **Compte**.

Each account can generate one-time recovery codes under **Compte > Codes de récupération**. They allow resetting a forgotten password from the sign-in page (**Mot de passe oublié ?**); codes are stored hashed and consumed once.

### Admin page

`/admin` (admins only) shows any player's money and items, and lets an admin give or take money, gear, lures, permits, boats, vehicles, clothing and skins. It works whether the player is offline or playing: a running game gets the change at once and keeps its unsaved progress. Every change is written to the log. Starter items cannot be taken. Giving something to your own account excludes it from the rankings, like the in-game admin tools.

The last active admin cannot be removed. The admin page also exports the full audit log as NDJSON (`/api/admin/journal/export`), and abnormal save gains or records raise alerts in the log and to connected admins.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `ADMIN_UTILISATEUR`, `ADMIN_MOT_DE_PASSE` | none | First admin, used only when no active admin exists |
| `INSCRIPTIONS` | `ouvertes` | Sign-ups at first start: `ouvertes`, `code` or `fermees`. Later changes are made in the game |
| `CODE_INSCRIPTION` | none | Code required when `INSCRIPTIONS=code` |
| `TRUST_PROXY` | `0` | Number of reverse proxies in front. Needed for per-visitor rate limits. Leave at `0` if the port is reachable directly |
| `ORIGINES` | none | Extra allowed origins, comma separated. Needed only if your proxy rewrites the `Host` header |
| `DATA_DIR` | `/data` | Data folder |
| `TZ_JEU` | `America/Toronto` | Time zone of the weekly contest |
| `PORT` | `8420` | Listening port |
| `MAX_JOUEURS`, `MAX_CONNEXIONS`, `MAX_COMPTES` | `12`, `100`, `500` | Players per room, connections, accounts |

## Behind a reverse proxy

Use HTTPS: the session cookie is marked `Secure` when the proxy sends `X-Forwarded-Proto: https`. Keep the original `Host` header and forward WebSockets on `/ws`. With one proxy, set `TRUST_PROXY=1`.

## Data and backups

Everything is in `./data`: accounts, sessions, saves, scores, contest and log. Back up that folder. Files are written atomically and the previous version of each is kept as `.bak.json`.

## Photo boards

Players hang photos on a cork board on each map and in the casino. Images (JPEG, 90 KB at most) are in `./data/photos`, indexed by `photos.json`. Limits: 12 per board, 3 per player per board, 20 per player. The author, moderators and admins can take a photo down. Photos expire after 60 days.

## Weekly contest

It runs Monday 00:00 to Sunday 23:59 in `TZ_JEU`. The heaviest fish wins, whatever the species. Each player's heaviest catch of the week counts, and on a tie the first one caught keeps the rank. Fish caught without a licence do not count. The top three win in-game money and a trophy. If the server is off at midnight, the week closes at the next start.

## What the server can and cannot enforce

Accounts, roles, sign-ups, names shown online, contest closing and prizes are enforced by the server. The game itself runs in the player's browser, so the server only rejects impossible saves and catches. Someone technical could still give themselves plausible money or fish in their own save. They cannot reach anyone else's account.

## Development

```bash
npm install
npm run build
npm test
npm start
```

Sources are in `src/`. `build.js` concatenates them into `public/index.html`, and `catalogue.js` lists the items for the admin page. New items show up there on the next build.

## Credits

- [three.js](https://threejs.org), MIT, including the water normal map
- Character models by [Quaternius](https://quaternius.com), CC0
