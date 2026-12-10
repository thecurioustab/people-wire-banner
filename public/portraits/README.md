# Profile pictures go here

One image per person: square, about 600×600 px, PNG or WebP, head and shoulders, with the shoulders touching the bottom edge. A transparent background looks best (see `tools/cutout.py`).

Then point the person's `portrait` at it in `src/team.ts`:

```ts
portrait: `${BASE}portraits/your-name.webp`,
```

The images in this folder are demo placeholders. Replace them with your own.
