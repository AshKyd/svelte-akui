<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import Header from "./Header.svelte";
  import Button from "../Button/Button.svelte";
  import WindowFrameMock from "./stories/WindowFrameMock.svelte";
  import TitlebarRegion from "../TitlebarRegion/TitlebarRegion.svelte";

  const { Story } = defineMeta({
    title: "Components/Header",
    tags: ["autodocs"],
    parameters: {
      layout: "fullscreen",
    },
  });
</script>

{#snippet navigationSnippet()}
  <Button variant="ghost" icon="list" iconPosition="only" aria-label="Menu" />
{/snippet}

{#snippet titleSnippet()}
  <span style="font-weight: 600;">My Application</span>
{/snippet}

{#snippet actionsSnippet()}
  <Button variant="ghost" icon="search" iconPosition="only" />
  <Button variant="ghost" icon="gear" iconPosition="only" />
{/snippet}

<Story name="Standard">
  <Header
    navigation={navigationSnippet}
    title={titleSnippet}
    actions={actionsSnippet}
  />
</Story>

<Story name="Frosted over Background">
  <div
    style="height: 12rem; overflow-y: auto; background: linear-gradient(135deg, #f6a6c1, #8ec5fc 50%, #c3a6f6);"
  >
    <Header
      navigation={navigationSnippet}
      title={titleSnippet}
      actions={actionsSnippet}
      surface={{
        background: "rgb(255 255 255 / 0.35)",
        backdropFilter: "blur(12px) saturate(1.4)",
        foreground: "#1a1a1a",
      }}
    />
    <div style="height: 24rem; padding: 1rem; color: #1a1a1a;">
      Scrolling content sits under the header.
    </div>
  </div>
</Story>

<Story name="Title Only">
  <Header title={titleSnippet} />
</Story>

<Story name="Title and Actions">
  <Header title={titleSnippet} actions={actionsSnippet} />
</Story>

<!-- `titlebar` under a simulated Window Controls Overlay. The full app frame on every platform is in
     Patterns/Window Controls Overlay. -->
<Story name="Title Bar: Windows">
  {#snippet children()}
    <WindowFrameMock platform="windows" height="10rem" showDragRegions>
      <!-- A header spanning the whole window touches both top corners. -->
      <TitlebarRegion left right>
        <Header
          titlebar
          pinned={false}
          navigation={navigationSnippet}
          title={titleSnippet}
          actions={actionsSnippet}
        />
      </TitlebarRegion>
    </WindowFrameMock>
  {/snippet}
</Story>

<Story name="Title Bar: macOS">
  {#snippet children()}
    <WindowFrameMock platform="macos" height="10rem" showDragRegions>
      <TitlebarRegion left right>
        <Header
          titlebar
          pinned={false}
          navigation={navigationSnippet}
          title={titleSnippet}
          actions={actionsSnippet}
        />
      </TitlebarRegion>
    </WindowFrameMock>
  {/snippet}
</Story>
