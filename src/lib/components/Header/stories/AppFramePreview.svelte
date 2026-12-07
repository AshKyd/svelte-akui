<script lang="ts">
  /**
   * Story-only model of the aknotes app frame (sidebar, list header with search, card grid and a note
   * pane sliding over it), wired for Window Controls Overlay the way an app should do it:
   *  - each layout region says which window corner it touches with `TitlebarRegion`;
   *  - every `Header` at the top of the window gets `titlebar`.
   * Put it inside `WindowFrameMock` to see it on each platform.
   */
  import Sidebar from "../../Sidebar/Sidebar.svelte";
  import Header from "../Header.svelte";
  import HeaderSearch from "../../HeaderSearch/HeaderSearch.svelte";
  import Button from "../../Button/Button.svelte";
  import Tree from "../../Tree/Tree.svelte";
  import type { TreeItemData } from "../../Tree/TreeItem.svelte";
  import TitlebarRegion from "../../TitlebarRegion/TitlebarRegion.svelte";
  import LayoutAdaptivePane from "../../LayoutAdaptivePane/LayoutAdaptivePane.svelte";
  import type { SurfaceStyle } from "../../../utils/surface.js";

  interface Props {
    /** Whether the sidebar is open. */
    sidebarOpen?: boolean;
    /** Whether the header search takeover is open. */
    searchOpen?: boolean;
    /** Whether a note is open in the pane over the list. */
    editorOpen?: boolean;
    /** Whether the open note covers the whole window (focus mode). */
    focusNote?: boolean;
    /** Whether the header shows the spinning sync button. */
    syncing?: boolean;
  }

  let {
    sidebarOpen = $bindable(true),
    searchOpen = $bindable(false),
    editorOpen = $bindable(false),
    focusNote = false,
    syncing = true,
  }: Props = $props();

  /** Below this width the app switches to its mobile layout (modal sidebar, fewer actions). */
  const MOBILE_BREAKPOINT = 768;
  const TRANSPARENT_SURFACE: SurfaceStyle = {
    background: "transparent",
    borderColour: "transparent",
  };

  let frameWidth = $state(1024);
  const isMobile = $derived(frameWidth < MOBILE_BREAKPOINT);

  /** The sidebar takes the top-left corner only while it is an open, in-flow (desktop) sidebar. */
  const sidebarCoversLeftCorner = $derived(!isMobile && sidebarOpen);

  const labels: TreeItemData[] = [
    { id: "all", label: "All Notes", icon: "journal-bookmark" },
    { id: "council", label: "Parish council", icon: "tag" },
    { id: "garden", label: "Mushroom garden", icon: "tag" },
    { id: "spells", label: "Kitchen spells", icon: "tag" },
    { id: "bin", label: "Bin", icon: "trash3" },
  ];

  const notes = [
    {
      title: "Hedge-trimming rota",
      body: "Bramblewick has the north hedge again. Remind him the hedge bites back on Thursdays.",
    },
    {
      title: "Toadstool census",
      body: "Forty-two counted. Three were gnomes in hats. Recount after tea.",
    },
    {
      title: "Cauldron descaling",
      body: "Lemon, vinegar and a firm word. Do not use the dragon.",
    },
    {
      title: "Lantern festival stalls",
      body: "Moth-proof bunting ordered. The candle witch wants the corner spot, as ever.",
    },
    {
      title: "Bread for the bridge troll",
      body: "Sourdough on Mondays, rye on market day. He has opinions about seeds.",
    },
    {
      title: "Library overdue notices",
      body: "Grimoire of Mild Inconveniences, 300 years late. Fine waived, again.",
    },
  ];
</script>

<div
  class="app-frame-preview"
  class:is-searching={searchOpen}
  bind:clientWidth={frameWidth}
>
  <!-- The sidebar always touches the left edge. The main column always touches the right edge, and
       the left edge only when the desktop sidebar is closed. -->
  <TitlebarRegion left>
    <Sidebar
      title="Note a day"
      icon="journal-bookmark"
      titlebar
      mode={isMobile ? "modal" : "dismissible"}
      surface={isMobile ? undefined : TRANSPARENT_SURFACE}
      bind:isOpen={sidebarOpen}
    >
      {#snippet content()}
        <div class="sidebar-tree">
          <Tree items={labels} size="large" />
        </div>
      {/snippet}
      {#snippet footer()}
        <div class="sidebar-footer">
          <span class="sync-note">Synced a moment ago</span>
          <Button
            variant="ghost"
            icon="gear"
            iconPosition="only"
            aria-label="Settings"
          />
        </div>
      {/snippet}
    </Sidebar>
  </TitlebarRegion>

  <TitlebarRegion left={!sidebarCoversLeftCorner} right>
    <div class="main-column">
      <LayoutAdaptivePane
        baseRouteId="list"
        currentRouteId={editorOpen ? "note" : "list"}
        hideNestedWhenEmpty
        paneMode="over"
        focusNested={focusNote}
        surface={TRANSPARENT_SURFACE}
        onDismiss={() => (editorOpen = false)}
      >
        {#snippet mainPane()}
          <div class="list-pane">
            <div class="main-header-wrapper">
              <Header
                titlebar
                pinned={false}
                surface={TRANSPARENT_SURFACE}
                onclick={() => (searchOpen = true)}
              >
                {#snippet navigation()}
                  {#if isMobile || !sidebarOpen}
                    <Button
                      variant="ghost"
                      icon="list"
                      iconPosition="only"
                      aria-label="Toggle Sidebar"
                      onclick={() => (sidebarOpen = !sidebarOpen)}
                    />
                  {/if}
                {/snippet}
                {#snippet title()}
                  <span>All Notes</span>
                {/snippet}
                {#snippet actions()}
                  {#if syncing}
                    <Button
                      variant="ghost"
                      icon="arrow-repeat"
                      iconPosition="only"
                      aria-label="Syncing"
                      class="preview-spin"
                    />
                  {/if}
                  <Button
                    variant="ghost"
                    icon="search"
                    iconPosition="only"
                    aria-label="Search notes"
                    onclick={() => (searchOpen = true)}
                  />
                  {#if !isMobile}
                    <Button
                      variant="ghost"
                      icon="journal-check"
                      iconPosition="only"
                      aria-label="Create task list"
                    />
                    <Button
                      variant="ghost"
                      icon="pencil"
                      iconPosition="only"
                      aria-label="Create drawing"
                    />
                    <Button
                      variant="ghost"
                      icon="plus"
                      iconPosition="only"
                      aria-label="Add note"
                    />
                  {/if}
                {/snippet}
              </Header>

              <HeaderSearch
                bind:isSearching={searchOpen}
                surface={TRANSPARENT_SURFACE}
                placeholder="Filter notes..."
              />
            </div>

            <div class="card-grid">
              {#each notes as note (note.title)}
                <button
                  type="button"
                  class="note-card"
                  onclick={() => (editorOpen = true)}
                >
                  <strong>{note.title}</strong>
                  <span>{note.body}</span>
                </button>
              {/each}
            </div>
          </div>
        {/snippet}

        {#snippet nestedPane()}
          <!-- LayoutAdaptivePane resets the left inset here: the pane starts at the split, not the window edge. -->
          <div class="editor-pane">
            <Header titlebar pinned={false} surface={TRANSPARENT_SURFACE}>
              {#snippet navigation()}
                <Button
                  variant="ghost"
                  icon="arrow-left"
                  iconPosition="only"
                  aria-label="Close note"
                  onclick={() => (editorOpen = false)}
                />
              {/snippet}
              {#snippet actions()}
                <Button
                  variant="ghost"
                  icon="pin-angle"
                  iconPosition="only"
                  aria-label="Pin"
                />
                <Button
                  variant="ghost"
                  icon="palette"
                  iconPosition="only"
                  aria-label="Background"
                />
                <Button
                  variant="ghost"
                  icon="three-dots-vertical"
                  iconPosition="only"
                  aria-label="More"
                />
              {/snippet}
            </Header>
            <div class="editor-body">
              <h1>Hedge-trimming rota</h1>
              <p>
                Bramblewick has the north hedge again. Remind him the hedge
                bites back on Thursdays, and that the council will not cover
                another pair of gloves.
              </p>
            </div>
          </div>
        {/snippet}
      </LayoutAdaptivePane>
    </div>
  </TitlebarRegion>
</div>

<style>
  .app-frame-preview {
    display: flex;
    height: 100%;
    width: 100%;
    overflow: hidden;
    background: var(--akui-bg);
  }

  /* The real sidebar is 100dvh tall; inside the mock window it must fit the window instead. */
  .app-frame-preview :global(.akui-sidebar) {
    height: 100%;
  }

  .main-column {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .list-pane {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .main-header-wrapper {
    position: relative;
  }

  /* Same as the app: the takeover bar is translucent, so the header's own controls hide under it. */
  .is-searching .main-header-wrapper :global(.akui-header > *) {
    visibility: hidden;
  }

  .card-grid {
    flex: 1;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    align-content: start;
    gap: var(--akui-space-m);
    padding: var(--akui-space-m);
  }

  .note-card {
    display: flex;
    flex-direction: column;
    gap: var(--akui-space-xs);
    text-align: left;
    font: inherit;
    color: inherit;
    padding: var(--akui-space-m);
    border: 1px solid var(--akui-border-input);
    border-radius: 8px;
    background: var(--akui-bg-secondary);
    cursor: pointer;
  }

  .note-card span {
    color: var(--akui-fg-secondary);
    font-size: 0.875rem;
  }

  .sidebar-tree {
    padding: var(--akui-space-s);
  }

  .sidebar-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .sync-note {
    font-size: 0.8rem;
    color: var(--akui-fg-secondary);
  }

  .editor-pane {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .editor-body {
    padding: 0 var(--akui-space-l);
  }

  .editor-body h1 {
    font-size: 1.5rem;
  }

  .app-frame-preview :global(.preview-spin .akui-icon),
  .app-frame-preview :global(.preview-spin svg) {
    animation: preview-spin 1.2s linear infinite;
  }

  @keyframes preview-spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
