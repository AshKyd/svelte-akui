<script module lang="ts">
  /** Where the page runs: a browser tab, an installed app with a normal title bar, or an installed app with Window Controls Overlay on each desktop OS. */
  export type WindowPlatform =
    "browser" | "standalone" | "windows" | "macos" | "linux";

  /**
   * Rough size of the overlay's window controls per OS, as Chromium reports them through
   * `env(titlebar-area-*)`. Only the overlay platforms are listed: the others have no overlay.
   */
  const OVERLAY_CONTROLS: Partial<
    Record<WindowPlatform, { left: number; right: number; height: number }>
  > = {
    windows: { left: 0, right: 138, height: 33 },
    macos: { left: 78, right: 0, height: 33 },
    linux: { left: 0, right: 100, height: 33 },
  };
</script>

<script lang="ts">
  /**
   * Story-only fake window, to preview title bar layouts without installing the app. Storybook can't
   * turn on real Window Controls Overlay, so for the overlay platforms this draws mock controls over
   * the top of the content and sets the `--akui-wco-*` tokens to their size, just as `env()` would.
   * It is a containing block for `position: fixed`, so modal sidebars and `TitlebarDragStrip` stay
   * inside it.
   */
  import type { Snippet } from "svelte";

  interface Props {
    platform?: WindowPlatform;
    /** CSS width of the window, e.g. "100%" or "640px" to see the narrow layout. */
    width?: string;
    /** CSS height of the window. */
    height?: string;
    /** Text in the browser address bar or the standard title bar. */
    windowTitle?: string;
    /** Hatches the draggable title bar areas and outlines the controls inside them that stay clickable. */
    showDragRegions?: boolean;
    children?: Snippet;
  }

  let {
    platform = "windows",
    width = "100%",
    height = "560px",
    windowTitle = "Note a day",
    showDragRegions = false,
    children,
  }: Props = $props();

  const overlay = $derived(OVERLAY_CONTROLS[platform]);

  const tokenStyle = $derived(
    overlay
      ? `--akui-wco-inset-left: ${overlay.left}px; --akui-wco-inset-right: ${overlay.right}px; --akui-wco-height: ${overlay.height}px;`
      : "--akui-wco-inset-left: 0px; --akui-wco-inset-right: 0px; --akui-wco-height: 0px;",
  );
</script>

<div class="window-mock-stage">
  <div
    class="window-mock platform-{platform}"
    class:show-drag-regions={showDragRegions}
    style:width
    style:height
  >
    <!-- Chrome above the page: what WCO takes away. -->
    {#if platform === "browser"}
      <div class="browser-bar">
        <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="address">notea.day/app</span>
      </div>
    {:else if platform === "standalone"}
      <div class="standard-title-bar">
        <span class="standard-title">{windowTitle}</span>
        {@render windowsControls()}
      </div>
    {/if}

    <div class="window-page" style={tokenStyle}>
      {@render children?.()}

      {#if overlay}
        <!-- The overlay's controls float above the page, like the real ones. -->
        <div
          class="overlay-controls"
          class:on-left={overlay.left > 0}
          style:width="{overlay.left || overlay.right}px"
          style:height="{overlay.height}px"
          aria-hidden="true"
        >
          {#if platform === "macos"}
            <span class="traffic-lights"><i></i><i></i><i></i></span>
          {:else if platform === "linux"}
            <span class="linux-controls"><i>–</i><i>□</i><i>✕</i></span>
          {:else}
            {@render windowsControls()}
          {/if}
        </div>
      {/if}
    </div>
  </div>
</div>

{#snippet windowsControls()}
  <span class="windows-controls" aria-hidden="true">
    <i>─</i><i>☐</i><i class="close">✕</i>
  </span>
{/snippet}

<style>
  .window-mock-stage {
    padding: var(--akui-space-l, 1.5rem);
    background: color-mix(in oklch, var(--akui-fg) 8%, var(--akui-bg));
    min-height: 100%;
    box-sizing: border-box;
  }

  .window-mock {
    display: flex;
    flex-direction: column;
    max-width: 100%;
    margin: 0 auto;
    border: 1px solid var(--akui-border-input);
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 12px 40px rgb(0 0 0 / 0.25);
    background: var(--akui-bg);
    color: var(--akui-fg);
  }

  .window-page {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    /* A containing block for `position: fixed` descendants (modal sidebar, drag strip). */
    transform: translateZ(0);
  }

  /* --- Chrome that WCO removes ------------------------------------------ */
  .browser-bar,
  .standard-title-bar {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-shrink: 0;
    font-size: 0.75rem;
    background: var(--akui-bg-secondary);
    border-bottom: 1px solid var(--akui-border-input);
  }

  .browser-bar {
    height: 40px;
    padding: 0 0.75rem;
  }

  .address {
    flex: 1;
    max-width: 28rem;
    padding: 0.3rem 0.75rem;
    border-radius: 999px;
    background: var(--akui-bg);
    color: var(--akui-fg-secondary);
  }

  .dots {
    display: flex;
    gap: 6px;
  }

  .dots i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--akui-border-input);
  }

  .standard-title-bar {
    height: 33px;
    padding-left: 0.75rem;
    justify-content: space-between;
  }

  .standard-title {
    color: var(--akui-fg-secondary);
  }

  /* --- Mock overlay controls -------------------------------------------- */
  .overlay-controls {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    pointer-events: none;
  }

  .overlay-controls.on-left {
    left: 0;
    right: auto;
    justify-content: flex-start;
  }

  .windows-controls,
  .linux-controls {
    display: flex;
    height: 100%;
  }

  .windows-controls i,
  .linux-controls i {
    display: flex;
    align-items: center;
    justify-content: center;
    font-style: normal;
    font-size: 0.7rem;
  }

  .windows-controls i {
    width: 46px;
    height: 100%;
  }

  .windows-controls i.close {
    background: color-mix(in oklch, #e81123 15%, transparent);
  }

  .linux-controls {
    align-items: center;
    gap: 8px;
    padding-right: 10px;
  }

  .linux-controls i {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: color-mix(in oklch, var(--akui-fg) 10%, transparent);
  }

  .traffic-lights {
    display: flex;
    gap: 8px;
    padding-left: 13px;
  }

  .traffic-lights i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
  }

  .traffic-lights i:nth-child(1) {
    background: #ff5f57;
  }
  .traffic-lights i:nth-child(2) {
    background: #febc2e;
  }
  .traffic-lights i:nth-child(3) {
    background: #28c840;
  }

  /* --- Drag region preview ----------------------------------------------
     Mirrors the `app-region` rules in Header and TitlebarDragStrip, which only apply under real WCO. */
  .show-drag-regions :global(.akui-header.titlebar),
  .show-drag-regions :global(.akui-titlebar-drag-strip) {
    background-image: repeating-linear-gradient(
      -45deg,
      color-mix(in oklch, var(--akui-bg-accent) 18%, transparent) 0 6px,
      transparent 6px 12px
    );
  }

  .show-drag-regions
    :global(
      .akui-header.titlebar :is(button, a, input, [role="button"], [tabindex])
    ),
  .show-drag-regions :global(.akui-header-search) {
    outline: 2px solid var(--akui-color-success-solid, #28c840);
    outline-offset: -2px;
  }
</style>
