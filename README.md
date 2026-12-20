# Viraaj’s Room

**Interactive portfolio · Beta** &nbsp; [GitHub](https://github.com/deshmukh-viraj) · [LinkedIn](https://www.linkedin.com/in/virajdeshmukh1/)

I’m Viraaj Deshmukh, an AI engineer in Bengaluru. Click the computer on my desk to explore ten projects in AI agents, retrieval, language, speech and machine learning.

## Demo

![A 15-second tour from the desk into the computer, showing Incident Response Agents, My Projects, My GitHub and About Me](docs/tour.gif)

**Full-size screenshots** &nbsp; [Room](docs/room.jpg) · [Featured project](docs/incident-response.jpg) · [Projects](docs/projects.jpg) · [GitHub](docs/github.jpg) · [About me](docs/about.jpg) · [One-page view](docs/one-page.jpg)

## Run locally

Use Node.js 24. The local preview works without installing packages.

```sh
git clone https://github.com/deshmukh-viraj/viraaj-room.git
cd viraaj-room
node dev/server.mjs
```

Open [the room](http://127.0.0.1:7500/room) in a browser with WebGL 2. On Windows, you can also double-click `Start Viraaj Room.cmd`. Press Ctrl+C in the terminal to stop the preview.

## Explore the room

| Click | What opens |
| --- | --- |
| Monitor | The desktop with [Incident Response Agents](http://127.0.0.1:7500/desktop.html?open=project:sre-incidents) |
| Camera | [My Projects](http://127.0.0.1:7500/desktop.html?open=projects), grouped by topic |
| Floppy disk on the right | [My GitHub](http://127.0.0.1:7500/desktop.html?open=github), with links to source code |
| Lanyard | [About Me](http://127.0.0.1:7500/desktop.html?open=about), with skills and background |
| Start menu | Games, Paint, Notepad and the guestbook |

These shortcuts work while the local server is running. Double-click desktop icons to open them. **Back to room** returns to the desk. **Contact Me** copies a draft and opens LinkedIn so you can send it yourself.

For a faster browse, open the [one-page portfolio](http://127.0.0.1:7500/portfolio/). You can also [start at the login screen](http://127.0.0.1:7500/desktop.html) or [skip to the desktop](http://127.0.0.1:7500/desktop.html?desktop=1).

## Project files

| Path | Contents |
| --- | --- |
| [`data/site.json`](data/site.json) | Profile, project descriptions, covers, repository links and featured project |
| [`lib/profile.js`](lib/profile.js) | About Me highlights and skills |
| [`room/`](room/) | Three.js scene, monitor, camera moves, lighting and radio |
| [`shell.js`](shell.js) and [`wm.js`](wm.js) | Boot sequence, Start menu, taskbar and window management |
| [`apps/`](apps/) | Desktop applications and games |
| [`portfolio/`](portfolio/) | One-page view using the same project data |
| [`api/`](api/) and [`admin/`](admin/) | Optional server functions and control panel |

Run `node dev/check.mjs` to validate the profile, project links, assets and app registry. Run `node dev/build.mjs` to create a static copy in `dist/`. The static copy keeps guestbook entries in the browser and omits admin and tracking.

<details>
<summary>Optional server features</summary>

Run `npm ci` for the storage dependencies. The local server reads `.env.local`. Set `ADMIN_PASSWORD` to enable the control panel at `/admin` and `SESSION_SECRET` for persistent sessions. Local data lives in `dev/.data/`. Remote storage requires `BLOB_READ_WRITE_TOKEN`. Keep these values and local data out of version control.

The radio uses the Spotify playlist in the settings and the track metadata in `data/playlist-snapshot.json`. Spotify playback and external links require an internet connection.

</details>

## Credits

This portfolio adapts [Kshitiz “Kayzee” Mittal’s original room](https://github.com/lefotugrapher/kayzee-xp/tree/825d654451058f208b22ead45958af238af3268f). The design, rendered room, camera films, poster art, voxel desktop, games, sounds and music selection come from that project. The scrolling view adapts [his one-page portfolio](https://kayzee-work.vercel.app/). The source repository did not specify a reuse license.

The profile, project descriptions, artwork and GitHub viewer are specific to this version. Three.js, Driver.js and the bundled fonts retain their license notices in the vendor directories.
