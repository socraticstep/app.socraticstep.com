# Changelog

Player-visible changes and anything that affects running the game. Versions match `src/shared/version.js`.

## v47

Missions, bus and taxi work, the last step of the audit.

- Taxi shift (Jobs app). Drive any car; people wave you down nearby and you take each one to a stop across town. The meter pays 18 credits plus 4.5 credits per 100 metres. Arrive within the time shown on the screen with no knocks for a 20 percent tip, a little late for 10 percent, and nothing after a knock. The next fare comes a few seconds after each drop-off, until you end the shift. The Cab, the driver character and a taxi borrowed from the traffic earn more, as before.
- Bus shift (Jobs app). Drive to the nearest bus stop and take over that line's bus, in its company's design and the line's colour. Serve the next six stops in order: stop with the doors open for two seconds at each. A stop pays 25 credits on time and 15 late, and a full shift adds 60, or 160 with every stop on time and no knocks. Three knocks lose the bonus. The bus is heavier and slower (top speed 54 km/h), the camera sits further back, and knocks dent the bus, not your car. You get your own car back when the shift ends.
- Missions. Six missions come one at a time after the goals: First fares, Smooth ride, Learn the line, Courier round, Podium and Rush hour, paying 150 to 400 credits each. The current one shows on the screen once the goals are done, and the Goals app lists them all.
- Shifts end when you leave the vehicle, when a race starts or when the police come after you, and you keep what you earned. No one takes a ride or medic job from you during a chase.
- The admin portal's Economy page names the new credit sources: taxi driving pay, bus driving pay and mission rewards.

## v46

Street races, third step of the audit.

- Rival drivers. Three cars from the traffic line up beside and behind you at the start of a race, painted pink, teal and amber, and drive the course against you. Their pace is set from the course's medal times, so a gold medal time usually wins. They slow through turns, slow down behind you or any vehicle in their way and pull out to pass, and lose time when you knock them. After the race they go back to the traffic.
- Finishing places. The race line shows your place as you drive, and the finish message gives your place out of four.
- Pay by place. 1st pays 120 credits, 2nd 70, 3rd 40 and 4th nothing. The medal prizes (100, 180 and 300) still pay once, the first time you reach each medal, on top. A race you have already finished the same game day pays less each time: 60 percent of the place pay on the second finish, then 35, then 20. The count starts again the next game day. Replays used to pay a flat 20 credits for any medal and nothing without one.
- The race screen lists the rivals, pay by place and how many times you have finished that race today.

## v45

The police, second step of the audit.

- Respray to lose the police. Drive into Northline Motors during a chase while no officer can see you, and a respray in a new colour ends it. It costs 200 credits at chase level 1, 400 at level 2 and 600 at level 3. The free paint picker there is closed while the police are after you.
- Impound fee. When the police catch you, your car is held at City Police HQ until you pay a 200 credit impound fee there, in credits. Until then you cannot get in, call it, tow it, sell it, borrow a car from the traffic or use fast travel with it. Any other car you own can still be driven from your garage.
- Unpaid fines catch up with you. Fines owed for a full day of game time put you on the police's list, and the next officer who sees you gives chase (never within sight of City Police HQ, where you go to pay). After a chase ends, they leave it for two game hours, and being caught gives you another day. Your licence shows how long you have left to pay.

## v44

Game rules, first step of the audit.

- Time rules no longer follow the clock you see. Rent, licence suspensions, the police search and penalty points run on play time, which only moves forward while you play, sleep, nap or study, always at the normal speed of the game clock. Jumping the time of day (T, Time of day in the dock, the rush hour event) or setting the clock to Pause or Very fast now only changes the light: it no longer charges rent or shortens a suspension or a chase.
- No sleeping, napping or riding the bus, metro, maglev, ferry or plane while the police want you. Lose them first, or settle at City Police HQ. Sleeping used to end a chase at once.
- Unpaid fines. A fine takes the credits you have, and the rest is owed instead of pushing your credits below zero. What you owe shows next to your credits, you pay it at City Police HQ, and you cannot buy vehicles or homes until you have. Saves with credits below zero carry that amount over as owed.
- A suspension shows how long it has left (for example 4 h 20 min) instead of a clock time.
- The painted look no longer causes a graphics warning when it starts: its test draw read and wrote the same picture.
- Automated browsers (test runners, crawlers, page checkers) no longer send play statistics or error reports, so the portal counts players only. Visits already counted stay as they are.

## v43

- No more courier robots. The little delivery robots that rolled along the pavements are gone from the whole city. Their places in the street go to people: residents, couriers, students and workers.

## v42

Fixed

- People near the camera no longer have a courier robot at their feet. Every person drawn in full detail near you also drew a delivery robot, because the flag that hides the simple body used the same bit as the robot. Seen since v18.

## v41

People in the streets, second pass.

- Walkers go around the metro stair and lift towers, kiosks and building corners instead of through them. Before, about a third of the people walking near you were heading straight through one, and some stood inside a tower.
- People cross every road they meet at a crossing. A walk that crossed two roads used to get a crossing only at the first, and the last stretch to where someone was going was never checked.
- Walkers see each other coming and both ease aside, instead of meeting head on and passing through.
- On foot, you bump into people who are standing, waiting or working instead of walking through them.
- Children walking beside a parent switch to the other side when a wall or tower is in the way.
- Nobody stalls in a crowd: someone held in place for a few seconds moves on to their next point.
- A people test in the boot tests checks, at three times of day and six places, that nobody stands in a building or road and nobody walks through one.

## v40

People in the streets.

- People near the camera keep their own space. Two people who chose the same spot used to stand inside each other; now they stand side by side, and walkers pass each other instead of through each other.
- Your car no longer drives through people. Anyone in its path steps aside as it comes, and someone it would still reach jumps clear at the last moment. Someone sitting in the way gets up first.

Fixed

- On phones and tablets, the first hard knock in a car stopped the game: the crash buzz read a setting from the wrong place and threw an error inside the frame loop. Seen 4 times on an iPad since v38.

## v39

Production architecture. The game plays the same; how it is built, tested and shipped changed.

- Built with Vite and TypeScript. The single 740 KB page became a small shell plus hashed bundles: Three.js and supabase-js load once and stay cached between game updates; the motion-capture packs, 3D people, cloud code and portal load only when needed.
- Three.js 0.186.0 and supabase-js come from npm instead of a CDN and a vendored copy.
- 3D people are served as binary GLB files instead of base64 in JavaScript, about a quarter smaller.
- Typed and tested modules for the save format, render sharpness, and fines and licence points.
- Saves keep the volume and the Screen settings (sharpness, frame rate, crash buzz) through cloud copies and export codes. Save format 16; format 15 saves still import.
- Server functions are TypeScript.
- Tests: unit tests, a boot test that runs the real engine, and browser tests on desktop and phone sizes in GitHub Actions.
- Every database change is in `supabase/migrations`, with generated database types.
- Docs: architecture, decisions, setup, deploy and release, runbook, security, saves.
- `Strict-Transport-Security` and `Permissions-Policy` headers; long-term caching for hashed bundles.

Fixed

- The crowd of people walking around town did not draw: its shader was written for an older Three.js color slot, and browsers rejected it; it also used 17 vertex inputs where browsers allow 16, now 15. Found by the new browser tests.
- Shader errors in error reports now include the compiler's message.

## v38

Every device: safe areas, bottom sheets on phones, larger touch targets, Settings > Screen, add to home screen.

## Earlier

Features from v13 to v37 are described in `docs/features.md`; the git history has the detail.
