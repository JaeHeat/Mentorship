# Bitcoin Daily Mentorship - Design Guidelines

## Design Approach

**Reference-Based Approach**: Drawing inspiration from **MasterClass** for premium educational experience, combined with modern SaaS dashboard patterns from Linear and Notion for the learning interface.

**Core Principles:**
- Premium, trustworthy aesthetic that commands authority in crypto education
- Content-first design that prioritizes video and learning materials
- Clear progress visualization and achievement celebration
- Sophisticated restraint - elegant without being flashy

---

## Typography System

**Primary Font**: Inter or DM Sans (Google Fonts CDN)
**Secondary Font**: Fraunces or Playfair Display for premium headlines

**Hierarchy:**
- Hero Headlines: 4xl-6xl (48-60px), secondary font, font-bold
- Section Headlines: 3xl-4xl (36-48px), primary font, font-semibold
- Module/Chapter Titles: xl-2xl (20-30px), primary font, font-semibold
- Body Text: base-lg (16-18px), primary font, font-normal
- UI Labels: sm-base (14-16px), primary font, font-medium
- Captions/Meta: xs-sm (12-14px), primary font, font-normal

**Line Height**: Use relaxed leading for body text (leading-7), tighter for headlines (leading-tight)

---

## Layout System

**Spacing Scale**: Use Tailwind units of **4, 6, 8, 12, 16, 20, 24** for consistency
- Component padding: p-6 to p-8
- Section spacing: py-16 to py-24
- Card gaps: gap-6 to gap-8
- Container max-width: max-w-7xl with px-6 lg:px-8

**Grid Systems:**
- Course module grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Dashboard metrics: grid-cols-2 lg:grid-cols-4 gap-4
- Lesson content: Single column max-w-4xl for optimal readability

---

## Component Library

### Navigation
**Main Navigation (Desktop):**
- Fixed header with semi-transparent backdrop blur effect
- Logo left, main nav center, user avatar + CTA right
- Navigation links with subtle underline on hover
- Height: h-16 to h-20

**Mobile Navigation:**
- Hamburger menu with full-screen overlay
- Slide-in animation from right
- Large touch targets (min h-12)

### Dashboard Layout
**Sidebar (Desktop):**
- Fixed left sidebar w-64 with course outline
- Collapsible chapter sections
- Active state highlighting for current lesson
- Progress indicators for each chapter

**Mobile:**
- Bottom navigation bar with 4-5 key actions
- Swipeable course outline drawer

### Content Cards

**Chapter/Module Cards:**
- Aspect ratio 16:9 or 4:3 for video thumbnails
- Overlay gradient on hover revealing lesson count
- Lock icon and "Unlock in X days" for locked content
- Completion checkmark badge for finished modules
- Rounded corners (rounded-lg to rounded-xl)
- Subtle shadow (shadow-md) lifting to shadow-xl on hover

**Progress Cards:**
- Circular progress indicators (use Chart.js or similar)
- Large percentage display with label
- Compact metric cards in 2x2 or 4-column grid
- Icons from Heroicons for visual reinforcement

### Video Player
**Custom Player Controls:**
- Full-width player with 16:9 aspect ratio
- Custom controls bar matching brand aesthetic
- Playback speed, quality selector, fullscreen
- Completion tracking indicator
- Next lesson auto-advance with countdown

### Quiz & Assignment Components

**Quiz Interface:**
- Question cards with generous padding (p-8)
- Radio buttons/checkboxes with custom styling
- Large, clear "Submit Answer" button
- Immediate feedback with green checkmark/red X
- Score summary card with confetti animation on completion

**Assignment Submission:**
- Drag-and-drop file upload area
- Text editor for written responses
- Clear submission status (pending/submitted/graded)

### Certificate Display
**Certificate Generator:**
- Full-page modal with elegant border frame
- User name, course title, completion date centered
- Decorative elements (subtle geometric patterns)
- Download PDF and Share buttons
- Semi-transparent backdrop blur

### Discord Widget
**Placement:** 
- Floating card in dashboard sidebar (desktop)
- Collapsible section in mobile dashboard
- Display: member count with icon, online users with green dot
- Prominent "Join Community" button
- Rounded card (rounded-xl) with shadow-lg

---

## Page Structures

### Landing Page (Pre-Login)
**Hero Section:**
- Full-width hero with 70vh height
- Background: High-quality image of trading charts/crypto theme with dark overlay gradient
- Centered headline + subheadline + CTA
- Floating video preview or testimonial card on one side
- Trust indicators below (student count, rating stars)

**Sections Flow:**
1. Course Overview (3-column feature grid with icons)
2. Curriculum Breakdown (Timeline visualization of 12 weeks)
3. Instructor Bio (2-column: image + credentials)
4. Success Stories (Testimonial carousel with student photos)
5. Pricing (Single centered card with Stripe CTA)
6. FAQ (Accordion component)
7. Final CTA with Discord community preview

### Dashboard (Post-Login)
**Layout:**
- Top: Welcome header with progress stats (3-4 metric cards)
- Main: Current lesson + suggested next steps
- Grid: Recently viewed + upcoming unlocks
- Sidebar: Course outline navigation + Discord widget

### Lesson Page
**Layout:**
- Video player (full-width above fold)
- Lesson title + metadata (duration, module #)
- Tabs: Overview | Resources | Quiz | Discussion
- Download section with PDF/spreadsheet links
- Progress bar footer showing lesson completion

### Admin Panel
**Layout:**
- Sidebar navigation: Users | Content | Analytics
- Content upload: Drag-drop video + form fields
- User table with search, filters, progress columns
- Analytics cards: completion rates, engagement metrics

---

## Images

**Hero Image:** 
Yes - use a premium stock photo or custom render showing Bitcoin/crypto trading charts with professional aesthetic. Dark overlay (bg-black/60) for text readability.

**Other Images:**
- Instructor headshot: Professional, circular crop, subtle border
- Student testimonials: Authentic photos, not stock imagery
- Module thumbnails: Custom or stock trading imagery per chapter theme
- Icons throughout: Heroicons for UI elements

**Treatment:**
- Rounded corners consistently (rounded-lg for cards, rounded-full for avatars)
- Subtle overlays on interactive images
- Lazy loading for performance

---

## Interactions & Animations

**Micro-interactions (Minimal):**
- Card hover: Subtle lift (translateY -2px) + shadow increase
- Button hover: Slight scale (scale-105) for primary CTAs
- Progress fills: Smooth transitions (transition-all duration-300)
- Chapter unlock: Single confetti burst animation
- Certificate earn: Fade-in with scale animation

**Page Transitions:**
- Smooth fade between dashboard sections
- Slide animation for mobile menu
- No page reloads; use SPA routing

**Loading States:**
- Skeleton screens for content loading
- Progress spinner for video buffering
- Shimmer effect for lazy-loaded images

---

## Responsive Breakpoints

- Mobile: < 768px (single column, bottom nav, stacked content)
- Tablet: 768px - 1024px (2-column grids, collapsible sidebar)
- Desktop: > 1024px (full sidebar, multi-column grids)

**Mobile-Specific:**
- Larger tap targets (min h-12 for buttons)
- Simplified navigation
- Collapsible sections for content density
- Sticky video player that minimizes on scroll