<script lang="ts">
  /**
   * Marks a layout region (sidebar, main column) as touching the top-left and/or top-right corner of
   * the window, so title bar `Header`s inside it keep clear of the Window Controls Overlay controls in
   * that corner. It sets `--akui-titlebar-inset-start` / `-end` from the `--akui-wco-*` tokens; both are
   * 0 outside the overlay. Left and right are physical because the controls sit on physical sides.
   * It renders `display: contents`, so it never changes layout.
   */
  import type { Snippet } from "svelte";

  interface Props {
    /** The region touches the window's top-left corner (macOS controls). */
    left?: boolean;
    /** The region touches the window's top-right corner (Windows and Linux controls). */
    right?: boolean;
    children?: Snippet;
    /** Additional CSS classes for the wrapper. */
    class?: string;
  }

  let {
    left = false,
    right = false,
    children,
    class: className = "",
  }: Props = $props();
</script>

<div
  class="akui-titlebar-region {className}"
  style:--akui-titlebar-inset-start={left
    ? "var(--akui-wco-inset-left)"
    : "0px"}
  style:--akui-titlebar-inset-end={right
    ? "var(--akui-wco-inset-right)"
    : "0px"}
>
  {@render children?.()}
</div>

<style>
  .akui-titlebar-region {
    display: contents;
  }
</style>
