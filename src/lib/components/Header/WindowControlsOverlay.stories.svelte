<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";

  // No `component`: each story renders the mock window and app frame itself.
  const { Story } = defineMeta({
    title: "Patterns/Window Controls Overlay",
    parameters: {
      layout: "fullscreen",
      docs: {
        description: {
          component:
            "An installed desktop app with Window Controls Overlay has no browser title bar: the window controls float over the page and the app's headers act as the title bar. These stories fake the overlay with `WindowFrameMock` (Storybook can't turn on the real one) around a model of the aknotes app frame.",
        },
      },
    },
    argTypes: {
      platform: {
        control: "inline-radio",
        options: ["browser", "standalone", "windows", "macos", "linux"],
      },
      width: { control: "text" },
      sidebarOpen: { control: "boolean" },
      searchOpen: { control: "boolean" },
      editorOpen: { control: "boolean" },
      focusNote: { control: "boolean" },
      showDragRegions: { control: "boolean" },
    },
  });
</script>

<script lang="ts">
  import WindowFrameMock, {
    type WindowPlatform,
  } from "./stories/WindowFrameMock.svelte";
  import AppFramePreview from "./stories/AppFramePreview.svelte";
  import TitlebarRegion from "../TitlebarRegion/TitlebarRegion.svelte";
  import Settings from "../Settings/Settings.svelte";
  import LayoutFocusShell from "../LayoutFocusShell/LayoutFocusShell.svelte";
  import Button from "../Button/Button.svelte";
  import TextInput from "../Input/Text/TextInput.svelte";
  import Field from "../Input/Field/Field.svelte";
</script>

{#snippet appFrame(
  platform: WindowPlatform,
  {
    sidebarOpen = true,
    searchOpen = false,
    editorOpen = false,
    focusNote = false,
    width = "100%",
    showDragRegions = false,
  } = {},
)}
  <WindowFrameMock {platform} {width} {showDragRegions}>
    <AppFramePreview {sidebarOpen} {searchOpen} {editorOpen} {focusNote} />
  </WindowFrameMock>
{/snippet}

{#snippet hedgerowSettings()}
  <p>Hedge trimming reminders arrive on the first frosty morning.</p>
{/snippet}

{#snippet lanternSettings()}
  <p>Lanterns dim themselves at ten, by order of the parish council.</p>
{/snippet}

{#snippet settingsFrame(platform: WindowPlatform, width = "100%")}
  <WindowFrameMock {platform} {width} showDragRegions>
    <!-- Settings fills the main column here, so it touches both corners. -->
    <TitlebarRegion left right>
      <Settings
        titlebar
        size="large"
        selectedId="hedgerow"
        sections={[
          {
            id: "hedgerow",
            label: "Hedgerow",
            icon: "tree",
            children: hedgerowSettings,
          },
          {
            id: "lanterns",
            label: "Lanterns",
            icon: "lightbulb",
            children: lanternSettings,
          },
        ]}
      />
    </TitlebarRegion>
  </WindowFrameMock>
{/snippet}

<Story
  name="Playground"
  args={{
    platform: "windows",
    width: "100%",
    sidebarOpen: true,
    searchOpen: false,
    editorOpen: false,
    focusNote: false,
    showDragRegions: false,
  }}
>
  {#snippet template(args)}
    {@render appFrame(args.platform as WindowPlatform, args)}
  {/snippet}
</Story>

<!-- What the app looks like today, for comparison. -->
<Story name="Browser Tab">
  {#snippet children()}
    {@render appFrame("browser")}
  {/snippet}
</Story>

<Story name="Installed, Standard Title Bar">
  {#snippet children()}
    {@render appFrame("standalone")}
  {/snippet}
</Story>

<Story name="Windows: Sidebar Open">
  {#snippet children()}
    {@render appFrame("windows")}
  {/snippet}
</Story>

<Story name="Windows: Sidebar Closed">
  {#snippet children()}
    {@render appFrame("windows", { sidebarOpen: false })}
  {/snippet}
</Story>

<Story name="Windows: Search Open">
  {#snippet children()}
    {@render appFrame("windows", { searchOpen: true })}
  {/snippet}
</Story>

<Story name="Windows: Note Open">
  {#snippet children()}
    {@render appFrame("windows", { editorOpen: true })}
  {/snippet}
</Story>

<Story name="macOS: Sidebar Open">
  {#snippet children()}
    {@render appFrame("macos")}
  {/snippet}
</Story>

<Story name="macOS: Sidebar Closed">
  {#snippet children()}
    {@render appFrame("macos", { sidebarOpen: false })}
  {/snippet}
</Story>

<Story name="macOS: Search Open">
  {#snippet children()}
    {@render appFrame("macos", { sidebarOpen: false, searchOpen: true })}
  {/snippet}
</Story>

<Story name="Linux: Sidebar Open">
  {#snippet children()}
    {@render appFrame("linux")}
  {/snippet}
</Story>

<Story name="Narrow Window (Windows)">
  {#snippet children()}
    {@render appFrame("windows", { width: "600px", sidebarOpen: false })}
  {/snippet}
</Story>

<Story name="Narrow Window (macOS)">
  {#snippet children()}
    {@render appFrame("macos", { width: "600px", sidebarOpen: false })}
  {/snippet}
</Story>

<Story name="Drag Regions (Windows)">
  {#snippet children()}
    {@render appFrame("windows", { showDragRegions: true })}
  {/snippet}
</Story>

<Story name="Drag Regions (macOS, Note Open)">
  {#snippet children()}
    {@render appFrame("macos", {
      sidebarOpen: false,
      editorOpen: true,
      showDragRegions: true,
    })}
  {/snippet}
</Story>

<Story name="Windows: Note in Focus Mode">
  {#snippet children()}
    {@render appFrame("windows", {
      editorOpen: true,
      focusNote: true,
      showDragRegions: true,
    })}
  {/snippet}
</Story>

<Story name="macOS: Note in Focus Mode">
  {#snippet children()}
    {@render appFrame("macos", { editorOpen: true, focusNote: true })}
  {/snippet}
</Story>

<Story name="Windows: Settings">
  {#snippet children()}
    {@render settingsFrame("windows")}
  {/snippet}
</Story>

<Story name="macOS: Settings">
  {#snippet children()}
    {@render settingsFrame("macos")}
  {/snippet}
</Story>

<Story name="macOS: Settings (Narrow)">
  {#snippet children()}
    {@render settingsFrame("macos", "600px")}
  {/snippet}
</Story>

<!-- A page with no Header: LayoutFocusShell's built-in TitlebarDragStrip is what moves the window,
     and its back button drops below the traffic lights. -->
<Story name="macOS: Focus Shell (Sign-in)">
  {#snippet children()}
    <WindowFrameMock platform="macos" showDragRegions height="520px">
      <LayoutFocusShell contained viewState="login" backTo="#">
        <div class="sign-in-mock">
          <h2>Welcome back to the Willowmere Ledger</h2>
          <Field label="Familiar's name">
            <TextInput placeholder="Sir Pounce" />
          </Field>
          <Button variant="accent">Open the ledger</Button>
        </div>
      </LayoutFocusShell>
    </WindowFrameMock>
  {/snippet}
</Story>

<Story name="Windows: Focus Shell (Sign-in)">
  {#snippet children()}
    <WindowFrameMock platform="windows" showDragRegions height="520px">
      <LayoutFocusShell contained viewState="login" backTo="#">
        <div class="sign-in-mock">
          <h2>The Mossbank Lending Library</h2>
          <Field label="Library card number">
            <TextInput placeholder="0007-TOAD" />
          </Field>
          <Button variant="accent">Borrow a grimoire</Button>
        </div>
      </LayoutFocusShell>
    </WindowFrameMock>
  {/snippet}
</Story>

<style>
  .sign-in-mock {
    display: flex;
    flex-direction: column;
    gap: var(--akui-space-m);
    padding: var(--akui-space-l);
  }
</style>
