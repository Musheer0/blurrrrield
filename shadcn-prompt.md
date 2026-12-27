Restyle the shadcn/ui components in components/ui to match my theme.

First read design.md (the source of truth), globals.css, components.json
and every file in components/ui. Note whether they use Base UI or Radix.

Theme
- Dark canvas (bg-background) with lime (bg-primary) for the main action
  and focus states.
- Use only shadcn tokens (primary, secondary, muted, accent, card, popover,
  border, input, ring, destructive). No hex values or white/black classes
  in components.
- Put the .dark variables from design.md in globals.css. Fill in any missing
  ones (card, popover and their foregrounds) to match. Tell me if the app
  doesn't apply the .dark class globally.

Components
- Button: rounded-2xl, font-semibold. The default variant gets a 4px bottom
  border in a darker primary and presses down on click. Keep the other
  variants quiet.
- Input, Textarea, Select: rounded-xl, h-11, bg-muted, lime focus ring.
- Dialog, AlertDialog: rounded-3xl, border-border, soft glow, uppercase
  extrabold title, centred header.
- Popover, Dropdown, Tooltip: bg-popover, border-border, rounded-xl.
- Card: bg-card, rounded-2xl, border-border.
- Badge: rounded-full, bg-secondary.
- Skeleton: bg-muted.

Rules
- Change styling only. Keep props, variant names, exports and behaviour.
- Keep visible focus states, disabled states and motion-reduce support.
- Don't add dependencies or new components.
- Remove per-screen class overrides that the new defaults make redundant.

Work one component at a time. At the end, list the files you changed and
anything you couldn't match, then run the type check and build.