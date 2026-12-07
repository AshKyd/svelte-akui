<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";

  // No `component`: each story renders the regions inside a mock window itself.
  const { Story } = defineMeta({
    title: "Components/TitlebarRegion",
    tags: ["autodocs"],
    parameters: { layout: "fullscreen" },
  });
</script>

<script lang="ts">
  import TitlebarRegion from "./TitlebarRegion.svelte";
  import Header from "../Header/Header.svelte";
  import Button from "../Button/Button.svelte";
  import WindowFrameMock, {
    type WindowPlatform,
  } from "../Header/stories/WindowFrameMock.svelte";
</script>

{#snippet twoRegions(platform: WindowPlatform)}
  <WindowFrameMock {platform} height="12rem" showDragRegions>
    <div class="split">
      <!-- The left region touches the top-left corner only. -->
      <TitlebarRegion left>
        <div class="left-pane">
          <Header titlebar pinned={false}>
            {#snippet title()}Snail Post{/snippet}
          </Header>
        </div>
      </TitlebarRegion>
      <!-- The right region touches the top-right corner only. -->
      <TitlebarRegion right>
        <div class="right-pane">
          <Header titlebar pinned={false}>
            {#snippet title()}Parcels for the mill{/snippet}
            {#snippet actions()}
              <Button
                variant="ghost"
                icon="envelope"
                iconPosition="only"
                aria-label="New letter"
              />
            {/snippet}
          </Header>
        </div>
      </TitlebarRegion>
    </div>
  </WindowFrameMock>
{/snippet}

<Story name="Two Regions: Windows">
  {#snippet children()}
    {@render twoRegions("windows")}
  {/snippet}
</Story>

<Story name="Two Regions: macOS">
  {#snippet children()}
    {@render twoRegions("macos")}
  {/snippet}
</Story>

<style>
  .split {
    display: flex;
    height: 100%;
  }

  .left-pane {
    flex: 0 0 14rem;
    border-right: 1px solid var(--akui-border-input);
  }

  .right-pane {
    flex: 1;
    min-width: 0;
  }
</style>
