# shadcn/ui Token Map — PolicyMatch

Source of truth: [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)

When scaffolding the client, set CSS variables in `client/src/index.css` to these values (light mode default). Dark mode vars included for completeness; **v1 ships light mode**.

## Core shadcn ↔ design system

| shadcn CSS variable | Design token | Hex |
|---------------------|--------------|-----|
| `--background` | light.background | `#FAFAFA` |
| `--foreground` | light.on-background | `#09090B` |
| `--card` | light.surface-bright | `#FFFFFF` |
| `--card-foreground` | light.on-surface | `#09090B` |
| `--popover` | light.surface-bright | `#FFFFFF` |
| `--popover-foreground` | light.on-surface | `#09090B` |
| `--primary` | light.primary (Zinc-900) | `#18181B` |
| `--primary-foreground` | light.on-primary | `#FFFFFF` |
| `--secondary` | light.secondary-container | `#FFE4E6` |
| `--secondary-foreground` | light.on-secondary-container | `#881337` |
| `--muted` | light.surface-container-low | `#F4F4F5` |
| `--muted-foreground` | light.on-surface-variant | `#52525B` |
| `--accent` | light.secondary (Crimson-Rose CTAs) | `#BE123C` |
| `--accent-foreground` | light.on-secondary | `#FFFFFF` |
| `--destructive` | light.error | `#DC2626` |
| `--destructive-foreground` | light.on-error | `#FFFFFF` |
| `--border` | light.outline-variant | `#E4E4E7` |
| `--input` | light.outline-variant | `#E4E4E7` |
| `--ring` | light.secondary | `#BE123C` |
| `--radius` | rounded.DEFAULT | `8px` |

## Extra app tokens (not default shadcn)

Add under `:root` as custom properties:

```css
--insurance-surface: #ffe4e6;
--on-insurance-surface: #9f1239;
--govt-surface: #fef3c7;
--on-govt-surface: #78350f;
--tertiary: #b45309;
--on-tertiary: #ffffff;
--tertiary-container: #fef3c7;
--on-tertiary-container: #78350f;
--success: #15803d;
--success-container: #dcfce7;
--surface-dim: #e4e4e7;
```

## Button roles

| Intent | Use |
|--------|-----|
| Structural / default primary | `variant="default"` → Zinc-900 `--primary` |
| Conversion CTA | Custom `variant` or class using `--accent` Crimson-Rose (`button-accent`) |
| Gov / verify highlight | Tertiary Saffron-Amber classes |
| Secondary / quiet | `variant="outline"` or `secondary` |

## Typography (Tailwind / CSS)

| Role | Font |
|------|------|
| Display / headlines | Plus Jakarta Sans |
| Body / controls / tables | DM Sans |
| Mono (IDs, codes) | JetBrains Mono |

Load via Google Fonts in `index.html`. **Never use Inter.**

## Radius scale

| Token | Value | Use |
|-------|-------|-----|
| `--radius-sm` | 6px | badges, inputs, buttons |
| `--radius` | 8px | cards, tables |
| `--radius-md` | 12px | modals, chat |
| `--radius-lg` | 16px | large panels |
| `full` | 9999px | filter chips, meters |

## Motion

- State change: `120ms ease-out`
- Enter: `200ms cubic-bezier(0.2, 0, 0, 1)`
- Exit: `150ms cubic-bezier(0.3, 0, 1, 1)`

## Hard bans (from design system)

- No blue, dull green, purple AI gradients, neon glow, emoji
- No `bg-blue-*` / generic gray utility as brand color
- Cards only for interactive results
- Landing hero: brand + one headline + one sentence + two CTAs only
