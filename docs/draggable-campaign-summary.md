# Draggable campaign summary

The Creative Studio campaign summary can be repositioned on desktop when it would otherwise obscure nearby status panels.

## Behavior

- The summary header is the only drag handle and uses Pointer Events for mouse, pen, and touch input.
- Buttons, inputs, links, and other interactive descendants never start a drag.
- Movement uses `translate3d` and is scheduled with `requestAnimationFrame`.
- The panel is clamped to a 12-pixel viewport margin and below the sticky site navigation.
- Arrow keys move the focused handle by 12 pixels; Shift plus an arrow moves it by 36 pixels.
- Reset position returns the panel to its original right-rail location and announces the reset through a polite live region.
- The clamped desktop position is stored in `sessionStorage`, so it survives refresh only in the current browser tab.
- Resize events clamp the current position again. At 1100 pixels and below, dragging, transforms, the grip, and reset control are disabled and the card remains in normal document flow.

The implementation does not change campaign data, form validation, mock generation, experimental Radeon behavior, or backend APIs.
