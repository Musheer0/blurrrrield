# Design guide

Dark, dotted canvas with one loud lime action. The user's images supply the colour; the interface stays quiet.

## Colour

Use shadcn tokens only, never raw hex in components.

| Role | Classes |
| --- | --- |
| Page and dialog | `bg-background text-foreground` |
| Primary action | `bg-primary text-primary-foreground` |
| Pills, icon buttons | `bg-secondary text-secondary-foreground`, hover `bg-accent` |
| Fields, drop areas | `bg-muted` |
| Muted text | `text-muted-foreground` |
| Borders | `border-border`, dashed `border-input` |
| Focus | `ring-ring`, `border-ring` |
| Error | `text-destructive` |

Theme values for `globals.css` (replace these variables in `.dark`):

```css
.dark {
  --background: #131517;
  --foreground: #ffffff;
  --primary: #e4ff1a;
  --primary-foreground: #000000;
  --secondary: #2a2c2e;
  --secondary-foreground: #ffffff;
  --muted: #1f2123;
  --muted-foreground: #8b8d8f;
  --accent: #3a3c3e;
  --accent-foreground: #ffffff;
  --border: rgb(255 255 255 / 10%);
  --input: rgb(255 255 255 / 20%);
  --ring: #e4ff1a;
  --destructive: #f87171;
}
```

Dot grid (30px on pages, 24px in dialogs):

```
bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-[length:30px_30px]
```

## Type

| Use | Classes |
| --- | --- |
| Headline | `text-3xl sm:text-4xl font-extrabold uppercase leading-tight tracking-tight` |
| Dialog title | `text-2xl font-extrabold uppercase leading-tight tracking-tight` |
| Body | `text-lg text-muted-foreground` |
| Button | `font-semibold` |
| Hint | `text-xs` |

Headlines are two lines: the first white, the second `text-muted-foreground`. Everything else uses sentence case, except the feature pill.

## Shape and depth

- Pills and icon buttons: `rounded-full`
- Inputs: `rounded-xl`, height `h-11`
- Buttons and drop areas: `rounded-2xl`
- Dialogs: `rounded-3xl`
- Carousel images: square corners
- Glow for the focused item: `shadow-[0_0_80px_color-mix(in_oklab,var(--foreground)_18%,transparent)]` (12% on dialogs)

## Components

**Primary button.** One per screen, with a plus icon for upload actions.

```
rounded-2xl border-b-4 border-b-[color-mix(in_oklab,var(--primary),black_35%)] bg-primary text-primary-foreground font-semibold hover:brightness-105
```

**Drop area.** `border border-dashed border-input bg-muted`, turning the border `border-ring` on hover and focus.

**Carousel.** Centre image at full size with glow. Side images at `scale-[0.8] brightness-75`, offset by 75%.

## Layout

Centre everything in one column: images, controls, pill, headline, description, action. Gaps are larger between groups (`mt-10`) than within them (`mt-4`).

## Motion and access

- Move only in response to the user. Carousel transitions take 500ms.
- Respect `motion-reduce`.
- Give icon-only buttons an `aria-label` and keep a visible focus state.

## Writing

Say what the button does ("Upload face"). In empty states, tell the user what to add and why.