# Stacks City

A 3D open-world city that runs in the browser. You pick a character, a car and a home, then drive, walk or take the city's transport around it: buses, a metro, the maglev, a harbour ferry and flights from the city airport. The course library is one place inside it, along with eight subject learning hubs. The city has people at work, traffic, weather, police and fines, races, and homes you can walk into.

Built with [Three.js](https://threejs.org). The whole game is one page (`index.html`), so there is no build step.

Play it at https://play.socraticstep.com. The old address, app.socraticstep.com, sends visitors there.

## Run it locally

You need Node.js 18 or newer.

```bash
npm start
```

Then open http://localhost:8080. To use another port, run `npm start -- 3000`.

The page has to be served over HTTP, not opened as a file, because it loads its 3D people as modules. Any static file server works, for example `python3 -m http.server`.

To check that every file is present and that the main script parses:

```bash
npm run check
```

## Deploy

Upload the game's files to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel, or your own server):

- `index.html`
- `people/` (the models and their licence)
- `vehicles/` and `town/` (vehicles, trees and their textures, with licences)
- `cloud.js` and `vendor/` (sign-in and cloud saves)
- `vercel.json` (redirect from the old address and security headers, on Vercel only)

The page loads Three.js 0.186.0 from jsDelivr and the Schibsted Grotesk font from Google Fonts, so visitors need internet access to those.

## Controls

**Driving**

| Key | Action |
| --- | --- |
| W A S D | Drive and steer |
| Space | Handbrake |
| F | Get out and walk |
| C | Change the camera view |
| Drag, or the right stick | Look around |
| Z (hold) | Look back |
| N | Horn |
| O | Headlights |
| U | Radio |

**On foot**

| Key | Action |
| --- | --- |
| W A S D | Walk |
| Shift (hold) | Run, or sprint while running mode is on |
| R or Caps Lock | Running mode on or off (phones: the Run button) |
| F | Get back in your car |
| E | Use what is in front of you, or go into your home |
| V | Call your car |
| Q | Become someone in the crowd |
| C | Over the shoulder or first person |

**Anywhere**

| Key | Action |
| --- | --- |
| Esc | Menu |
| M | City map |
| I | Camera and light settings |
| J | Jobs |
| G | Garage |
| H | Homes |
| L | Licence |
| X | Your car |
| B | Goals |

A game controller works too. On a phone, use the on-screen controls.

## Getting around

The city runs its transport on its own, whether or not you ride it.

- **City buses:** eight lines reach every district: Airport Line (over the Garden Flyover), Harbour Line, Old Town Circle, Tech Park Line, Crosstown Line, Garden Line, Airport Loop (through the Runway Underpass) and Old Town Line. There are 74 stops, four of them shared by two lines, and 26 buses on desktop (10 on phones). Each stop has a glass shelter with a canopy light, benches where people wait, a network map, a line totem and a live board near you that shows the next bus of each line. Stand at a stop and press E to wait for the next bus of any line that stops there, then E again to get off at the next stop. A ride costs 2 credits. The full map (M) draws every line and lists them so you can jump to one.
- **Metro:** five lines run on viaducts above the avenues and reach every district: Red Line (Airport Terminal to Sea Port), Blue Line (Old Town to Riverside), Green Line (Tech Park to Garden Terraces West), Orange Line (Arena to Garden Village West) and Coast Line (along the Energy Coast). There are 25 stations, each with side platforms behind glass platform doors, a lit canopy, hanging line signs, live departure boards and a glass stair and lift tower on each pavement. 16 four-car trains (9 on phones) keep left, stop with their doors at the platform doors, wait their turn where two lines cross on the flat, and turn back at a crossover before each end. People wait on the platforms, get on and get off. Stand at a tower door and press E to wait for the next train on that side, then E again to get off at the next station. A ride costs 4 credits, and a change to another line within 10 minutes is free. Run the city can stop and start the metro, and the full map (M) draws and lists every line.
- **Maglev:** as before, from its stations.
- **Harbour ferry:** a round trip from the Sea Port pier. 12 credits.
- **Flights:** board a plane at the City Airport gate for a sightseeing loop that takes off and lands on the runway. Press E in the air to skip to landing. 80 credits.
- **Garden Flyover** lifts Garden Avenue over a busy junction on the way to the airport, and the **Runway Underpass** takes the road under the airfield to the cargo centre. Both carry city traffic. You can't get out of your car on the flyover or inside the underpass.

Beyond the river, the **Sea Port** has a container terminal with working cranes, three container ships that come and go, a fish market, a port authority, a lighthouse, a water works and a fuel and charge stop. South of the city, **City Airport** has a terminal with jet bridges, a control tower, hangars, a runway hotel, a car park, the city bus depot and a cargo centre.

## Traffic and vehicles

About 120 vehicles drive the city on desktop and about 50 on phones: cars, taxis, SUVs, vans, delivery trucks, pickups, flatbeds, a garbage truck, fire engines, ambulances, police cars, a digger, small city EVs, driverless robotaxis, motorbikes and e-bikes, plus the city buses. Every vehicle is modelled in code for the game (see `tools/vehicles`), with clearcoat paint and tinted glass that reflect the skyline, a cabin you can see through the windows, seats and a dashboard, headlamps and tail lamps that light up at night, alloy wheels, number plates and liveries. After dark every vehicle's headlamps and tail lamps glow, tail lamps brighten while a car brakes or waits, and robotaxis show a teal sensor ring on the roof.

- **Roads:** every street is a lane graph with one lane each way. Vehicles keep left, turn on curves through junctions, stop at red and amber signals, queue behind each other, give way at junctions with no signals, and take the Garden Flyover and the Runway Underpass. E-bikes and the digger stay off both.
- **Service vehicles:** ambulances, fire engines and police cars go out on calls now and then, with flashing lights, and drive through red lights.
- **Borrowing:** walk up to a car and press F to drive it away in its own model and paint. Robotaxis and city EVs can be borrowed too. Motorbikes, e-bikes, buses and service vehicles can't.
- **Crashes:** a hit depends on the mass of both vehicles. A truck shoves you aside and an e-bike barely slows you. Off-centre hits spin both vehicles, your car slides for a moment, sparks fly, and a vehicle you knock into others pushes them on.
- **Damage:** bodies crumple where they are hit, deeper the faster the hit, and the paint scrapes. Your headlights and tail lights can be smashed (a smashed pair leaves you with no beam), bumpers fall off in hard hits, a bent front wheel pulls the steering, and a hard hit cracks the glass. Paint chips, trim and glass scatter and settle on the road, with a crash sound made in code. Your car leans on impact, smokes when badly damaged and catches fire when wrecked. Repairs at Northline Motors put the body back.
- **Traffic damage:** a hit vehicle dents too, slows down and smokes; a hard hit wrecks it. A wreck rolls to the kerb so traffic can pass, and is towed away once you are out of sight. Motorbikes and e-bikes go down when hit. Damaged traffic is repaired once you are far away.
- **Pedestrians:** people walk on the pavements and cross only at crossings. Every junction arm has a zebra; where the lights control the junction, a walk signal at each end shows a red or green figure, and people wait at the kerb until it turns green with enough time to cross. Elsewhere they wait for a gap in the traffic. Drivers stop short of any crossing that someone is using.
- **Staff portal:** `/admin` is for the game's staff. Owners and moderators can look up players, see their cloud saves and race times, rename them, ban them from the leaderboards or from cloud saves, clean up the leaderboards, post announcements and read a log of every staff change. Owners can also change a save's credits, delete saves, switch maintenance mode, pause cloud saves or new race times, and add or remove staff. Every rule is enforced by row-level security in the database, so the page only asks. Announcements and maintenance show on the title screen and once during play; a banned player sees why in Account.
- **Analytics, errors and feedback (v30):** the game counts play sessions, time played and a few events (fines, jobs, races, purchases) without names, and reports script errors with query strings and emails removed. Players can switch statistics off in Settings, and browsers that send Global Privacy Control are not counted. The portal shows this under Analytics with daily charts, retention, devices and versions, next to Vercel Web Analytics and Speed Insights. Errors and Feedback are inboxes staff can resolve, note and export as CSV.
- **Live control (v30):** owners can change fines, job pay and race prizes, run a named city event, require a newer version, switch statistics or the Feedback button off, give credit gifts to one player or everyone, clear old statistics, and download players, race times, sessions and the staff log. System shows the live build, database speed, the latest deployments and, for owners, a rollback to an earlier production deployment.
- **Performance and insight (v31):** the game also reports, without names, its frame rate while someone is playing, load time, graphics card class, device memory, graphics crashes, the first-visit steps it reached, credits earned and spent by source, time spent per way of getting around, and a position every 30 seconds. The portal turns this into Performance (by device, card, setting and version), First visit (where new players drop off), Retention (return rate by first week), Economy (where credits come from and go) and City map (heat maps of time spent, crashes, chases, fines and arrests, plus players right now). Owners can run a tuning test that gives part of the players different pay, fines or prizes and compare the groups.
- **Alerts (v31):** the database checks the game every 5 minutes (pg_cron and pg_net) and posts to Slack, Discord, any web hook or email (through Resend) when the site stops answering, the database is slow, errors spike, a new kind of error appears, graphics crashes pile up, a player reports a bug or most players get a low frame rate, plus a daily summary. Channels, rules and history are under Alerts in the portal; links and keys are stored where no page can read them back.
- **Portal redesign (v32):** the staff portal has a new look with light and dark themes and a sidebar drawn as a transit line map (Watch the game, Look after players, Inbox, Run the game) that counts open errors and new feedback. The overview shows a live health line, five key numbers with sparklines and the change against the two weeks before, players and sessions per day, busiest hours, the first-visit funnel, frame rate, credits earned and spent, devices and recent alerts. Charts are drawn in plain SVG with a hover read-out and a table view, and every page shows when its numbers were read with a Refresh button. The sign-in page (v32.1) uses the same line map beside one plain form: Google, GitHub or an emailed code, with a code screen that signs in as soon as six digits are typed and can send a new code. Design guidance came from Smashing Magazine's real-time dashboard article, UXPin's dashboard principles and the MIT-licensed taste-skill and anti-ai-slop guides on GitHub (read only; no code taken).
- **Home screen and loader (v33):** a loader paints before anything else and draws the city's five metro lines, station by station, as the 3D engine, streets, trees and traffic load, with the step it is on and a percentage. In v33.1 the home screen was cut back to the essentials over the live city: the title, one line, Play (or Continue and New game) and three quiet links for saves, sign-in and credits. The page title is now "Stacks City, a 3D open world city game", with a matching description.
- **Sign-in screen (v33.2):** one plain white card over the live city, used on the home screen and in the in-game Account app. Continue with Google or GitHub (with their marks), or an email sign-in link; the code screen has a large code box, Send the email again and Use another email. Signed in, it shows who you are, sync state, your leaderboard name, Sync now, Sign out, and the delete options folded away under "Delete your data".
- **Play screen (v34):** calm dark glass panels over the city. One status strip at the top left (credits, licence, energy and car, time, hubs) with a small label over each value, a Menu button with its key, a short help line that fades once you move, and a Controls page (the ? key, the help line or the Menu) listing every key, gamepad button and touch control. The Menu is grouped into Play, View and city, and Game, with an icon and the shortcut key on each item. Panels are plain white sheets.
- **Play screen controls (v34.1):** the play screen is laid out in zones that stack, so the speed limit sign no longer sits on the speedometer and the phone layout no longer piles the speed, objective and ticket on each other; if two parts would still meet on an unusual screen, the least needed one steps back. A control dock on the left holds full screen (Alt Enter), sound (.), settings, walk or drive, call your car, car, headlights, radio, back to the road, map, jobs, goals, view, weather (Y) and time of day (T); on phones the driving buttons stay out and More opens the rest, and Tilt to steer uses the phone's motion. Text cannot be selected, dragged or long-pressed while playing, except in fields you type in.
- **Bus companies (v35):** four made-up operators share the bus network, each with its own bus built in code: Meridian Transit's 12 m electric Arc (raked glass front, roof battery) on the Airport and Crosstown lines, Harbourlink's 14.5 m three-axle Tideline (window line rising to the rear, three doors) on the Harbour Line and Airport Loop, the Old Town Omnibus Company's Heritage Decker double-decker on the two Old Town lines, and Campus Glide's driverless 8.4 m Glide shuttle (same at both ends, sensor bar, sliding middle doors) on the Tech Park and Garden lines. Each bus keeps its line's colour with the company's band along the side; the depot by the airport keeps two spares of each. Generator: `tools/vehicles/heavy.mjs` and `tex.py`.
- **Bus designs (v37):** the four buses were redrawn the way the cars are built, lofted from cross sections, so they have rounded corners, curved roofs, flush glass and real wheel arches. The Arc is a soft tram-like shape with a tall wraparound windscreen, half-covered rear wheels and a light band round the nose; the Tideline is an angular coach-like wedge with a raked windscreen, a black nose mask and tall corner lamps; the Heritage Decker has a round front and back, a cream band, upper windows that wrap round the corners and a glass strip over the stairs; the Glide is a pebble-shaped shuttle with glass from knee to roof and a glowing band round each end. They were drawn from study of real city buses (tram-style rapid-transit buses, electric double-deckers, driverless shuttles); no outside 3D models or drawings were used. Generator: `tools/vehicles/buses.mjs`.
- **Every device (v38):** the game fits phones, tablets and desktops in either orientation. It keeps clear of notches, rounded corners and home bars, uses the real visible height, and keeps text fields above the on-screen keyboard. On phones the Menu panels and in-game apps open as sheets from the bottom that scroll, with a header that stays in view and Back and Next buttons that stay reachable; a tap outside a panel closes it. Every button is at least 44 px to tap, fields are 16 px so iOS does not zoom, and tablets get larger controls. The loader and home screen have layouts for landscape phones. A touch on a laptop's screen brings the touch controls. Settings has a Screen section: Sharpness (Auto lowers the detail when frames run slow and raises it again), and Battery saver (30 frames a second); phones can buzz on crashes. The screen stays awake while you play. The game can be added to a home screen (manifest and icons). The staff portal also keeps clear of notches and has phone-sized fields and buttons.
- **Sound (v36):** every sound is made live by Web Audio from oscillators and noise, with nothing recorded or downloaded. Your car has an engine with gear changes (a deeper V8 for the Vela, a motor whine for the electric Lumen), road roar that grows in the underpass, tyre squeal, wind, doors and a wet road in rain; walking gives footsteps that change indoors and splash in rain. The city has a traffic bed and the four nearest vehicles as panned voices that shift pitch as they pass, bus doors and chimes at stops, metro rumble and rail joints, crowd murmur, birds by day, insects at night, rain and thunder, waves at the coast and jets near the airport, all muffled indoors. Buttons click, apps open and close with a soft tone, credits chime in and out, and police heat sounds an alarm. Volume sits in the control dock (minus and plus keys); Settings has Volume, Effects, City and Radio.
- **Server functions:** `api/health.js` is a public health check. `api/vercel.js` reads deployments and Web Analytics for staff and rolls back for owners. It needs a Vercel access token in the project's `VERCEL_TOKEN` environment variable; without it the portal shows how to add one.

## The town

- **Trees:** about 2,500 trees of 8 kinds in 14 shapes: rain trees, mahogany and flame trees along the avenues, coconut and areca palms by the river and the port, mango, banana and shrubs in parks, yards and roof gardens. Near trees are full models that sway in the wind; distant ones switch to lighter versions. Their trunks block cars and people.
- **Buildings:** glass, aluminium fin, fibre-cement and pale concrete facades, with aluminium sunshades, glass balcony railings, rooftop plant rooms and dishes. Shopfronts have backlit signs in English (a café, a pharmacy, a bakery, opticians and more) that light up at night.
- **Roads:** asphalt with blotches, polished wheel tracks, sealed cracks and worn paint, green bike lanes with bicycle markings on the main streets, and a bump map so the surface catches the light. On phones the roads use the colour texture only. When it rains the roads turn into a rough mirror of the city: lamps, shop signs and headlights stretch into long streaks, puddles hold a sharper reflection and ripple while the rain falls, and the street stays wet for a couple of minutes after it stops (desktop only).
- **Streets:** grey granite kerbs and paver pavements line every road. LED street lights throw a warm pool of light on the road at night. Long avenues have steel foot overbridges with ad panels (scenery for now, they can't be climbed). Cables run underground, so there are no poles or wires. LED studs run along the centre line (teal) and the edge lines (white) of every town street and glow after dark. Benches, bins, stop lines, lane arrows and 60 km/h signs at junctions complete the street.

## Camera and light

Press I to open the Camera and light panel. It holds four car views (close chase, far chase, front and street cameras), the on-foot view, camera distance, height, field of view, shake and look-around. For light, it holds brightness, shadows, time of day, clock speed, weather, street lights, headlights and the lights at home. Your choices are saved with your game.

## Saving

The game saves in your browser's local storage. It keeps three save slots, and each one can be exported as a code and imported again.

## Accounts and cloud saves

Signing in is optional. Open **Sign in** on the title screen or **Account** on the phone to sign in with Google, GitHub or an emailed link or code. While you are signed in:

- your three save slots (credits, cars, homes, goals, race medals and the rest) are copied to the cloud a few seconds after each save, and come down to any device you sign in on
- if another device saved the game you are playing more recently, the game asks which one to keep instead of replacing it
- your best time in each street race goes on that race's leaderboard, under the name you choose in Account; anyone can read the leaderboards
- Account can delete your cloud data or your whole account

Saves always stay in the browser first, so the game keeps working offline or when the cloud cannot be reached.

The backend is a Supabase project. Its database has four tables (`profiles`, `saves`, `races`, `race_times`), each with row-level security so a player can only read and change their own profile and saves, and only add or improve their own race times. A trigger keeps only a player's better time and turns away times faster than the race allows. The page holds only the project's publishable key.

## Project layout

```
index.html          the game: page, styles and code
people/             3D people: Rocketbox avatars (GLB and glTF in JS modules) with packed
                    textures, motion-capture packs (anim_m.js, anim_f.js), portraits
people/LICENSE.txt  MIT licence for the people models
vehicles/           the vehicle fleet (fleet.bin) and its shared textures
vehicles/LICENSE.txt  CC0 and in-house terms for the vehicles
town/               trees (veg.bin), leaf sprites and bark textures
town/LICENSE.txt    MIT, CC0 and in-house terms for the town models
cloud.js            sign-in, cloud saves, leaderboards, play statistics, error reports,
                    gifts and feedback (Supabase)
admin.html          staff portal at /admin
api/                Vercel functions: health check and staff hosting tools
vendor/             supabase-js 2.120.0 (MIT) and its licence
vercel.json         redirect from app.socraticstep.com and security headers
scripts/serve.mjs   local static server with no dependencies
scripts/check.mjs   checks the files and the main script
CREDITS.md          third-party work and licences
```

## Credits

Stacks City is an original game: its design, names, map and art were made for it. See [CREDITS.md](CREDITS.md) for the libraries, models, font and open-source projects behind it.
