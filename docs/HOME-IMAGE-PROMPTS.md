# Home-page pictures: ChatGPT prompts

How to use: open ChatGPT (image generation), **attach the source photo**, paste the prompt, and
ask for the size in the table. Save the result using the file name given and send it back (or put it in
`brand/home-source/`). Then run `node scripts/make-home-images.mjs`.

## One rule for every picture (important)

These pictures are shown to people who may rent a room because of them. They must stay **true to the real
building and rooms**. The prompts below only change light, sky, angle and tidiness. Do **not** accept a picture where:
- floors, balconies, windows, furniture, wall colours or the number of beds are different from the real place,
- a sign, logo or text was added or changed (the WaveRock and Accenture signs must stay as in the photo),
- people or things that are not there were added.

If the result looks "better than real", ask ChatGPT to redo it closer to the original photo.

Add this line to **every** prompt:

> Keep the architecture, layout, colours, furniture and signage exactly as in the attached photo. Only improve lighting, sky, camera angle and tidiness. Photorealistic architectural / interior photography, no text, no watermark, no people.

---

## 0. Hero (the top picture): premium version, replaces section 1

The first attempt looked like a midday 3D render: saturated blue sky, orange brick against blue, flat light. Premium
hospitality brands do the opposite: **dusk**, warm light glowing from inside, a calm muted colour grade, and a lot of
quiet space for the headline. Make two files from the same idea.

**Add this to both prompts first:** attach the REAL building photo (`content/photos/financial-district/common-areas/12-Building.jpg`) and say
"Keep this exact building: the number of floors, the window grid, the facade panels and their colours."

### 0a. Laptop hero → `hero-wide` (wide, 2:1, e.g. 2400 × 1200)

> Photograph this exact residential building at blue hour, about 20 minutes after sunset, as a premium architectural photo for a luxury hospitality brand. Show only the right-hand corner and upper floors of the building, filling the right 40% of the frame, rising from the right edge. The left 55% of the frame is a calm, clean, smooth dusk sky gradient, deep teal-navy at the top easing to soft warm amber near the horizon, with no clouds, no trees, no wires, no clutter, so white headline text can sit there. Warm golden light glows from inside the windows and softly lights the facade. Shot on a 24mm tilt-shift lens, vertical lines perfectly straight, slight low angle, very sharp. Muted, filmic colour grade with low saturation, soft contrast, warm whites and deep blues. Keep the facade colours true but toned down, not neon. Photorealistic, not a 3D render, no HDR look, no lens flare. No people, no cars, no text, no logos, no watermark.

### 0b. Phone hero → `building` (portrait, 4:5, e.g. 1600 × 2000)

> Same building, same dusk mood, vertical composition. The building rises in the lower 60% of the frame with its upper floors and warmly lit windows; the top 40% is a smooth deep teal-navy to soft amber dusk sky with no clouds, empty for text. Tilt-shift 24mm, straight verticals, muted filmic colour grade, low saturation, warm light glowing from inside. Photorealistic, not a 3D render. No people, cars, wires, text, logos or watermark.

**Ask for 3 variations of each** and choose the calmest, most realistic one. Reject any with neon colours, a glossy "CGI" look,
or a different building.

### Even better: shoot it for real
A real photo at dusk beats any generated one and is 100% honest. Stand across the road at eye level, shoot on a phone
(landscape, 0.5× or 1×) **15 to 30 minutes after sunset** with the room lights on and curtains open, hold the phone level so the
building edges stay vertical, and take 5 to 10 shots. Send me the best two and I will grade them to match.

---

## 1. Building (older prompt, kept for reference) → `building`
Source: `content/photos/financial-district/common-areas/12-Building.jpg` · Shape: portrait 4:5 (e.g. 1600 × 2000)

> Re-shoot this exact residential building as a bright, premium daytime exterior photo. Same building, same beige and grey facade with the red-brick panels and orange accent. Bright clear blue sky with a few soft white clouds, warm sunlight on the facade, crisp and clean. Slightly wider three-quarter corner view from street level with verticals straightened. Remove the electric wires, poles and cables. Fresh, modern, welcoming.

## 2. Surroundings (WaveRock) → `waverock-view`
Source: `content/photos/financial-district/common-areas/02-View-towards-WaveRock.jpg` · Shape: landscape 3:2 (e.g. 2000 × 1333)

> Show the same view from our building towards the WaveRock business park, with the glass towers and the WaveRock and Accenture signs exactly as they are. Bright blue sky with light clouds, sunny midday light, glass buildings reflecting the sky. Tidy the foreground: remove the green construction net and clutter, keep our neighbouring grey building with the red stripe. Clean, bright and premium.

## 3. Rooms → `room-double-yellow`, `room-double-ac`, `room-triple-desk` (and optionally `room-double-bright`, `room-double-desk`, `room-double-pattern`)
Sources: `content/photos/financial-district/double-room/01-Double-sharing-room.jpg`, `.../06-Double-sharing-room-with-AC.jpg`, `content/photos/gowlidoddi/triple-room/01-Triple-sharing-room-with-study-desk.jpg` · Shape: portrait 4:5 (e.g. 1600 × 2000)

> Re-shoot this exact room as a polished, bright interior photo. Same room, same bed(s), furniture, wall colours, AC, desk and window. Soft natural daylight from the window, brighter and cleaner, crisp whites, straight vertical lines, neat bedding, spotless floor. Remove stray cables and clutter. Warm, inviting, premium but realistic.

## 4. Lobby → `lobby`
Source: `content/photos/financial-district/common-areas/04-Reception-and-lobby.jpg` · Shape: landscape 4:3 (e.g. 2000 × 1500)

> Show this exact reception and lobby, brighter and cleaner: glossy polished floor with soft reflections, even bright light, straight lines, tidy desk and chairs. Same layout, pillars, doors and furniture. Premium, airy and welcoming.

## 5. Corridor → `corridor`
Source: `content/photos/gowlidoddi/common-areas/04-Private-room-wing-corridor.jpg` · Shape: portrait 4:5

> Show this exact corridor brighter and cleaner: bright even lighting, shiny clean floor, straight perspective lines. Same doors, walls and layout, nothing added.

---

### Tip for the best result
Ask for **2–3 variations** in one go and pick the one that looks closest to the real place.
If a daytime photo of the building from the street can be taken on a bright day with a phone (landscape, from across the road),
a real photo will always beat a generated one; send that too and I'll use it.


---

## Update: straighter hero, plus dining and laundry

### Hero, version 3 (if the building still looks leaning)
The dusk pictures lean inwards at the top because they were shot looking up. A leaning building reads as cheap. Add this to the
`hero-wide` and `building` prompts:

> Shot from far away with a long telephoto lens (about 120 mm) at street level so there is no perspective distortion at all: the building edges are perfectly vertical and parallel, the facade is flat-on and symmetrical, like a corrected architectural elevation photograph. Do not tilt or lean the building.

### Dining hall → `dining-fd`
Source: `content/photos/financial-district/common-areas/10-Dining-hall.jpg` · landscape or portrait 3:4

> Show this exact dining hall brighter and cleaner: even bright light, glossy floor, tidy white tables and red chairs, same layout, same pillars and fridges. Warm, welcoming, premium. Keep everything as in the photo, add nothing.

### Laundry → `laundry`
Source: `content/photos/financial-district/common-areas/11-Laundry-area.jpg`

> Show this exact laundry area brighter and cleaner, same two washing machines, tiles and sockets, soft even light, straight lines, spotless. Add nothing.
