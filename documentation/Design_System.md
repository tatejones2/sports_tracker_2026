# Design System: Mid-Century Modern Sports

## 1. Design Philosophy
**"Retro Future Sports"**
The aesthetic combines the optimism and geometric purity of 1950s/60s design with modern usability. It should feel like a premium, vintage sports almanac brought to life. Avoid "flat" design; embrace texture, depth, and bold typography.

## 2. Color Palette

### Primary Colors
- **Mustard Yellow:** `#E3B505` (Accents, active states, "Live" indicators)
- **Olive Green:** `#5F6B4E` (Success states, field backgrounds, secondary buttons)
- **Burnt Orange:** `#CC5803` (Alerts, "Final" scores, key actions)
- **Deep Teal:** `#2B4141` (Headers, heavy text, primary interactive elements)

### Neutral Tones
- **Cream / Off-White:** `#F4F1DE` (Main background - never pure white `#FFFFFF`)
- **Warm Grey:** `#9A8C98` (Borders, inactive text)
- **Charcoal:** `#1D1E2C` (Primary text)

## 3. Typography

### Headings (Geometric Sans)
**Font Family:** `Josefin Sans`, `Futura`, or `Spartan` (Google Fonts).
- **H1:** Uppercase, wide tracking (letter-spacing: 0.1em). used for League Titles.
- **H2:** Bold, tight tracking. Used for Scoreboard headers.
- **H3:** Medium weight. Used for Team Names.

### Body Copy (Clean Humanist/Serif)
**Font Family:** `DM Sans` or `Lora` (Google Fonts).
- Legible, reliable, with a touch of warmth.

### Scoreboard Numbers (Monospace/Display)
**Font Family:** `Chivo Mono` or `VT323` (for a retro digital look check).
- Used strictly for current scores and game clocks.

## 4. UI Components & Styling

### 4.1 The "Card" (Game Tile)
- **Shape:** Rounded corners (Border Radius: `12px` or `16px`).
- **Surface:** Cream background `#F4F1DE` with a subtle texture or noise (optional).
- **Depth:**
    - Resting state: `box-shadow: 4px 4px 0px #2B4141;` (Hard shadow, no blur).
    - Hover state: `transform: translate(-2px, -2px); box-shadow: 6px 6px 0px #CC5803;`
- **Border:** `2px solid #2B4141`.

### 4.2 Buttons & Toggles
- **Primary Button:** Deep Teal pill-shape, uppercase text, hard shadow.
- **League Toggle (Radio Style):** Looks like an analog radio tuner or physical push-buttons.
    - Active: "Depressed" visual state (inset shadow).
    - Inactive: Raised state.

### 4.3 Layout
- **Grid System:** Strict 12-column grid.
- **Whitespace:** Generous padding. Don't crowd info.
- **Separators:** Use dotted lines or zig-zag patterns instead of solid lines for section breaks.

### 4.4 Imagery & icons
- **Icons:** Outline style, slightly thicker stroke (2px).
- **Logos:** If possible, use desaturated or "vintage" versions of team logos, or place them in a circle container with a multiply blend mode to sit nicely on the cream background.

## 5. Animation (Micro-interactions)
- **Score Updates:** Flip-card animation (like old train station boards) or slot-machine scroll.
- **Transitions:** Snappy, ease-out curves. Avoid "floaty" or slow fades. Make it feel mechanical and tactile.
