<script lang="ts">
  /**
   * A transparent strip across the top of the window that drags it, for pages with no title bar
   * `Header` (sign-in, landing) in an installed app with Window Controls Overlay. Without it, those
   * pages have nothing to grab. It sits between the window controls and is as tall as they are, from
   * the `--akui-wco-*` tokens, so it is 0px tall (and does nothing) outside the overlay.
   */
  interface Props {
    /** Additional CSS classes for the strip. */
    class?: string;
  }

  let { class: className = "" }: Props = $props();
</script>

<div class="akui-titlebar-drag-strip {className}" aria-hidden="true"></div>

<style>
  .akui-titlebar-drag-strip {
    position: fixed;
    top: 0;
    left: var(--akui-wco-inset-left, 0px);
    right: var(--akui-wco-inset-right, 0px);
    height: var(--akui-wco-height, 0px);
    z-index: 1000;
    /* The OS handles drag regions before the page sees the pointer; outside the overlay the strip
       must never catch clicks meant for the content under it. */
    pointer-events: none;
  }

  @media (display-mode: window-controls-overlay) {
    .akui-titlebar-drag-strip {
      -webkit-app-region: drag;
      app-region: drag;
    }
  }
</style>
