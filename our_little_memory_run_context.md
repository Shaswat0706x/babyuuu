# OUR LITTLE MEMORY RUN ❤️
## Complete Project Context & Development Specification

### 1. PROJECT OVERVIEW

**Project Name:** Our Little Memory Run

**Project Type:** Interactive 3D Relationship Memory Game

**Platform:** Responsive website (mobile and desktop)

**Game Genre:** 3D Endless Runner / Memory Collection Adventure

**Inspiration:** Subway Surfers-style three-lane endless runner gameplay, with an original romantic theme, original characters and personalised relationship memories.

### Project Idea

Create a beautiful, interactive 3D endless-runner game dedicated to celebrating a couple's memories from the year 2026.

Instead of collecting ordinary coins, the player collects photographs of the couple. Every photograph represents a special moment in their relationship.

Whenever the player collects a photograph:

- The gameplay temporarily pauses.
- A beautiful Polaroid-style photograph appears in the centre of the screen.
- A personalised romantic or funny message appears beneath the photograph.
- The player can read the message and press a Continue button to resume the adventure.
- The collected photograph is saved in the memory album.

The overall experience should feel like playing through a relationship's memories.

The game should be cute, emotional, visually appealing, relaxing and genuinely enjoyable to play.

---

# 2. VISUAL DESIGN AND THEME

### Overall Visual Direction

Create a colourful, stylised 3D environment with a romantic and dreamy atmosphere.

The visual quality should resemble a polished casual mobile runner game.

### Environment

The game should contain:

- Three railway tracks or running lanes.
- A colourful city environment.
- Buildings and scenery on both sides.
- Beautiful sky and lighting.
- Animated environmental elements.
- A distant sunset or dreamy horizon.
- Floating heart particles and subtle romantic decorations.

The environment should have depth and movement to create the feeling of a real 3D running adventure.

### Colour Palette

Use a balanced combination of:

- Pastel pink
- Lavender
- Soft purple
- Peach
- Light blue
- Warm sunset orange

Avoid making everything excessively pink. The game should look attractive, modern and balanced.

### UI Design

Use:

- Rounded buttons.
- Soft shadows.
- Smooth transitions.
- Cute heart icons.
- Polaroid-style photo frames.
- Friendly typography.
- Subtle animations.

The UI should be clean and readable on both mobile and desktop.

---

# 3. CUSTOM PLAYER CHARACTERS

The game must feature two custom characters representing the couple.

### Character 1: Boy

Create a cute, stylised 3D cartoon boy character.

### Character 2: Girl

Create a cute, stylised 3D cartoon girl character.

### Character Requirements

- Characters should have recognisable hairstyles, clothing and visual features based on photographs supplied by the user.
- Maintain a consistent cartoon-style 3D appearance.
- Characters should have appealing proportions and expressive faces.
- Include running animations.
- Include jumping animations.
- Include sliding animations.
- Include idle animations.

The characters should look like two people from the same game world.

### Character Selection

At the beginning, show both characters together.

The player should be able to select which character to play as.

Allow character selection to be changed from the main menu.

Use placeholder characters until actual character references are supplied.

Do not invent personal physical characteristics.

---

# 4. GAMEPLAY MECHANICS

### Main Gameplay

Implement a three-lane endless-runner system.

The selected character automatically runs forward.

The player controls the character by switching lanes, jumping and sliding to avoid obstacles.

### Movement Controls

Desktop:

- Left Arrow: Move left.
- Right Arrow: Move right.
- Up Arrow / Space: Jump.
- Down Arrow: Slide.
- Escape: Pause.

Mobile:

- Swipe left: Move left.
- Swipe right: Move right.
- Swipe up: Jump.
- Swipe down: Slide.

Include an optional visible pause button on mobile.

### Lane System

The player can occupy three lanes:

- Left lane
- Centre lane
- Right lane

Movement between lanes should be smooth and responsive.

Prevent the character from moving outside the three available lanes.

### Jumping

The character should jump over obstacles.

Include a smooth jumping animation and realistic-looking movement.

### Sliding

The character should slide underneath suitable obstacles.

Include a proper sliding animation.

### Running

The character should run continuously with a looping animation.

The environment should move towards the player to create the illusion of forward movement.

### Difficulty

The game must be easy and relaxing.

Requirements:

- Start with a comfortable running speed.
- Avoid excessively frequent obstacles.
- Give players enough time to react.
- Gradually introduce challenges.
- Avoid frustrating gameplay.
- Do not make the game overly difficult.
- Prioritise collecting memories over achieving high scores.

Include collision detection for obstacles.

Use forgiving collision margins so the player does not unexpectedly fail.

---

# 5. MEMORY COLLECTIBLES

This is the most important feature of the entire project.

Instead of coins, the game should contain floating photographs.

### Collectible Design

Each photograph should appear inside a small floating Polaroid-style frame.

The frames can have subtle glowing effects and gentle animations.

Make them visually distinct from obstacles.

### Collecting Photographs

When the player collides with a photograph collectible:

1. Detect the collection.
2. Pause the game.
3. Display a memory popup.
4. Show the actual photograph.
5. Display its personalised message.
6. Provide a Continue button.
7. Resume gameplay when the button is pressed.

The player must not lose progress when a memory popup opens.

Every photograph should only unlock once during a playthrough.

### Memory Popup Design

The popup should contain:

- A beautiful Polaroid-style frame.
- The actual uploaded photograph.
- A short memory title.
- A personalised message beneath the photo.
- A small heart animation.
- A Continue Our Journey button.

Example:

**Memory Unlocked ❤️**

[Photograph of the couple]

"Remember this day? I don't know if you realise how happy you make me, but this is one of those moments I wish I could relive a thousand times."

[Continue Our Journey →]

The message should be editable for every photograph.

### Memory Data Structure

Create a separate memories.js file.

Each memory should support:

- Unique ID
- Photograph path
- Memory title
- Personal message
- Optional date
- Optional category

Example structure:

```js
{
  id: 1,
  image: "/assets/photos/memory1.jpg",
  title: "Our Favourite Day",
  message: "A beautiful memory I never want to forget.",
  date: "2026",
  category: "Favourite Moments"
}
```

Use placeholder photographs and messages until actual content is supplied.

Make it extremely easy to add, remove or edit memories without changing the main gameplay code.

---

# 6. MEMORY ALBUM

Create a dedicated Memory Album accessible from the main menu and after gameplay.

This album should contain all photographs collected during the game.

### Album Features

- Display photographs in a beautiful grid.
- Use Polaroid-style cards.
- Show memory titles.
- Display personalised notes.
- Show locked and unlocked memories differently.
- Allow the player to revisit unlocked memories.

The album should update automatically whenever a photograph is collected.

Persist unlocked memories using localStorage so they remain available after refreshing the website.

Provide an option to replay the game and rediscover the memories.

---

# 7. START SCREEN

Create a beautiful main menu.

### Main Heading

"Our Little Memory Run ❤️"

### Subtitle

"A little adventure through our favourite memories."

### Main Elements

1. Play Now button.
2. Memory Album button.
3. Character Selection button.
4. Sound On/Off control.

### Visual Design

Display both characters together in a beautiful 3D environment.

Use gentle background animations, floating hearts and subtle lighting.

The opening screen should immediately establish the romantic theme.

---

# 8. FINAL DESTINATION AND ENDING

The game should have a finite, meaningful ending rather than continuing endlessly without purpose.

After the player has collected all configured memories, the character reaches a special final destination.

### Ending Environment

Create a beautiful sunset environment.

Include:

- Warm sunset lighting.
- Beautiful scenery.
- Floating heart particles.
- Both characters appearing together.
- A peaceful final destination.

### Final Message

Display a beautiful final message:

"And just like that, another year of us comes to an end.

Thank you for being my favourite part of every single day.

Here's to another year of memories, adventures, silly fights, laughter and endless love.

I love you. ❤️"

Allow the user to customise this final message.

### Ending Buttons

- View All Memories
- Play Again

The final screen should feel emotional, memorable and rewarding.

---

# 9. AUDIO AND SOUND EFFECTS

Include suitable background music and sound effects.

### Background Music

Use soft, cheerful and relaxing background music.

The music should complement the gameplay without becoming distracting.

### Sound Effects

Include:

- Running sound.
- Jump sound.
- Sliding sound.
- Memory collection sound.
- Button interaction sound.
- Memory unlock sound.
- Final completion sound.

Provide sound controls to mute or unmute the game.

Use properly licensed or original audio assets.

Do not autoplay audio before the player interacts with the website.

---

# 10. TECHNICAL STACK

Use the following technologies:

### Frontend

- React.js
- Vite
- JavaScript
- CSS

### 3D Rendering

- Three.js
- React Three Fiber
- @react-three/drei

### Additional Requirements

- React hooks for state management.
- localStorage for saving unlocked memories.
- Responsive CSS for mobile and desktop.
- Touch events for mobile swipe controls.
- Keyboard events for desktop controls.

Use a component-based architecture.

Keep the game logic separate from the UI and memory data.

### Performance

Optimise the game for smooth performance.

Requirements:

- Avoid unnecessarily complex 3D models.
- Use optimised textures.
- Reuse repeated objects where possible.
- Use object pooling for obstacles and collectibles.
- Optimise rendering on mobile devices.
- Avoid excessive particle effects.
- Ensure responsive controls.
- Handle browser resizing properly.

Target smooth gameplay on ordinary modern phones and laptops.

---

# 11. PROJECT STRUCTURE

Organise the project using the following structure:

```text
our-memory-run/
│
├── public/
│   └── assets/
│       ├── photos/
│       ├── characters/
│       ├── sounds/
│       └── textures/
│
├── src/
│   ├── components/
│   │   ├── Game.jsx
│   │   ├── Player.jsx
│   │   ├── Track.jsx
│   │   ├── Obstacles.jsx
│   │   ├── Collectibles.jsx
│   │   ├── MemoryPopup.jsx
│   │   ├── StartScreen.jsx
│   │   ├── MemoryAlbum.jsx
│   │   ├── CharacterSelection.jsx
│   │   ├── GameHUD.jsx
│   │   └── FinalScreen.jsx
│   │
│   ├── data/
│   │   └── memories.js
│   │
│   ├── hooks/
│   │   └── useGameControls.js
│   │
│   ├── utils/
│   │   └── gameLogic.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── style.css
│
├── package.json
└── README.md
```

You may add additional files when required, but maintain a clean and understandable project structure.

---

# 12. DEVELOPMENT ROADMAP

Build the project in five stages.

### STAGE 1: GAME FOUNDATION

- Set up React and Vite.
- Integrate Three.js and React Three Fiber.
- Create the 3D running environment.
- Create three lanes.
- Implement automatic running.
- Implement lane switching.
- Implement jumping and sliding.
- Add basic obstacles.
- Add desktop and mobile controls.

**Deliverable:** A playable basic 3D endless runner.

### STAGE 2: CUSTOM CHARACTERS

- Create the boy character.
- Create the girl character.
- Add character selection.
- Add running animation.
- Add jumping animation.
- Add sliding animation.
- Integrate characters into gameplay.

**Deliverable:** A playable game featuring custom couple characters.

### STAGE 3: MEMORY COLLECTION

- Create floating photograph collectibles.
- Add collection detection.
- Implement pause-on-collection.
- Create Polaroid-style memory popup.
- Display custom photographs.
- Display personalised notes.
- Implement Continue functionality.
- Add memory album.
- Save unlocked memories.

**Deliverable:** A complete relationship memory collection system.

### STAGE 4: ROMANTIC EXPERIENCE

- Create the opening screen.
- Add character selection screen.
- Add background music.
- Add sound effects.
- Add floating heart effects.
- Create the final destination.
- Add final New Year message.
- Add replay functionality.

**Deliverable:** A complete romantic gaming experience.

### STAGE 5: TESTING AND PUBLISHING

- Test desktop controls.
- Test mobile swipe controls.
- Test memory collection.
- Test memory album persistence.
- Test collision detection.
- Test responsive layouts.
- Optimise performance.
- Fix bugs.
- Prepare the website for public deployment.

**Deliverable:** A fully functional website that can be shared with the girlfriend through a public link.

---

# 13. IMPORTANT DEVELOPMENT INSTRUCTIONS

1. Build an actual playable 3D game, not a static mockup or slideshow.
2. Do not simply create a visual imitation of Subway Surfers. Implement real movement, lane switching, jumping, sliding and collision detection.
3. Use original game assets and designs rather than copying copyrighted Subway Surfers characters, artwork, sounds or environments.
4. Make memory collection the central gameplay feature.
5. Ensure that collecting a photograph pauses the game properly.
6. Never lose gameplay progress when showing a memory popup.
7. Keep all photographs and messages editable through the memories.js data file.
8. Use placeholder photographs until the user supplies real relationship photographs.
9. Ensure the game works on both mobile and desktop.
10. Make the game easy and relaxing.
11. Ensure that all buttons and controls actually work.
12. Do not leave unfinished placeholder interactions in the final implementation.
13. Keep code organised and reusable.
14. Test each stage before moving to the next.
15. Do not sacrifice actual gameplay functionality for visual effects.

### FINAL PROJECT GOAL

The final product should be a beautiful, fully playable 3D relationship memory game.

The girlfriend should be able to open a website, choose a character, start running through a colourful world, collect photographs of the couple, unlock personal messages, revisit their memories in an album and finally reach a beautiful ending with a heartfelt New Year message.

The experience should communicate one simple idea:

**"Every photograph is a memory. Every memory is a reason to keep running together." ❤️**

This game is a personal New Year surprise celebrating the couple's journey through 2026 and looking forward to 2027.
