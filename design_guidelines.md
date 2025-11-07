# Bitcoin Daily Mentorship - Design Guidelines

## Design Approach

**Reference-Based Approach**: Drawing from **Robinhood**, **Coinbase Pro**, and **TradingView** for sleek fintech/trading platform aesthetic. Dark-first interface with high-tech, data-rich displays that balance professional trustworthiness with dynamic energy.

**Core Principles:**
- Dark theme with neon accent highlights
- Glass morphism and subtle gradient overlays
- Terminal-inspired typography for data displays
- Grid patterns and geometric elements
- Candlestick charts and price action visuals as design motifs

---

## Color System

**Primary Palette:**
- Orange Gradient: #FF8C00 → #FFA500 (CTAs, highlights, progress)
- Electric Blue: #4169E1 (secondary actions, links, data points)
- Dark Base: #0A0E1A (backgrounds)
- Charcoal: #1A1F2E (elevated surfaces, cards)
- Slate: #2A3142 (borders, dividers)

**Functional Colors:**
- Success/Bullish: #00D4AA (green for profit/completion)
- Warning: #FFB800 (yellow for pending states)
- Error/Bearish: #FF4757 (red for losses/locked)

**Glass Morphism:**
- Background: rgba(26, 31, 46, 0.6)
- Backdrop blur: 12-20px
- Border: 1px solid rgba(255, 255, 255, 0.1)

---

## Typography System

**Primary Font**: Space Grotesk or Outfit (modern, tech-forward)
**Monospace**: JetBrains Mono (terminal-style data, prices, codes)
**Display**: Orbitron for premium headlines (sparingly)

**Hierarchy:**
- Hero Headlines: 5xl-6xl, Orbitron, font-bold, orange gradient text
- Section Titles: 3xl-4xl, primary font, font-semibold
- Data Displays: xl-2xl, monospace, font-medium, tabular numbers
- Body Text: base-lg, primary font, font-normal, text-slate-300
- Labels: sm, primary font, font-medium, text-slate-400
- Captions: xs, monospace, text-slate-500

---

## Layout System

**Spacing Scale**: Tailwind units **4, 6, 8, 12, 16, 20, 24**
- Card padding: p-6 to p-8
- Section spacing: py-20 to py-32
- Gaps: gap-6 to gap-8
- Max widths: max-w-7xl with px-6 lg:px-8

**Grid Background Pattern**: Subtle dot or line grid (1px, 20-40px spacing, rgba(255,255,255,0.03)) across dark backgrounds for depth

---

## Component Library

### Navigation
**Main Header:**
- Glass morphism nav bar with backdrop blur
- Logo with orange glow effect
- Navigation links with blue underline on active
- User avatar with online status indicator (green dot)
- Height h-20, fixed with z-50

### Dashboard Layout
**Sidebar (Desktop):**
- w-72 dark glass panel
- Course progress ring at top (orange gradient)
- Chapter list with candlestick mini-icons
- Locked chapters show lock icon + countdown timer
- Active lesson highlighted with blue left border

**Stats Cards:**
- Grid of 4 metric cards (grid-cols-4)
- Glass morphism background
- Large number displays in monospace
- Sparkline charts (Chart.js) showing progress trend
- Icons with neon glow effect

### Video Player
**Custom Player:**
- 16:9 aspect ratio
- Dark controls with orange/blue accents
- Progress bar with gradient fill
- Speed controls, quality selector
- "Mark Complete" button with checkmark animation
- Trading chart overlay option (PIP mode)

### Course Cards
**Module Cards:**
- Glass card with subtle border glow
- Candlestick chart thumbnail overlay
- Gradient hover effect (orange to blue)
- Completion badge (circular, animated check)
- Lock icon with neon orange glow for locked
- Shadow-2xl with colored shadow (orange/blue tint)

### Charts & Data Visualization
**Dashboard Charts:**
- Area charts with gradient fills (Chart.js or Recharts)
- Candlestick progress visualizations
- Heatmap for daily activity
- Line graphs with neon traces
- Grid backgrounds on all charts

### Discord Integration
**Community Widget:**
- Floating card (bottom-right desktop)
- Live member count with animated counter
- Online status with pulsing green indicators
- "Join Community" CTA with blue glow
- Glass background with border

---

## Page Structures

### Landing Page
**Hero Section (60-70vh):**
- Background: Dark gradient with animated grid pattern
- Floating candlestick chart visualization (animated)
- Centered headline with orange gradient text
- Subheadline in slate-300
- Dual CTAs: Orange primary "Start Learning" + Blue secondary "Watch Demo"
- Trust indicators: student count, success rate with glowing numbers

**Sections:**
1. **Curriculum Timeline** - Vertical timeline with 12 weekly milestones, candlestick icons, glass cards
2. **Live Stats Dashboard** - Interactive preview of student progress (3-column grid: completion rates, average gains, active learners)
3. **Trading Simulator Preview** - Dark themed mockup of practice environment
4. **Instructor Credentials** - 2-column: headshot with blue glow border + bio with key metrics
5. **Success Metrics** - 3-column testimonial cards with profit/loss charts, student photos with neon borders
6. **Pricing** - Centered glass card with gradient border, feature list with checkmarks, Stripe CTA
7. **FAQ** - Accordion with glass backgrounds, blue expand icons
8. **Final CTA** - Full-width section with grid background, Discord preview, orange gradient CTA

### Dashboard (Post-Login)
**Top Metrics Row:** 4 glass cards showing streak days, lessons completed, portfolio value simulation, next unlock
**Main Area:** Current lesson card (large) + video continue prompt
**Grid Below:** 2x3 recently viewed thumbnails + upcoming lessons with countdown timers
**Sidebar:** Course outline tree + Discord live feed

### Lesson Page
**Video Section:** Full-width player with terminal-style metadata bar
**Content Tabs:** Glass tab bar (Overview | Resources | Quiz | Discussion) with blue active state
**Resources:** Download cards with file icons, sizes in monospace
**Quiz:** Dark cards with radio buttons, immediate feedback with green/red neon borders
**Footer:** Lesson navigation (Previous/Next) with progress bar showing course completion

### Admin Panel
**Sidebar Navigation:** Users | Content | Analytics | Settings
**User Table:** Glass table with search, sortable columns, status badges with colored glows
**Analytics Dashboard:** Grid of chart cards, time range selectors, export buttons
**Content Upload:** Drag-drop zone with grid background, form fields with glass inputs

---

## Images

**Hero Section:** Use high-quality image of trading terminal/charts with Bitcoin overlays. Apply dark gradient overlay (from #0A0E1A at 70% opacity) for text readability. Buttons on hero use glass morphism backgrounds with backdrop blur.

**Module Thumbnails:** Each chapter uses custom candlestick chart renders or crypto trading visuals with colored overlays matching lesson theme.

**Instructor Photo:** Professional headshot with subtle blue neon border glow, circular crop.

**Testimonials:** Student photos with orange/blue gradient border rings.

**Background Patterns:** Dot grids, circuit board patterns, geometric shapes as SVG overlays at low opacity across sections.

---

## Interactions & Animations

**Micro-interactions:**
- Card hover: Lift 4px + glow increase on border
- Button hover: Neon glow expansion (orange/blue)
- Progress fills: Smooth gradient animations
- Number counters: Animated count-up on view
- Chart reveals: Stagger animation on load

**Unlock Animations:** Neon particle burst when lesson unlocks

**Loading States:** Terminal-style loading text animations, shimmer effects on glass cards

---

## Responsive Breakpoints

- **Mobile** (<768px): Single column, bottom nav with 5 glass buttons, collapsible stats
- **Tablet** (768-1024px): 2-column grids, slide-out sidebar
- **Desktop** (>1024px): Full sidebar, 3-4 column grids, floating Discord widget

Mobile receives same dark aesthetic with larger touch targets (min-h-14), simplified chart displays showing key metrics only.