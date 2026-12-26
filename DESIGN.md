---
name: "Campus Bio-Pixels — Field Notes"
description: "A field-journal reading layer for discovering campus flora and fauna in the 3D explorer."
colors:
  primary: "#9BB487"
  action-forest: "#375C42"
  dark-ground: "#101B18"
  dark-sheet: "#17231E"
  dark-ink: "#F0EAD8"
  dark-muted: "#BEC8B7"
  dark-rule: "#465448"
  light-paper: "#F3F0E5"
  light-sheet: "#E9E4D5"
  light-ink: "#252A23"
  copper: "#E5BB78"
  alert: "#F1A091"
typography:
  display:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "21px"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Source Sans 3, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.48
  label:
    fontFamily: "Source Sans 3, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.04em"
rounded:
  micro: "2px"
  sm: "3px"
  md: "4px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  field-panel:
    backgroundColor: "{colors.dark-ground}"
    textColor: "{colors.dark-ink}"
    rounded: "{rounded.md}"
    padding: "16px"
  field-primary:
    backgroundColor: "{colors.action-forest}"
    textColor: "#FFFDF3"
    rounded: "{rounded.sm}"
    padding: "8px 11px"
    height: "48px"
  field-input:
    backgroundColor: "#0B1411"
    textColor: "{colors.dark-ink}"
    rounded: "{rounded.micro}"
    padding: "7px 9px"
    height: "40px"
  field-tag:
    backgroundColor: "#24352A"
    textColor: "#D7E5C9"
    rounded: "{rounded.micro}"
    padding: "3px 6px"
---

# Design System: Campus Bio-Pixels — Field Notes

## Overview

**Creative North Star: “The Field Journal”**

This system covers the Flora/Fauna dossier and Puppy Lab, the reading layer over the existing 3D campus. It keeps the wider campus HUD intact. Dark forest sheets make the science feel continuous with the campus at night; lichen ink, copper observations, ruled rows, and the Light/Dark switch make the field information easy to scan without turning it into a generic glass dashboard.

Specimen names read as natural-history titles; evidence and measurements read as plainly as a well-kept notebook. Documentary photography leads where it exists. The puppy’s reference, photo-based profile, care, and estimates stay visibly distinct from model telemetry and any health diagnosis.

**Key Characteristics:**
- Dark botanical reading sheets by default; visitor-controlled, persistent light mode.
- Literata display paired with self-hosted Source Sans 3 for working text.
- Ruled data rows, real reference photography, small square corners, restrained copper alerts.
- Existing campus HUD and 3D environment remain their own visual layer.

## Colors

The default is deep forest green with warm, legible field ink; lichen highlights active controls, copper marks observation, and a quiet paper palette is available on demand.

### Primary
- **Lichen highlight**: default active and selection color for the field surfaces.
- **Forest action**: primary actions such as opening the Lab and updating the measurement twin.
- **Observation copper**: small, specific emphasis for specimen notes.

### Secondary
- **Urgent care**: reserved for bite/scratch first aid and genuinely safety-critical content.

### Neutral
- **Night forest** and **deep sheet** form the dark panel and masthead surfaces.
- **Field ink** and **muted field ink** carry headings, copy, captions, and metadata.
- **Forest rule** separates rows without creating card noise.
- **Field paper** and **soft paper** form the optional light theme; **archive ink** is its reading color.

**The Evidence Before Accent Rule.** Color cannot substitute for labels or hierarchy. Copper and alert tones are reserved for specific meanings.

## Typography

**Display Font:** Literata (with Georgia, serif fallback)  
**Body Font:** Source Sans 3 (self-hosted; with sans-serif fallback)  
**Label/Mono Font:** Source Sans 3 for labels; Consolas only for model telemetry.

**Character:** Literata gives species names a considered natural-history voice. Source Sans 3 keeps descriptions, care guidance, and forms direct and readable; compact labels remain legible and never carry meaning alone.

### Hierarchy
- **Display**: specimen common name; the strongest typographic anchor in a dossier.
- **Title**: Puppy Lab title and major section heads.
- **Body**: description, habitat, ecological role, profile, care, and science; comfortable leading and line wrapping.
- **Label**: kind, field name, status, and specimen number; compact and readable at phone widths.

**The Name Leads Rule.** Use the organism’s name as its heading; do not add a decorative eyebrow above it.

## Layout

The dossier is one left-side reading sheet with the kind, specimen number, common/scientific names, Lab action, profile/photo where present, and ruled habitat/ecology facts. The Puppy Lab gives the animal the center stage between independently scrolling photo/profile and measurement/care/science sheets. At desktop, the sheets flank the model; narrower screens stack them; the shortest screens use explicit Photo/Profile and Measurements/Care tabs. Primary controls retain 48px targets, with forms and metadata kept visible rather than requiring hover.

Spacing follows a compact four/eight/twelve/sixteen-pixel rhythm, with larger separation before a new section. Panels scroll independently and leave the central specimen visible.

## Elevation & Depth

Field sheets are opaque, matte surfaces over the 3D scene. A broad, soft offset shadow separates them from the canvas; rules, tonal layers, and spacing carry hierarchy within each sheet. The Puppy Lab studio stays muted so the updated dog model holds the center.

### Shadow Vocabulary
- **Field sheet**: broad, soft shadow under the dossier/Lab panel to lift it from the campus or studio.
- **Control dock**: smaller shadow beneath camera and pose controls to keep them legible above the stage.

## Shapes

The form language is crisp: one-pixel dividers, two-to-four-pixel corners, squared metadata tags, and no pill-shaped content containers. Photo and panel edges are rectangular; buttons keep a small radius and visible border.

## Components

### Buttons
- **Primary**: forest-action fill with light text for the Lab entry and measurement update; full-size touch target with hover, active, and keyboard-focus states.
- **Secondary**: field-surface camera and pose controls with a clear border; selected state uses lichen.
- **Theme switch**: names the current field theme, persists the choice, and synchronizes the dossier and Lab.

### Chips
- **Style**: compact rectangular metadata tags on a subdued field tint; kind/status remain readable as text.

### Cards / Containers
- **Field panel**: opaque dark sheet by default, paper sheet in light mode, thin border, restrained shadow. Avoid nested card stacks.
- **Observation and care**: simple ruled groups; urgent care uses a tinted full-border treatment rather than a decorative stripe.

### Inputs / Fields
- **Style**: deep inset field in night mode, light inset field in paper mode, small corners, and units in visible labels.
- **Focus**: contrasting outline and visible ring. Invalid measurement values explain the accepted range.

### Navigation
- Camera views, pose clips, turntable, sound, and theme are grouped in the Lab control strip. Return to campus remains explicit; Escape remains a keyboard path. Short screens replace the two-sheet layout with labelled profile/details tabs.

### Signature Component
- **Measurement twin**: age and weight inputs update a labelled growth estimate and typical medium-size range. The estimate is textbook-style, never presented as a measured health record.

## Do's and Don'ts

### Do:
- **Do** default to dark botanical field sheets and honor the persistent Light/Dark choice.
- **Do** put the real photo and field evidence ahead of supporting model telemetry.
- **Do** separate measured inputs, rig facts, growth estimates, and vet-directed guidance.
- **Do** keep nature audio opt-in and credit the Commons recordings and licenses.

### Don't:
- **Don't** imply the hand-built dog is a scan or that estimates are a diagnosis.
- **Don't** present the generic dog bark as a recording of this puppy.
- **Don't** apply the field-sheet palette to the wider campus HUD as an incidental side effect.
- **Don't** use glass, neon gradients, emoji-as-icons, or ornamental card stacks in these reading surfaces.
