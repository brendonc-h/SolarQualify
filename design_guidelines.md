# Helping Hand Systems Solar Calculator - Design Guidelines

## Design Approach
**Selected Framework:** Hybrid approach combining clean energy industry best practices (Tesla Solar, Sunrun) with conversion-optimized funnel design principles. This utility-focused calculator prioritizes trust, clarity, and mobile-first user experience for Texas homeowners.

## Core Design Elements

### A. Color Palette

**Primary Brand Colors:**
- Primary Blue: 202 100% 62% (light blue #38B5FF) - main CTAs, active states, brand elements
- Deep Blue: 202 60% 25% - headers, primary text, dark mode backgrounds
- Navy Accent: 202 45% 15% - footer, secondary elements

**Supporting Colors:**
- Success Green: 142 76% 45% - qualification approved states
- Alert Orange: 25 90% 55% - attention items, doesn't qualify messaging
- Neutral Gray: 220 10% 50% - secondary text, borders
- Background Light: 210 20% 98% - page backgrounds (light mode)
- Background Dark: 220 15% 12% - page backgrounds (dark mode)

### B. Typography

**Font System:** Inter (Google Fonts)
- Headlines (H1): 700 weight, 2.5rem mobile / 3.5rem desktop
- Section Headers (H2): 600 weight, 1.875rem mobile / 2.25rem desktop
- Form Labels: 500 weight, 0.875rem
- Body Text: 400 weight, 1rem
- CTAs: 600 weight, 1.125rem

### C. Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16, 20
- Container padding: px-4 mobile, px-6 tablet, px-8 desktop
- Section spacing: py-12 mobile, py-16 tablet, py-20 desktop
- Component gaps: gap-4 for forms, gap-6 for card grids
- Max container width: max-w-6xl for content, max-w-md for forms

### D. Component Library

**Navigation:**
- Sticky header with HHS globe logo (left), 40px height on mobile, 60px on desktop
- Light background with subtle border-bottom
- Phone CTA button (top right) in primary blue

**Hero Section:**
- Full-width background with Texas skyline at sunset (warm, hopeful imagery)
- Semi-transparent overlay (202 60% 25% at 85% opacity)
- Centered content: headline emphasizing "$0 upfront costs for Texas homeowners"
- Dual CTA buttons: "Upload Your Bill" (primary blue, solid) and "Enter Info Manually" (white with blur background, outline)

**Form Components:**
- Card-based containers: rounded-xl, soft shadow, white/dark background
- Input fields: rounded-lg, border-2, focus ring in primary blue
- File upload dropzone: dashed border, hover state with primary blue tint
- Progress indicator: Step dots showing 1) Upload/Enter 2) Calculate 3) Results
- Radio buttons for credit score ranges: Custom styled with primary blue fill

**Results Display:**
- Qualification status card with conditional styling:
  - Approved: Success green header, checkmark icon, celebratory tone
  - Not Qualified: Orange header, info icon, encouraging alternative message
- Savings projection visualization: Simple bar chart showing current vs. projected costs
- Next steps section with clear CTA to schedule consultation

**Lead Capture Form:**
- Clean, single-column layout
- Required fields: Name, Phone, Email, Address (with Texas city autocomplete)
- Privacy assurance text below form
- Large submit button: "Get My Free Solar Quote"

**Trust Elements:**
- Texas-specific badges: "Licensed in Texas", "Local Installation"
- Customer testimonials (2-3 cards with photos)
- Partner logos footer (utility companies, manufacturers)

**Admin Dashboard (for sales team):**
- Table view of leads with sortable columns
- Filter by qualification status, date range
- Export to CSV functionality
- Individual lead detail cards

### E. Interactive Elements

**Animations:** Minimal, purposeful only
- Form field validation: Subtle shake for errors
- Success states: Gentle scale + checkmark animation
- Page transitions: Simple fade between steps (200ms)
- Scroll reveals: None (keep instant)

**Mobile Optimizations:**
- Touch-friendly targets: minimum 44px height for all interactive elements
- Thumb-zone CTAs: Primary actions in bottom third of screen
- Simplified forms: One question per screen on mobile
- Large file upload area: Full-width dropzone on mobile
- Sticky progress indicator at top

## Images

**Hero Background Image:**
- Description: Wide shot of modern Texas suburban home with solar panels on roof, golden hour lighting, clear blue sky
- Placement: Full-width background image with gradient overlay
- Mobile: Cropped to focus on home, less sky
- Desktop: Full panoramic view

**Results Page Success Image:**
- Description: Happy Texas family in front of their solar-equipped home
- Placement: Small thumbnail (120px) next to qualification approved message
- Style: Rounded corners, soft shadow

**Trust Section:**
- Description: Grid of 3 Texas homeowner photos with their homes and solar installations
- Placement: Below qualification form, above footer
- Style: Rounded cards with subtle hover lift effect

## Key Design Principles

1. **Mobile-First Conversion:** Every element optimized for thumb navigation and quick decisions
2. **Trust Through Clarity:** Transparent qualification criteria, no hidden costs messaging
3. **Texas Pride:** Subtle Texas iconography (lone star, state outline) in footer and badges
4. **Progressive Disclosure:** Show complexity only when needed, keep initial view simple
5. **Accessibility:** WCAG AA contrast ratios, keyboard navigation, screen reader labels