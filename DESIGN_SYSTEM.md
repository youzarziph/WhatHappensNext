# DESIGN_SYSTEM.md

# Design System

This document defines the visual language of the entire product.

Every page, section and component must follow these rules.

Never invent new design styles.

Maintain consistency everywhere.

---

# Overall Goal

The interface should feel like a premium AI startup.

Think:

- Apple
- Linear
- Vercel
- Stripe
- OpenAI
- Raycast
- Arc Browser
- Galileo
- Notion
- Cursor
- Perplexity
- Figma

Do NOT copy their UI.

Instead emulate their level of polish.

---

# Design Keywords

Premium

Minimal

Elegant

Intentional

Expensive

Modern

Calm

Confident

Sophisticated

Fast

Readable

---

# Grid

Desktop

Max Width

1280px

Content Width

1200px

Hero Width

700px

Readable Text Width

650px

Never allow content to stretch across the full screen.

---

# Spacing Scale

Use an 8px system.

4

8

12

16

24

32

40

48

64

80

96

128

Never invent random spacing values.

---

# Section Spacing

Desktop

Top + Bottom

96px–160px

Tablet

72px–120px

Mobile

48px–80px

Large sections should breathe.

---

# Border Radius

Small

8px

Medium

12px

Large

16px

Hero Cards

20px

Floating Cards

24px

Never use inconsistent radius.

---

# Shadows

Prefer almost invisible shadows.

Good

0 10px 30px rgba(0,0,0,.08)

Avoid

Huge blurry shadows

Dark black shadows

Heavy neumorphism

Depth should come from spacing.

Not shadows.

---

# Borders

Use subtle borders.

rgba(255,255,255,.08)

or

rgba(0,0,0,.08)

Never use harsh borders.

---

# Glass

Glassmorphism should be subtle.

Only use when it improves hierarchy.

Blur between

8px–20px

Never make the UI look frosted everywhere.

---

# Typography

Headings

Font Weight

700–800

Large

Readable

Confident

Body

16–18px

Line Height

1.6

Paragraph Width

60–75 characters

Never create walls of text.

---

# Heading Sizes

Hero

56–72px

Section

36–48px

Cards

20–28px

Body

16–18px

Caption

13–14px

---

# Buttons

Height

44–52px

Rounded

12px

Hover

Lift

Glow

Fast response

Primary CTA

High contrast

Secondary CTA

Ghost

Outline

Never create ugly gradients.

---

# Inputs

Height

48px

Rounded

12px

Subtle border

Soft focus ring

Never use browser defaults.

---

# Cards

Padding

24–32px

Rounded

16–20px

Soft Border

Small shadow

Hover elevation

Cards should feel tangible.

---

# Icons

Lucide only.

Size

18

20

24

Never mix icon families.

---

# Images

Large

High quality

Rounded corners

Lazy loaded

Responsive

Avoid stock photography whenever possible.

---

# Color Palette

Dark First

Background

Near black

Surface

Slightly lighter

Text

Off white

Muted

Gray

Accent

One primary accent only.

Never use rainbow gradients.

Never overuse blue.

Use color intentionally.

---

# Motion

Motion should communicate.

Never distract.

Always feel smooth.

No random bouncing.

No spinning.

No excessive parallax.

---

# Loading States

Never leave blank screens.

Always use

Skeletons

Fade

Pulse

Shimmer

Progressive loading

---

# Hover States

Every interactive element should respond.

Examples

Lift

Border change

Glow

Scale 1.02

Never over animate.

---

# Scroll Experience

Every scroll should reveal something.

Alternate layouts.

Break visual rhythm.

Keep users curious.

---

# Landing Page Structure

Hero

Logo Cloud

Problem

Solution

How It Works

Interactive Demo

Examples

Features

AI Technology

Testimonials

FAQ

CTA

Footer

Landing pages should tell a story.

---

# Components

Navbar

Sticky

Blurred background

Animated underline

Hero

Large typography

Interactive

Animated

Feature Cards

Reveal on scroll

Prediction Cards

Animated confidence

Timeline

Voting Cards

Hover

Results

Charts

Progress bars

Accordions

Animated

Footer

Clean

Simple

Useful

---

# Responsiveness

Every component must be designed for

Desktop

Tablet

Mobile

Never hide functionality on mobile.

Only simplify layouts.

---

# Performance

Prefer CSS variables.

Avoid unnecessary DOM nodes.

Minimize JavaScript.

Use Server Components whenever possible.

Never sacrifice performance for appearance.

---

# Accessibility

Proper contrast

Keyboard navigation

Reduced motion support

Semantic HTML

Visible focus states

Accessible forms

---

# Final Rule

Whenever creating a new page or component ask:

Would this look believable on

Apple?

Linear?

Vercel?

OpenAI?

Stripe?

Cursor?

Raycast?

If the answer is no,

improve it before finishing.