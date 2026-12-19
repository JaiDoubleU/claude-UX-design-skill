# Alert Dialog — Ingenium

The confirmation modal for sensitive or destructive actions. It stops the user, states what is about
to happen, and asks for an explicit yes or no. Built on the shadcn/ui `AlertDialog`; use it as-is and
do not invent per-page variants.

Component and class conventions come from [`shadcn/SKILL.md`](shadcn/SKILL.md) and
[`shadcn/rules/composition.md`](shadcn/rules/composition.md). Colors come from the tokens in
[`token-reference.md`](token-reference.md).

---

## When to Use

- The action is **destructive and irreversible** (delete, remove, discard, revoke, disconnect).
- The action is **sensitive enough to need confirmation** before it runs (publish to everyone, send,
  overwrite, change who has access, spend money).
- Do **not** use it for routine or reversible actions. If the action can be undone, run it and offer
  **Undo** in a toast. Confirmation on everything teaches users to click through every dialog.
- Do **not** use it when the user must enter or choose something. That is a `Dialog` with a form
  (see the table in `shadcn/rules/composition.md`).
- Do **not** use it to show information or an error. Use an `Alert` or a toast.
- Never open one alert dialog from another.

---

## The Problem This Design Solves

Users dismiss confirmation dialogs by reflex, without reading them. The structure below is built to
break that reflex. Each rule has a job; do not drop one to save space.

| Part | Job |
|------|-----|
| Short question in a large header | Adds a split second of thought, so the user pauses long enough to read the body |
| Body that names the situation | Tells the user exactly what will happen |
| Body that ends in a question whose natural answer is the right-hand button | Makes the choice a deliberate "yes", not a reflex click |
| Negative left, affirmative right | Matches the order the question is answered in |
| Labels that repeat the launching word | Links the dialog to the click that opened it |

---

## Anatomy

```
┌───────────────────────────────────────────────────────┐
│ Are you sure?                          (header, large)│
│                                                       │
│ This will delete 3 items and cannot be undone.        │
│ Are you sure you want to delete?                      │
│                                                       │
│                  [ No, Take Me Back ]  [ Yes, Delete ]│
└───────────────────────────────────────────────────────┘
        negative action (left)         affirmative (right)
```

| Part | Component | Notes |
|------|-----------|-------|
| Trigger | `AlertDialogTrigger` | The button that opens the dialog. Its label sets the vocabulary for the whole dialog |
| Container | `AlertDialogContent` | Centered, modal, with a backdrop. Do not add `z-*` classes (see `shadcn/rules/styling.md`) |
| Header | `AlertDialogHeader` + `AlertDialogTitle` | A short, thought-provoking question in **large text** |
| Body | `AlertDialogDescription` | Brief explanation of the situation, then a short confirming question |
| Footer | `AlertDialogFooter` | Exactly two buttons: negative (left), affirmative (right) |
| Negative button | `AlertDialogCancel` | `outline` variant (the shadcn default) |
| Affirmative button | `AlertDialogAction` | `destructive` variant for destructive actions, `primary` for sensitive non-destructive ones |

---

## Content Rules

### Header

- Ask a **short, thought-provoking question**, for example "Are you sure?".
- Set it in **large text**: `text-2xl font-semibold`, the same size as a page title. Put this in the
  generated `AlertDialogTitle` in `@/components/ui/alert-dialog.tsx`, not in a `className` on each use,
  so every alert dialog matches.
- Keep it to a few words. It is a pause, not a message. The explanation belongs in the body.

### Body

1. **Explain the situation** in one or two short sentences: what will happen and, for destructive
   actions, that it cannot be undone.
2. **The question comes last.** The body ends with a short question phrased so that the right-most button is
   its natural answer. Do not put the question first and trail off with an explanation after it.
   "Are you sure you want to delete?" is answered by "Yes, Delete".
3. **State the count** of what is affected: "This will delete **N items** and cannot be undone." N is the
   number of selected items. Use the singular for one ("This will delete 1 item and cannot be undone.").

### Footer

- Two buttons, one negative and one affirmative, both answering the question in the body.
- **Negative on the left, affirmative on the right.** The affirmative action is always right-most.
- On narrow screens the footer stacks. Keep the stock `AlertDialogFooter` behavior and do not reorder it.

### Link the action to the dialog

Reuse the word on the launching button in the dialog. The user clicked "Delete", so the dialog says
"delete", never "remove", "discard" or "confirm". Use the same verb in the body and on the
affirmative button.

Keep the **affirmative label** a verb phrase that names the outcome ("Yes, Delete"). Do not use
"OK", "Confirm" or "Continue".

Keep the **negative label** a clear way back ("No, Take Me Back"). Do not use "Cancel" alone when the
action is destructive. The user should feel they are safely returning, not abandoning something.

---

## Reference Example

| Element | Text |
|---------|------|
| Launching button | Delete Selected Items |
| Header | Are you sure? |
| Body | This will delete N items and cannot be undone. Are you sure you want to delete? |
| Negative button (left) | No, Take Me Back |
| Affirmative button (right) | Yes, Delete |

Where **N** is the number of selected items ("This will delete 3 items and cannot be undone." for three,
"This will delete 1 item and cannot be undone." for one). The explanation always comes first and the
question is always the last sentence. Never write "Are you sure...? This cannot be undone.": the question
must be the last thing the user reads before the buttons.

---

## Canonical Markup

```tsx
<AlertDialog>
  <AlertDialogTrigger render={<Button variant="outline" />}>
    <Trash2 /> Delete Selected Items
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
      <AlertDialogDescription>
        This will delete {count} {count === 1 ? "item" : "items"} and cannot be
        undone. Are you sure you want to delete?
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>No, Take Me Back</AlertDialogCancel>
      <AlertDialogAction variant="destructive" onClick={onDelete}>
        Yes, Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

- Install with `npx shadcn@latest add alert-dialog`, then apply the title size above to the generated file.
- Ingenium's real app uses the **Base UI** build of shadcn. `AlertDialogAction` is a plain `Button`, so it
  takes `variant` and `onClick` directly, and **it does not close the dialog**. `AlertDialogCancel` is the
  close control. Close the dialog yourself after the action runs (see Async actions). Never restyle with
  utility classes.
- **Stock shadcn `destructive` is a soft tint** (`bg-destructive/10 text-destructive`), which reads
  weaker than the outline button beside it. Change the `destructive` variant in
  `@/components/ui/button.tsx` once to a solid fill, as you do for `primary` (see `page-header.md`):
  `bg-destructive text-destructive-foreground hover:bg-destructive/90`. Do not restyle it per use.
- Custom triggers use the Base UI `render` prop, not `asChild`. If you find a Radix project, see
  [`shadcn/rules/base-vs-radix.md`](shadcn/rules/base-vs-radix.md) for the `asChild` form.
- Icons inside buttons take no size classes (see `lucide-icons.md`).
- Do not use `AlertDialogAction` for anything that must stay open while it works. See Loading below.

---

## Buttons and Color

| Action type | Affirmative variant | Why |
|-------------|--------------------|-----|
| Destructive and irreversible | `destructive` | `--destructive` fill with `--destructive-foreground` text |
| Sensitive but not destructive (publish, send, overwrite) | `primary` | The page's primary action color, as on the page header |

- Text on `--destructive` is always `--destructive-foreground`: white in light mode, near-black in dark
  mode. Never use `--foreground` or `--background` there (see `token-reference.md`).
- The negative button is always `outline`, so it reads as the safe, quieter choice next to the
  affirmative button.
- Never make the negative button the visually dominant one on a destructive dialog, and never color
  both buttons the same.
- The trigger is not destructive-red by default. Use `outline` or `ghost` for it, and reserve the red
  fill for the final confirmation.

---

## Accessibility

The shadcn `AlertDialog` is built on the ARIA `alertdialog` pattern. Keep what it gives you.

- **Title and description are required.** `AlertDialogTitle` names the dialog and
  `AlertDialogDescription` describes it. Without both, screen readers announce nothing useful.
- **The title alone is vague.** "Are you sure?" says nothing without context, so the description must
  carry the specifics and must always be present. Do not hide it with `sr-only`.
- **Focus starts on the negative button** (`AlertDialogCancel`). This is the safe default: pressing
  Enter straight away cancels. Do not move initial focus to the destructive action. Base UI focuses the
  first focusable element, and Cancel comes first in the footer. If you put anything focusable above it,
  point the popup's `initialFocus` at the Cancel button.
- **Focus is trapped** inside the dialog and returns to the trigger when it closes. If the trigger is
  removed by the action (the deleted row), move focus to a sensible neighbour such as the list heading.
- **Escape cancels.** It is the same as the negative button.
- **Clicking the backdrop does not dismiss it.** This is built in. Do not override it. A stray click
  must never count as a decision.
- **No close "X" button.** The two footer buttons are the only exits.
- Every text and button color must meet WCAG 2.2 AA in light and dark (see `token-reference.md`).
- Respect `prefers-reduced-motion` for the open and close animation (the shadcn default does).

---

## States

| State | Behavior |
|-------|----------|
| Default | Focus on the negative button |
| Pending (action running) | Keep the dialog open. Disable both buttons and show a spinner in the affirmative button. See "Button has no isPending or isLoading prop" in `shadcn/rules/composition.md`. Close on success |
| Error | Keep the dialog open, leave the buttons usable and show the error in an `Alert` above the footer. Do not close and then show a toast |
| Success | Close the dialog and confirm with a toast. Offer Undo only if the action truly can be undone |

### Async actions

`AlertDialogAction` does not close the dialog on Base UI, so every action is "manual close", which suits
async work. Always control the dialog with `open` / `onOpenChange` state:

- Run the action in `onClick`, then call `setOpen(false)` on success. Do nothing on failure, so the dialog
  stays open for a retry.
- While pending, ignore Escape and backdrop dismissal (return early from `onOpenChange` when `pending`),
  and disable both buttons.
- Show the spinner with composition (`Spinner` with `data-icon="inline-start"`), never an `isPending` prop.
- Put the error in an `Alert` (`role="alert"`) above the footer so it is announced. Re-enable both buttons
  so the user can retry or go back. Leave the selection unchanged.
- Add `aria-busy` to the dialog content while pending.

---

## Do and Don't

| Do | Don't |
|----|-------|
| Ask a short question in a large header | Put the explanation in the header |
| Reuse the launching word in the body and on the button | Switch to a synonym ("Remove" in the dialog for "Delete" on the trigger) |
| Put the negative action left and the affirmative right | Swap the order, or add a third button |
| Put the explanation first and the question last | Put the question first and trail off with an explanation |
| State the count of selected items ("This will delete 3 items...") | Say "this item" or leave the count out when a bulk selection is open |
| Label buttons with the outcome ("Yes, Delete") | Use "OK", "Yes" or "Confirm" |
| Reserve the dialog for sensitive or irreversible actions | Confirm routine actions |
| Offer Undo for reversible actions instead | Add a dialog to every delete |
| Keep it to a header, one short body and two buttons | Add forms, checkboxes, links or long text |

---

## Checklist

- [ ] The action is irreversible or sensitive enough to justify a dialog
- [ ] Header is a short question in large text
- [ ] Body explains the situation, then ends in a short question
- [ ] The body and the affirmative button use the same verb as the launching button
- [ ] Negative button is on the left, affirmative on the right
- [ ] Negative is `outline`; affirmative is `destructive` (or `primary` if not destructive)
- [ ] Title and description are present; focus starts on the negative button
- [ ] Pending, error and success states are handled
- [ ] Contrast passes AA in light and dark
