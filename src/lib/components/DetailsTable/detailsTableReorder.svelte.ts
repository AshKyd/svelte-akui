import {
  reorderTargetIndex,
  siblingShift,
  startReorderDragFromRects,
} from "../../utils/reorderDrag.js";

/** What `DetailsTable`'s `onreorder` receives when a row is dropped in a new place. */
export interface DetailsTableReorderEvent<T> {
  /** The row that moved. */
  row: T;
  /** Its index among `rows` before the move. */
  from: number;
  /** Its index among `rows` after the move. */
  to: number;
  /** The loaded rows, in their order before the move. */
  rows: T[];
}

interface DetailsTableReorderOptions<T> {
  /** Whether dragging is on: `onreorder` is set and the rows aren't sorted. */
  enabled: boolean;
  /** Rows in the order they are shown. */
  rows: T[];
  rowKey: (row: T) => string;
  rowHeight: number;
  /** The table's scroll area, scrolled while dragging near its edges. */
  scroller: HTMLElement | null;
  /** Name of a row for the screen reader announcement. */
  rowLabel: (row: T) => string;
  onreorder?: (event: DetailsTableReorderEvent<T>) => void;
}

/** A mouse or pen press becomes a drag once it moves this far; less is a click. */
const DRAG_THRESHOLD_PX = 5;
/** Touch needs a long press, so a plain swipe still scrolls the table. */
const LONG_PRESS_MS = 400;
/** A finger that moves further than this during the long press is scrolling, not dragging. */
const TOUCH_SLOP_PX = 10;
/** Presses on these do their own job and never start a drag (same list as row clicks). */
const INTERACTIVE_SELECTOR =
  "button, a, input, select, textarea, [data-no-row-click]";

interface DetailsTableDragState {
  key: string;
  index: number;
  offsetY: number;
  slot: number;
  shiftY: number;
}

/**
 * Drag-to-reorder state for a `DetailsTable`. Works like `TreeReorder`, with one difference: rows
 * are windowed, so most aren't in the DOM to be measured. Every row is the same height, so their
 * rectangles are worked out (`index * rowHeight`) instead, and the table draws a ghost copy of the
 * dragged row that stays rendered even when autoscroll moves its own row out of the window.
 *
 * The table's `rows` are never changed here. On drop `onreorder` is called once and the consumer
 * reorders its data.
 */
export class DetailsTableReorder<T> {
  /** The drag in progress, or null. */
  drag = $state.raw<DetailsTableDragState | null>(null);

  /** Latest keyboard move, worded for a screen reader. Shown in a live region by the table. */
  announcement = $state("");

  #options: () => DetailsTableReorderOptions<T>;

  constructor(options: () => DetailsTableReorderOptions<T>) {
    this.#options = options;
  }

  /** Whether rows can be dragged. Off unless the consumer passes `onreorder` and isn't sorting. */
  get enabled(): boolean {
    return this.#options().enabled;
  }

  /**
   * Called from a row's `pointerdown`. The whole row is the drag target, so a press has to be told
   * apart from a click (select) and a swipe (scroll):
   * - Mouse and pen: the drag starts once the pointer moves `DRAG_THRESHOLD_PX`. Less is a click.
   * - Touch: the drag starts after a `LONG_PRESS_MS` press that stays within `TOUCH_SLOP_PX`.
   *   Moving sooner is a scroll, which the browser cancels the press for anyway.
   * The original `pointerdown` starts the drag, so the row stays under the pointer from there.
   */
  press(row: T, event: PointerEvent) {
    if (!this.enabled || event.button !== 0 || !event.isPrimary) return;
    if ((event.target as HTMLElement).closest(INTERACTIVE_SELECTOR)) return;

    const { clientX: startX, clientY: startY, pointerId } = event;
    const isTouch = event.pointerType === "touch";
    let longPressTimer: ReturnType<typeof setTimeout> | undefined;

    const stopWaiting = () => {
      clearTimeout(longPressTimer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stopWaiting);
      window.removeEventListener("pointercancel", stopWaiting);
    };
    const begin = () => {
      stopWaiting();
      this.#start(row, event);
    };
    function onMove(moveEvent: PointerEvent) {
      if (moveEvent.pointerId !== pointerId) return;
      const distance = Math.hypot(
        moveEvent.clientX - startX,
        moveEvent.clientY - startY,
      );
      if (isTouch) {
        if (distance > TOUCH_SLOP_PX) stopWaiting();
        return;
      }
      if (distance >= DRAG_THRESHOLD_PX) begin();
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stopWaiting);
    window.addEventListener("pointercancel", stopWaiting);
    if (isTouch) longPressTimer = setTimeout(begin, LONG_PRESS_MS);
  }

  #start(row: T, event: PointerEvent) {
    const { rows, rowKey, rowHeight, scroller, onreorder } = this.#options();
    const index = rows.indexOf(row);
    if (index < 0) return;

    const key = rowKey(row);
    // Rows are a fixed height, so every row's place is known without rendering it.
    const rects = rows.map((_, rowIndex) => ({
      top: rowIndex * rowHeight,
      bottom: (rowIndex + 1) * rowHeight,
    }));

    // The row allows touch panning so swipes scroll. Once a touch drag has started, block the pan
    // and the long-press menu, or the browser scrolls the table and cancels the drag.
    const blockTouchDefault = (touchEvent: Event) =>
      touchEvent.preventDefault();
    const releaseTouch = () => {
      window.removeEventListener("touchmove", blockTouchDefault);
      window.removeEventListener("contextmenu", blockTouchDefault);
    };
    if (event.pointerType === "touch") {
      window.addEventListener("touchmove", blockTouchDefault, {
        passive: false,
      });
      window.addEventListener("contextmenu", blockTouchDefault);
      navigator.vibrate?.(10);
    }

    const started = startReorderDragFromRects({
      rects,
      index,
      scrollContainer: scroller,
      event,
      isActive: () => this.drag !== null,
      onUpdate: (update) => (this.drag = { key, index, ...update }),
      onEnd: (result) => {
        releaseTouch();
        this.drag = null;
        const to = result ? reorderTargetIndex(index, result.slot) : null;
        if (to !== null) onreorder?.({ row, from: index, to, rows });
      },
    });
    if (!started) releaseTouch();
  }

  /**
   * Moves a row one place up or down from the keyboard (Alt + arrow keys on the table).
   *
   * @returns the row's new index, or null when it is already first or last.
   */
  moveBy(row: T, delta: -1 | 1): number | null {
    const { rows, rowLabel, onreorder } = this.#options();
    if (!this.enabled) return null;
    const from = rows.indexOf(row);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= rows.length) return null;

    onreorder?.({ row, from, to, rows });
    this.announcement = `Moved ${rowLabel(row)} to position ${to + 1} of ${rows.length}`;
    return to;
  }

  /** How far a rendered row slides aside while another is dragged past it, in px. */
  shiftFor(index: number): number {
    const { drag } = this;
    if (!drag || drag.index === index) return 0;
    return siblingShift({
      siblingIndex: index,
      index: drag.index,
      slot: drag.slot,
      shiftY: drag.shiftY,
    });
  }
}
