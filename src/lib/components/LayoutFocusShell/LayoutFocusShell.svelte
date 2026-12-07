<script lang="ts">
  import { type Snippet, untrack } from "svelte";
  import { fade } from "svelte/transition";
  import { cubicOut } from "svelte/easing";
  import Icon from "../Icon/Icon.svelte";
  import Loader from "../Loader/Loader.svelte";
  import TitlebarDragStrip from "../TitlebarDragStrip/TitlebarDragStrip.svelte";
  import { Glow } from "../Glow/index.js";
  import { reducedMotion, motion } from "../../hooks/reducedMotion.svelte.js";

  interface Props {
    /** Desktop background image URL */
    backgroundImage?: string;
    /** Dark mode desktop background image URL */
    darkBackgroundImage?: string;
    /** Mobile background image URL (falls back to backgroundImage) */
    mobileBackgroundImage?: string;
    /** Dark mode mobile background image URL */
    darkMobileBackgroundImage?: string;
    /** Minimum pixels to reserve above the panel on mobile viewports (default: 120) */
    mobileReservePixels?: number;
    /** Loading state: slides form out to the left and runs a spinner */
    loading?: boolean;
    /** Optional URL for the back button */
    backTo?: string;
    /** Key representing the current view state (e.g. 'login', 'register'). Triggers slide animations. */
    viewState?: string;
    /** Physical direction the slide animation should flow (default: 'up') */
    slideDirection?: "left" | "right" | "up" | "down" | "none";
    /** Animation timing customization */
    transitionParams?: {
      duration?: number;
      delay?: number;
    };
    /** Fill the parent element (100% width and height) instead of the viewport. */
    contained?: boolean;
    /** Child content (form, buttons, etc.) */
    children: Snippet;
  }

  let {
    backgroundImage,
    darkBackgroundImage,
    mobileBackgroundImage,
    darkMobileBackgroundImage,
    mobileReservePixels = 120,
    loading = false,
    backTo,
    viewState = "login",
    slideDirection = "up",
    transitionParams = {},
    contained = false,
    children,
  }: Props = $props();

  import { getTheme } from "../../hooks/theme.svelte.js";

  let measuredHeight = $state(0);
  let isTransitioning = $state(false);
  let wrapperEl = $state<HTMLDivElement>();
  let currentHeight = $state<string>("auto");

  // JS Preloader logic for background image
  const theme = getTheme();
  const isDark = $derived(theme.current === "dark");

  let isMobile = $state(false);
  let visualViewportHeight = $state<string>("100dvh");

  // Adjust wrapper height to match the visual viewport (handles mobile keyboard overlays)
  $effect(() => {
    // A contained shell sizes to its parent, so the viewport height is irrelevant.
    if (typeof window === "undefined" || contained) return;

    const handleViewportChange = () => {
      if (window.visualViewport) {
        visualViewportHeight = `${window.visualViewport.height}px`;
      }
    };

    window.visualViewport?.addEventListener("resize", handleViewportChange);
    window.visualViewport?.addEventListener("scroll", handleViewportChange);
    window.addEventListener("resize", handleViewportChange);

    handleViewportChange();

    return () => {
      window.visualViewport?.removeEventListener(
        "resize",
        handleViewportChange,
      );
      window.visualViewport?.removeEventListener(
        "scroll",
        handleViewportChange,
      );
      window.removeEventListener("resize", handleViewportChange);
    };
  });

  let oldHeight = 0;

  // Capture the current height before the DOM updates to the new viewState
  $effect.pre(() => {
    void viewState;
    if (wrapperEl) {
      oldHeight = wrapperEl.getBoundingClientRect().height;
    }
  });

  // Apply the height transition after the DOM has updated
  $effect(() => {
    void viewState;
    if (wrapperEl && oldHeight > 0) {
      wrapperEl.style.height = `${oldHeight}px`;

      // Force layout reflow
      void wrapperEl.offsetHeight;

      const targetHeight = untrack(() => measuredHeight);
      if (targetHeight) {
        currentHeight = `${targetHeight}px`;
        wrapperEl.style.height = `${targetHeight}px`;
      }
    }
  });
  let bgLoaded = $state(false);

  const currentBgUrl = $derived.by(() => {
    if (isMobile) {
      if (isDark) {
        return (
          darkMobileBackgroundImage ||
          darkBackgroundImage ||
          mobileBackgroundImage ||
          backgroundImage
        );
      }
      return mobileBackgroundImage || backgroundImage;
    } else {
      if (isDark) {
        return darkBackgroundImage || backgroundImage;
      }
      return backgroundImage;
    }
  });

  $effect(() => {
    if (currentBgUrl) {
      bgLoaded = false;
    }
  });

  $effect(() => {
    if (typeof window === "undefined") return;

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    isMobile = mobileQuery.matches;
    const handleMobileChange = (e: MediaQueryListEvent) => {
      isMobile = e.matches;
    };
    mobileQuery.addEventListener("change", handleMobileChange);

    return () => {
      mobileQuery.removeEventListener("change", handleMobileChange);
    };
  });

  function slideTransition(
    node: HTMLElement,
    { direction = "up", type = "in", duration = 300, delay = 0 } = {},
  ) {
    // The shared store, not the media query, so the settings toggle applies here too.
    if (reducedMotion.value || direction === "none") {
      return {
        delay,
        duration,
        easing: cubicOut,
        css: (t: number) => `opacity: ${t};`,
      };
    }

    let x = "";
    let y = "";

    if (direction === "left") {
      x = type === "in" ? "100%" : "-100%";
    } else if (direction === "right") {
      x = type === "in" ? "-100%" : "100%";
    } else if (direction === "up") {
      y = type === "in" ? "100%" : "100%";
    } else if (direction === "down") {
      y = type === "in" ? "-100%" : "-100%";
    }

    return {
      delay,
      duration,
      easing: cubicOut,
      css: (t: number, u: number) => {
        const currentX = x ? `calc(${u} * ${x})` : "0px";
        const currentY = y ? `calc(${u} * ${y})` : "0px";
        return `
					transform: translate3d(${currentX}, ${currentY}, 0);
				`;
      },
    };
  }
</script>

<div
  class="akui-layout-focus-shell"
  class:akui-layout-focus-shell--contained={contained}
  style="--mobile-reserve: {mobileReservePixels}px; --viewport-height: {visualViewportHeight};"
>
  {#if currentBgUrl}
    <img
      src={currentBgUrl}
      alt=""
      class="akui-layout-focus-shell__bg-img"
      class:akui-layout-focus-shell__bg-img--loaded={bgLoaded}
      onload={() => {
        bgLoaded = true;
      }}
    />
  {/if}

  <!-- These pages have no title bar Header, so this is what drags an installed Window Controls Overlay window. -->
  <TitlebarDragStrip />

  {#if backTo}
    <a
      href={backTo}
      class="akui-layout-focus-shell__back-btn"
      aria-label="Go back"
    >
      <Icon name="arrow-left" size={20} />
    </a>
  {/if}

  {#if viewState && viewState !== "blank"}
    <div
      class="akui-layout-focus-shell__panel"
      transition:fade={motion({ duration: 250, easing: cubicOut })}
    >
      <Glow />

      <div class="akui-layout-focus-shell__form-wrapper">
        <div
          bind:this={wrapperEl}
          class="akui-layout-focus-shell__panel-content-wrapper"
          class:akui-layout-focus-shell__panel-content-wrapper--animating={isTransitioning}
          style="
						--current-height: {currentHeight};
						--height-duration: {transitionParams.duration ?? 300}ms;
					"
        >
          {#key viewState}
            <div
              class="akui-layout-focus-shell__step-content"
              bind:clientHeight={measuredHeight}
              class:akui-layout-focus-shell__step-content--loading={loading}
              class:akui-layout-focus-shell__step-content--no-transition={isTransitioning}
              in:slideTransition={{
                direction: slideDirection,
                type: "in",
                duration: transitionParams.duration ?? 300,
                delay: transitionParams.delay ?? 0,
              }}
              out:slideTransition={{
                direction: slideDirection,
                type: "out",
                duration: transitionParams.duration ?? 250,
                delay: transitionParams.delay ?? 0,
              }}
              onintrostart={() => {
                isTransitioning = true;
              }}
              onintroend={() => {
                setTimeout(() => {
                  isTransitioning = false;
                  currentHeight = "auto";
                  if (wrapperEl) wrapperEl.style.height = "";
                }, 50);
              }}
              onoutrostart={() => {
                isTransitioning = true;
              }}
            >
              {@render children()}
            </div>
          {/key}
        </div>

        {#if loading}
          <div
            class="akui-layout-focus-shell__loading-overlay"
            transition:fade={motion({ duration: 200 })}
          >
            <Loader size="2rem" />
          </div>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .akui-layout-focus-shell {
    position: relative;
    height: var(--viewport-height, 100dvh);
    min-height: var(--viewport-height, 100dvh);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    box-sizing: border-box;
    background-color: var(--akui-bg-secondary);
    overflow: hidden;
  }

  .akui-layout-focus-shell--contained {
    width: 100%;
    height: 100%;
    min-height: 0;
  }

  .akui-layout-focus-shell--contained .akui-layout-focus-shell__back-btn {
    position: absolute;
  }

  .akui-layout-focus-shell__bg-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    z-index: 0;
    opacity: 0;
    transition: opacity 1s cubic-bezier(0.4, 0, 0.2, 1);
    pointer-events: none;
  }

  .akui-layout-focus-shell__bg-img--loaded {
    opacity: 1;
  }

  .akui-layout-focus-shell__panel {
    position: relative;
    /* auto (not hidden) so a panel taller than the shell scrolls internally instead of
		   being clipped - overflow != visible also keeps the flex item's automatic min-height
		   at 0, letting it shrink to fit the shell rather than pushing past it uncontrolled. */
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
    background-color: var(--akui-bg);
    border: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow:
      0 12px 40px rgba(0, 0, 0, 0.08),
      0 2px 8px rgba(0, 0, 0, 0.04);
    transition:
      background-color var(--akui-transition-theme),
      border-color var(--akui-transition-theme),
      box-shadow var(--akui-transition-theme);
    box-sizing: border-box;
  }

  :global([data-theme="dark"]) .akui-layout-focus-shell__panel {
    border-color: rgba(255, 255, 255, 0.05);
    box-shadow:
      0 12px 40px rgba(0, 0, 0, 0.35),
      0 2px 8px rgba(0, 0, 0, 0.15);
  }

  /* The `--akui-wco-*` terms move it clear of the window controls in a Window Controls Overlay app
     (the macOS controls sit right where it would be). They are 0 everywhere else. */
  .akui-layout-focus-shell__back-btn {
    position: fixed;
    top: calc(24px + var(--akui-wco-height, 0px));
    left: calc(24px + var(--akui-wco-inset-left, 0px));
    z-index: 100;
    color: var(--akui-fg-secondary);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: var(--akui-radius-m);
    background-color: var(--akui-bg);
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: var(--akui-shadow-s, 0 2px 8px rgba(0, 0, 0, 0.08));
    transition:
      background-color 0.15s ease,
      color 0.15s ease,
      border-color 0.15s ease,
      box-shadow 0.15s ease;
  }

  :global([data-theme="dark"]) .akui-layout-focus-shell__back-btn {
    border-color: rgba(255, 255, 255, 0.05);
  }

  .akui-layout-focus-shell__back-btn:hover {
    background-color: var(--akui-bg-hover);
    color: var(--akui-fg);
  }

  .akui-layout-focus-shell__back-btn:focus-visible {
    outline: 2px solid var(--akui-bg-accent);
    outline-offset: 2px;
  }

  .akui-layout-focus-shell__form-wrapper {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .akui-layout-focus-shell__panel-content-wrapper {
    position: relative;
    width: 100%;
    height: var(--current-height, auto);
    transition: height var(--height-duration, 300ms)
      cubic-bezier(0.4, 0, 0.2, 1);
    /* Visible at rest so focus rings on content near the edges aren't clipped; only
		   hidden while a step transition is actually animating (height change + slide),
		   which needs the clip to mask the outgoing/incoming content. */
    overflow: visible;
  }

  .akui-layout-focus-shell__panel-content-wrapper--animating {
    overflow: hidden;
  }

  .akui-layout-focus-shell__step-content {
    width: 100%;
    box-sizing: border-box;
    will-change: transform;
    transform: translate3d(0, 0, 0);
    transition:
      transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
      opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    opacity: 1;
  }

  .akui-layout-focus-shell__step-content--no-transition {
    transition: none !important;
  }

  .akui-layout-focus-shell__step-content:not(:last-child) {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    pointer-events: none;
  }

  .akui-layout-focus-shell__step-content--loading {
    transform: translateX(-50px);
    opacity: 0;
    pointer-events: none;
  }

  /* Steps cross-fade in place (the JS slide is already swapped for a fade); no sliding or height animation. */
  :global(html[data-reduced-motion="true"])
    .akui-layout-focus-shell__panel-content-wrapper {
    transition: none;
  }

  :global(html[data-reduced-motion="true"])
    .akui-layout-focus-shell__step-content {
    transition: opacity 0.12s ease;
  }

  :global(html[data-reduced-motion="true"])
    .akui-layout-focus-shell__step-content--loading {
    transform: none;
  }

  .akui-layout-focus-shell__loading-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 5;
    background-color: transparent;
  }

  @media (max-width: 767px) {
    .akui-layout-focus-shell {
      justify-content: flex-end;
      padding-top: var(--mobile-reserve);
      overflow-y: auto;
    }

    .akui-layout-focus-shell__panel {
      width: 100%;
      border-radius: 36px 36px 0 0;
      border-bottom: none;
      border-left: none;
      border-right: none;
      padding: 40px 24px 32px 24px;
    }

    .akui-layout-focus-shell__back-btn {
      top: calc(12px + var(--akui-wco-height, 0px));
      left: calc(12px + var(--akui-wco-inset-left, 0px));
    }
  }

  @media (min-width: 768px) {
    .akui-layout-focus-shell {
      padding: 40px;
      overflow-y: auto;
    }

    .akui-layout-focus-shell__panel {
      width: 440px;
      border-radius: 32px;
      box-shadow: var(--akui-shadow-l, 0 10px 30px rgba(0, 0, 0, 0.15));
      padding: 48px;
    }
  }
</style>
