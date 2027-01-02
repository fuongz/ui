// All UI text lives here.
const plural = new Intl.PluralRules("en");

export const t = {
  site: "phake",
  skip: "Skip to content",
  nav: {
    label: "Main",
    theme: "Theme",
    // Begins with the word shown, and is not the switch's "Theme: …".
    themeName: "Theme tokens",
    installation: "Installation",
  },
  github: {
    name: "GitHub",
    starred: (count: number, shown: string) =>
      `GitHub, ${shown} ${plural.select(count) === "one" ? "star" : "stars"}`,
  },
  // The site's ⌘K palette.
  search: {
    name: "Search",
    loading: "Loading search…",
    description: "Find a component or a page.",
    placeholder: "Search components and pages…",
    actionsPlaceholder: "Search actions…",
    results: "Results",
    empty: "No results. Try another word.",
    hasActions: "Has actions: press the right arrow key",
    actions: "Actions",
    back: "Back",
    close: "Close",
    pages: "Pages",
    home: "Home",
    themeWords: ["tokens", "colors"],
    settings: "More",
    theme: { system: "System theme", light: "Light theme", dark: "Dark theme" },
    current: "Current",
    use: "Use",
    open: "Open",
    copy: "Copy install command",
    copyFailed: "Couldn’t copy. The command is selected, so copy it by hand.",
    githubWords: ["source", "code", "repository"],
    loadFailed: "Search didn’t load. Try again or reload the page.",
  },
  themeToggle: {
    label: (mode?: "system" | "light" | "dark") =>
      mode
        ? `Theme: ${{ system: "System", light: "Light", dark: "Dark" }[mode]}`
        : "Theme",
  },
  footer: {
    label: "Footer",
    license: "MIT license",
    // Reads "Made with love by fuongz"; a heart is drawn before `love`.
    madeWith: "Made with",
    love: "love",
    by: "by",
    author: "fuongz",
  },
  code: "code",
  copy: {
    action: "Copy",
    // Beside a diff.
    fixed: "Copy fixed",
    done: "Copied",
    failed: "Failed",
    command: "install command",
    packages: "package command",
    preview: "preview code",
    doneMessage: (what: string) => `Copied ${what}.`,
    failedMessage: "Couldn’t copy. The code is selected, so copy it by hand.",
  },
  collapse: {
    more: (lines: number) => `Show all ${lines} lines`,
    less: "Show less",
    // Ends the button's name for a screen reader.
    of: (what: string) => `of ${what}`,
  },
  home: {
    title: "phake · Components that feel good to press",
    description:
      "Components that feel good to press. Made for shadcn, and yours to keep.",
    intro:
      "Components that feel good to press. Made for shadcn, and yours to keep.",
    components: "Components",
    emptyTitle: "No components yet.",
    emptyHint: "The theme is ready to install.",
    done: "Done.",
    keysHint: "Press these on your keyboard.",
    // It changes the whole site's theme; the header's button is "Theme".
    themeDemo: (mode?: "system" | "light" | "dark") =>
      mode
        ? `Demo toggle, theme: ${{ system: "System", light: "Light", dark: "Dark" }[mode]}`
        : "Demo toggle",
  },
  installation: {
    title: "Installation · phake",
    description: "Install any component with one shadcn command.",
    // A soft hyphen: with large text on a narrow screen it breaks here.
    heading: "Instal\u00adlation",
    add: "Add a component",
    addHint:
      "Install the theme first. Each component’s page has its own command.",
    themeLink: "About the theme",
    names: "Use short names",
    namesHint:
      "Optional. Add this to components.json, then install with @phake/button instead of the full URL.",
  },
  item: {
    titleSuffix: "phake",
    install: "Install",
    method: "Install method",
    manager: "Package manager",
    manual: {
      cli: "CLI",
      manual: "Manual",
      packages: "Install the packages.",
      requires: "Install these components too.",
      css: "Add this CSS to your global stylesheet.",
      files: (count: number) =>
        plural.select(count) === "one"
          ? "Copy this file into your project."
          : "Copy these files into your project.",
      paths: "Update the import paths to match your project.",
    },
    preview: "Preview",
    code: "Code",
    view: "View",
    usage: "Usage",
    // Heads each example when an item has more than one, by file in usage/.
    examples: {
      "basic-button.tsx": "Basic",
      "link-button.tsx": "As a link",
      "processing-button.tsx": "Loading",
      "shortcut-button.tsx": "With a shortcut",
      "command-menu.tsx": "Basic",
      "open-with-cmd-k.tsx": "Open with ⌘K",
      "basic-frame.tsx": "Basic",
      "list-frame.tsx": "With a list",
      "basic-tabs.tsx": "Basic",
      "ghost-tabs.tsx": "Ghost",
      "vertical-tabs.tsx": "Vertical",
      "basic-accordion.tsx": "Basic",
      "multiple-accordion.tsx": "Several open",
      "basic-edited-files.tsx": "Basic",
      "rows-edited-files.tsx": "In your own accordion",
      "basic-select.tsx": "Basic",
      "form-select.tsx": "In a form",
      "groups-select.tsx": "Groups",
      "multiple-select.tsx": "Pick several",
      "basic-input.tsx": "Basic",
      "form-input.tsx": "In a form",
      "basic-input-group.tsx": "Basic",
      "buttons-input-group.tsx": "With a button",
      "textarea-input-group.tsx": "With a textarea",
      "basic-checkbox.tsx": "Basic",
      "form-checkbox.tsx": "In a form",
      "basic-radio-group.tsx": "Basic",
      "form-radio-group.tsx": "In a form",
      "basic-button-group.tsx": "Basic",
      "nested-button-group.tsx": "Nested",
      "split-button-group.tsx": "Split button",
      "text-button-group.tsx": "Text and a field",
      "vertical-button-group.tsx": "Vertical",
      "basic-tooltip.tsx": "Basic",
      "shortcut-tooltip.tsx": "With a shortcut",
      "basic-dialog.tsx": "Basic",
      "controlled-dialog.tsx": "Controlled, with a form",
      "delete-dialog.tsx": "Delete confirmation",
      "basic-dropdown-menu.tsx": "Basic",
      "checkbox-dropdown-menu.tsx": "Checkboxes and radios",
      "links-dropdown-menu.tsx": "Links",
      "submenu-dropdown-menu.tsx": "Submenu",
      "basic-sidebar.tsx": "Basic",
      "next-sidebar.tsx": "Next.js, open state from the cookie",
      "shortcuts-sidebar.tsx": "Your own shortcuts, icons when closed",
      "next-themes.tsx": "With next-themes",
      "own-store.tsx": "With your own store",
    } as Record<string, string>,
    payload: "Registry JSON",
    props: "Props",
    prop: {
      name: "Prop",
      type: "Type",
      default: "Default",
      description: "Description",
      none: "none",
      required: "Required",
    },
    troubleshooting: "Troubleshooting",
    // Said before a line of a diff.
    removedLine: "Removed line:",
    onThisPage: "On this page",
    // Copy for AI: the page as Markdown.
    ai: {
      labels: { action: "Copy for AI", done: "Copied", failed: "Failed" },
      // Ends the button's name and the "Copied …" message.
      what: "as Markdown",
      failed:
        "Couldn’t copy. The Markdown is selected below, so copy it by hand.",
      field: "Page as Markdown",
      close: "Close",
      page: "Page",
    },
    credit: {
      title: "Inspired by",
      based: "Based on",
      inspired: {
        parts: "Structure inspired by",
        launcher: "Floating bar and submenus inspired by",
      },
      adapted: (parts: string[]) =>
        `${new Intl.ListFormat("en-GB").format(parts)} ${parts.length > 1 ? "are" : "is"} adapted from`,
      by: "by",
      thanks: "Thank you!",
    },
    tokens: "Tokens",
    token: "Token",
    light: "Light",
    dark: "Dark",
    pager: {
      label: "Previous and next items",
      previous: "Previous",
      next: "Next",
      linkName: (direction: string, title: string) => `${direction}: ${title}`,
    },
  },
  demo: {
    input: { label: "Name", placeholder: "Your name", typed: "Ada Byron" },
    inputGroup: { placeholder: "Search" },
    checkbox: { rows: ["Email", "Push", "Text"] },
    radioGroup: { rows: ["Free", "Team", "Business"] },
    motion: { pause: "Pause spinners", play: "Play spinners" },
    button: {
      names: { default: "Default", outline: "Outline" },
      working: "Working…",
    },
    accordion: {
      rows: ["Shipping", "Returns"],
      bodies: ["Ships in two days.", "30-day returns."],
    },
    frame: { header: "Header", panel: "Panel" },
    editedFiles: {
      title: "2 files edited",
      rows: [
        { name: "button.tsx", added: "+3", removed: "−2" },
        { name: "theme.ts", added: "+12", removed: "" },
      ],
      renamed: "tokens.ts",
    },
    palette: {
      search: "Search",
      rows: ["Calendar", "Search emoji", "Calculator"],
    },
    select: { chosen: "Banana", rows: ["Apple", "Banana", "Cherry"] },
    buttonGroup: { keys: ["Archive", "Report", "Snooze"] },
    popover: {
      trigger: "Storage",
      title: "Storage",
      body: "8 GB of 10 GB used.",
    },
    tooltip: { label: "Copy" },
    dialog: {
      title: "Rename file",
      body: "notes.md",
      cancel: "Cancel",
      save: "Save",
    },
    dropdownMenu: {
      rows: ["Rename", "Duplicate", "Share"],
      more: ["Email", "Link"],
    },
    sidebar: {
      team: "Acme",
      rows: ["Home", "Inbox", "Reports"],
    },
    contextMenu: {
      area: "Right-click here",
      rows: ["Back", "Reload"],
      remove: "Delete",
    },
    tabs: {
      settings: "Settings",
      account: { name: "Account", body: "Your name and email." },
      password: { name: "Password", body: "Change how you sign in." },
      team: { name: "Team", body: "Who can see this." },
    },
  },
  notFound: {
    title: "Not found · phake",
    description: "This page doesn’t exist.",
    heading: "404",
    body: "This page doesn’t exist.",
    back: "Back home",
  },
};

// The Props section of each item page, and of its Markdown. Our own props only.
// `type` and `default` are written as in the source, with type aliases spelled
// out; tests/props.test.ts compares them with src/registry.
export type PropDoc = {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  about: string;
};
export type ExportDoc = {
  name: string;
  about?: string;
  // What else it takes, from Base UI or the element.
  inherits?: string;
  // A second paragraph under `about`.
  note?: string;
  props: PropDoc[];
};

const mode = '"system" | "light" | "dark"';

export const props: Record<string, ExportDoc[]> = {
  sidebar: [
    {
      name: "SidebarProvider",
      about:
        "Holds the open state and listens for the shortcut. Wrap the whole layout in it.",
      inherits: "Takes all <div> props.",
      note: "Its height is var(--sidebar-height), or the full screen if you don’t set it. To fit the sidebar in a box, set the variable to 100% and give the box a transform.",
      props: [
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          about:
            "Whether it starts open. In the browser, a saved cookie overrides this.",
        },
        {
          name: "open",
          type: "boolean",
          about:
            "Controls the open state. The saved state is then not restored.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          about: "Called when the sidebar opens or closes on a wide screen.",
        },
        {
          name: "storageKey",
          type: "string | false",
          default: '"sidebar_state"',
          about:
            "Name of the cookie that keeps the state for a year. Give each provider on a page its own; false saves nothing.",
        },
        {
          name: "shortcut",
          type: "string[] | false",
          default: '["Mod", "B"]',
          about:
            "Toggles the sidebar. Mod is ⌘ on a Mac and Ctrl elsewhere. Ignored while someone is typing or a dialog covers the sidebar.",
        },
        {
          name: "nonce",
          type: "string",
          about:
            "Your CSP nonce, for the small script that restores the state before the first paint.",
        },
      ],
    },
    {
      name: "Sidebar",
      about:
        "The panel. On screens narrower than 48rem it becomes a drawer, which closes on Esc, a swipe, a press outside or a press on a link.",
      inherits: "Takes all <div> props.",
      note: 'With collapsible="icon", closed rows keep only their first child, and group labels, badges, actions and submenus hide. Tablets show these bare icons with no tooltip, so pick icons people know. One Sidebar per provider. For one on the other side, nest a second provider.',
      props: [
        {
          name: "side",
          type: '"left" | "right"',
          default: '"left"',
          about:
            "Which side of the screen. It stays there in right-to-left text.",
        },
        {
          name: "variant",
          type: '"sidebar" | "floating" | "inset"',
          default: '"inset"',
          about:
            'inset puts the page on a raised sheet, floating lifts the panel, sidebar is flush with a border. shadcn’s default is sidebar: for that look, set variant="sidebar".',
        },
        {
          name: "collapsible",
          type: '"offcanvas" | "icon" | "none"',
          default: '"offcanvas"',
          about:
            "What closing does: slide away, keep the icons, or never close.",
        },
        {
          name: "label",
          type: "string",
          default: '"Menu"',
          about: "Name of the navigation and the drawer for screen readers.",
        },
      ],
    },
    {
      name: "SidebarTrigger",
      about:
        "The button that toggles the sidebar. Its tooltip shows the shortcut.",
      inherits: "Takes all Button props.",
      props: [],
    },
    {
      name: "SidebarRail",
      about:
        "A strip along the edge that toggles the sidebar. It shows a line on hover.",
      inherits: "Takes all <button> props.",
      props: [],
    },
    {
      name: "SidebarInset",
      about: "The page beside the sidebar. It is a <main>.",
      inherits: "Takes a Base UI render prop and all <main> props.",
      props: [],
    },
    {
      name: "SidebarInput",
      about: "A text field for the top of the panel.",
      inherits: "Takes all Input props.",
      props: [],
    },
    {
      name: "SidebarHeader",
      about: "Stays at the top.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "SidebarFooter",
      about: "Stays at the bottom.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "SidebarContent",
      about: "The part between the header and footer. It scrolls.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "SidebarSeparator",
      about: "A line between sections.",
      inherits: "Takes all Base UI Separator props.",
      props: [],
    },
    {
      name: "SidebarGroup",
      about: "A section of the panel.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "SidebarGroupLabel",
      about: "The section’s heading.",
      inherits: "Takes a Base UI render prop and all <div> props.",
      props: [],
    },
    {
      name: "SidebarGroupAction",
      about: "A small button beside the heading. Give it an aria-label.",
      inherits: "Takes a Base UI render prop and all <button> props.",
      props: [],
    },
    {
      name: "SidebarGroupContent",
      about: "The section’s body.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "SidebarMenu",
      about: "The list of rows.",
      inherits: "Takes all <ul> props.",
      props: [],
    },
    {
      name: "SidebarMenuItem",
      about: "One row, with its badge, action and submenu.",
      inherits: "Takes all <li> props.",
      props: [],
    },
    {
      name: "SidebarMenuButton",
      about: "The row itself. Put the icon first and the text in a <span>.",
      inherits: "Takes a Base UI render prop and all <button> props.",
      props: [
        {
          name: "variant",
          type: '"default" | "outline"',
          default: '"default"',
          about: "outline draws it as a raised key.",
        },
        {
          name: "size",
          type: '"default" | "sm" | "lg"',
          default: '"default"',
          about:
            'Row height. sm is the same as default. lg is 40px and fits an avatar and one line of text; for two lines set className="h-12".',
        },
        {
          name: "isActive",
          type: "boolean",
          default: "false",
          about: "Marks the current page, for screen readers too.",
        },
        {
          name: "tooltip",
          type: "string | ComponentProps<typeof TooltipContent>",
          about:
            "Shown when the sidebar is down to icons. Without it, the tooltip is the row’s own text.",
        },
        {
          name: "shortcut",
          type: "string[] | false",
          about:
            "Keys that press this row, such as ['Alt', '1']. They show on hover or keyboard focus, in place of the badge if there is one. Off on narrow screens, where the rows are inside the closed drawer.",
        },
      ],
    },
    {
      name: "SidebarMenuAction",
      about: "A button at the end of a row. Give it an aria-label.",
      inherits: "Takes a Base UI render prop and all <button> props.",
      props: [
        {
          name: "showOnHover",
          type: "boolean",
          default: "false",
          about:
            "Hides the button until the row is hovered or focused. Always shown on touch.",
        },
      ],
    },
    {
      name: "SidebarMenuBadge",
      about: "A count at the end of a row.",
      note: "On a row with a shortcut, the keys replace the badge on hover or keyboard focus. Keep it short: a long count can cover the label.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "SidebarMenuSkeleton",
      about: "A row that is still loading.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "showIcon",
          type: "boolean",
          default: "false",
          about: "Draws a square where the icon goes.",
        },
      ],
    },
    {
      name: "SidebarMenuSub",
      about: "A list under a row. Wrap it in a Collapsible to fold it.",
      inherits: "Takes all <ul> props.",
      props: [],
    },
    {
      name: "SidebarMenuSubItem",
      about: "One row of that list.",
      inherits: "Takes all <li> props.",
      props: [],
    },
    {
      name: "SidebarMenuSubButton",
      about: "The row itself. A link unless you render something else.",
      inherits: "Takes a Base UI render prop and all <a> props.",
      props: [
        {
          name: "size",
          type: '"sm" | "md"',
          default: '"md"',
          about: "sm sets 12px text. Both are 32px high.",
        },
        {
          name: "isActive",
          type: "boolean",
          default: "false",
          about: "Marks the current page.",
        },
      ],
    },
    {
      name: "useSidebar",
      about: "Reads the sidebar from inside the provider.",
      note: "Returns state, open, setOpen, openMobile, setOpenMobile, isMobile and toggleSidebar.",
      props: [],
    },
  ],
  button: [
    {
      name: "Button",
      about: "The label never wraps, so keep it short.",
      inherits: "Takes all Base UI Button props.",
      props: [
        {
          name: "variant",
          type: '"default" | "outline" | "secondary" | "ghost" | "destructive" | "link"',
          default: '"default"',
          about: "Button style.",
        },
        {
          name: "size",
          type: '"default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"',
          default: '"default"',
          about:
            "Button size. Use the icon sizes for a button with only an icon.",
        },
        {
          name: "processing",
          type: "boolean",
          about:
            "Shows a spinner and blocks presses. Screen readers aren’t told, so announce the result yourself.",
        },
        {
          name: "kbd",
          type: "ReactNode",
          about:
            "Shows a shortcut, such as ['⌘', 'K']. Your app handles the key press and sets aria-keyshortcuts.",
        },
      ],
    },
    {
      name: "buttonVariants",
      about:
        "Returns the button’s classes. Use it to style a link as a button.",
      props: [],
    },
  ],
  spinner: [
    {
      name: "Spinner",
      inherits:
        "Takes all <svg> props. Screen readers say “Loading”; change it with aria-label.",
      props: [
        {
          name: "variant",
          type: '"default" | "snake" | "split" | "wave"',
          default: '"default"',
          about: "Animation style. It only pulses when reduced motion is on.",
        },
        {
          name: "strokeWidth",
          type: "number",
          default: "2",
          about: "Line thickness. Only for default and snake.",
        },
      ],
    },
  ],
  kbd: [
    {
      name: "Kbd",
      inherits: "Takes all <kbd> props.",
      props: [
        {
          name: "variant",
          type: '"raised" | "flat"',
          default: '"raised"',
          about: "Raised like a real key, or flat.",
        },
      ],
    },
    {
      name: "KbdGroup",
      about: "Groups the keys of one shortcut.",
      inherits: "Takes all <div> props but renders a <kbd>.",
      props: [],
    },
  ],
  "live-keys": [
    {
      name: "LiveKeys",
      about:
        "Add it once, anywhere in your app. Every Kbd then goes down with its key. If a Kbd’s text isn’t the key’s name, set data-key. Keys in disabled buttons don’t move.",
      note: "While you type in a field, keys only move with ⌘ or Ctrl held. On macOS, a key pressed with ⌘ stays down until you release ⌘.",
      props: [],
    },
  ],
  tabs: [
    {
      name: "Tabs",
      inherits:
        "Takes all Base UI Tabs props, such as defaultValue and onValueChange.",
      note: "The marker starts sliding once someone picks a tab. Before that, a value set in code shows without animation.",
      props: [
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"horizontal"',
          about:
            "Direction of the tabs, and which arrow keys move between them.",
        },
      ],
    },
    {
      name: "TabsList",
      inherits:
        "Takes all Base UI Tabs List props. Set activateOnFocus to switch tabs as the arrow keys move.",
      note: "On a gray background, recolor the ghost pill, for example with *:data-[slot=tabs-indicator]:bg-background.",
      props: [
        {
          name: "variant",
          type: '"default" | "line" | "ghost"',
          default: '"default"',
          about: "A raised key in a box, a line, or a flat pill without a box.",
        },
      ],
    },
    {
      name: "TabsTrigger",
      inherits: "Takes all Base UI Tab props.",
      props: [],
    },
    {
      name: "TabsContent",
      inherits: "Takes all Base UI Tabs Panel props.",
      props: [],
    },
    {
      name: "tabsListVariants",
      about: "Returns the list’s classes for a variant.",
      props: [],
    },
  ],
  input: [
    {
      name: "Input",
      about: "A text field. Give it a label or an aria-label.",
      inherits: "Takes all Base UI Input props.",
      note: "An empty date, time or file field shows gray text, like a placeholder. If you set its value through a ref, dispatch an input event afterwards. The default border is light, with contrast below 3:1. For a stronger one, set --input in your theme: it colors fields, checkboxes and radios.",
      props: [
        {
          name: "size",
          type: '"xs" | "sm" | "default" | "lg"',
          default: '"default"',
          about:
            "Height: 28, 32, 36 or 40px, as on Button. This replaces the native size attribute.",
        },
      ],
    },
    {
      name: "inputVariants",
      about: "Returns the field’s classes for a size.",
      props: [],
    },
  ],
  "input-group": [
    {
      name: "InputGroup",
      about:
        "Draws everything inside it as one field. It shows the control’s error and disabled states.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "size",
          type: '"xs" | "sm" | "default" | "lg"',
          default: '"default"',
          about:
            "Height: 28, 32, 36 or 40px. The buttons inside scale with it.",
        },
      ],
    },
    {
      name: "InputGroupAddon",
      about:
        "Holds icons, text, keys or buttons. A press on anything but a button focuses the control.",
      note: "Tab follows the order of your code, so if a start addon has a button, write it before the input.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "align",
          type: '"inline-start" | "inline-end" | "block-start" | "block-end"',
          default: '"inline-start"',
          about: "Where it sits: beside the control, or above or below it.",
        },
      ],
    },
    {
      name: "InputGroupButton",
      about: "A small button in the field. An icon button needs an aria-label.",
      inherits: "Takes all Button props.",
      props: [
        {
          name: "size",
          type: '"xs" | "sm" | "icon" | "icon-xs" | "icon-sm"',
          about:
            "Leave it out for text, or use icon for a square: both follow the group’s size. The others are 24 or 28px in any group.",
        },
        {
          name: "variant",
          type: "as on Button",
          default: '"ghost"',
          about: "Button style.",
        },
        {
          name: "type",
          type: "as on Button",
          default: '"button"',
          about: "Use submit to send a form.",
        },
      ],
    },
    {
      name: "InputGroupInput",
      about: "The field’s input.",
      inherits: "Takes all Input props.",
      props: [],
    },
    {
      name: "InputGroupText",
      about: "Muted text, such as a currency or a domain.",
      inherits: "Takes all <span> props.",
      props: [],
    },
    {
      name: "InputGroupTextarea",
      about:
        "The field’s textarea. It grows with its text in browsers that support it.",
      inherits: "Takes all <textarea> props.",
      props: [],
    },
  ],
  checkbox: [
    {
      name: "Checkbox",
      about: "A box to tick. Put it in a label, or point a label at its id.",
      note: "indeterminate shows a minus and stays until you change the prop.",
      inherits:
        "Takes all Base UI Checkbox Root props, such as checked, onCheckedChange, indeterminate, name, required, readOnly and disabled.",
      props: [],
    },
    {
      name: "checkboxVariants",
      about: "Returns the box’s classes.",
      props: [],
    },
  ],
  "radio-group": [
    {
      name: "RadioGroup",
      about:
        "Lets people pick one of several options. Name it with aria-label or aria-labelledby.",
      note: "Arrow keys move and choose. On right-to-left pages, wrap the app in Base UI’s DirectionProvider so that ← and → swap.",
      inherits:
        "Takes all Base UI Radio Group props, such as value, onValueChange, name, required, readOnly and disabled.",
      props: [],
    },
    {
      name: "RadioGroupItem",
      about: "One choice. Put it in a label, or point a label at its id.",
      inherits: "Takes all Base UI Radio Root props.",
      props: [],
    },
    {
      name: "radioGroupItemVariants",
      about: "Returns the radio button’s classes.",
      props: [],
    },
  ],
  "button-group": [
    {
      name: "ButtonGroup",
      about: "Joins the buttons, fields and text inside it.",
      note: "Give it an aria-label. Put groups inside a group to space them apart.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"horizontal"',
          about: "A row or a column.",
        },
      ],
    },
    {
      name: "ButtonGroupText",
      about: "Text joined to the buttons, such as a unit or a label.",
      note: "To make it a label, pass a <label> to its render prop.",
      inherits: "Takes a Base UI render prop and all <div> props.",
      props: [],
    },
    {
      name: "ButtonGroupSeparator",
      about:
        "A short line between two buttons, in place of their borders. For ghost, filled and split buttons.",
      inherits: "Takes all Base UI Separator props.",
      props: [
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"vertical"',
          about: "Direction of the line. In a vertical group, set horizontal.",
        },
      ],
    },
    {
      name: "buttonGroupVariants",
      about: "Returns the group’s classes.",
      props: [],
    },
  ],
  select: [
    {
      name: "Select",
      about:
        "Holds the value. It reads each item’s text from the SelectItem elements inside it.",
      note: "If there are no items to show, set disabled.",
      inherits:
        "Takes all Base UI Select Root props, such as value, onValueChange, multiple, name, required, disabled and items.",
      props: [],
    },
    {
      name: "SelectTrigger",
      about:
        "The button that opens the list. It needs a label or an aria-label.",
      inherits: "Takes all Base UI Select Trigger props.",
      props: [
        {
          name: "size",
          type: '"xs" | "sm" | "default" | "lg"',
          default: '"default"',
          about: "Height: 28, 32, 36 or 40px, as on Button.",
        },
      ],
    },
    {
      name: "SelectValue",
      about: "The chosen text, or the placeholder when nothing is chosen.",
      inherits: "Takes all Base UI Select Value props, such as placeholder.",
      props: [],
    },
    {
      name: "SelectContent",
      about: "The list that opens.",
      inherits: "Takes all Base UI Select Popup props.",
      props: [
        {
          name: "side",
          type: '"top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"',
          default: '"bottom"',
          about: "Side of the button to open on.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "4",
          about: "Gap from the button, in pixels.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"start"',
          about: "How the list lines up with the button.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "0",
          about: "Moves the list along that edge, in pixels.",
        },
        {
          name: "alignItemWithTrigger",
          type: "boolean",
          default: "false",
          about:
            "Lays the chosen item over the button, as shadcn does by default. The four props above don’t apply then. On touch or near the edge of the screen the list still opens below.",
        },
        {
          name: "position",
          type: '"item-aligned" | "popper"',
          about:
            "For code written for Radix: item-aligned is the same as alignItemWithTrigger.",
        },
      ],
    },
    {
      name: "SelectGroup",
      about: "Items that belong together.",
      inherits: "Takes all Base UI Select Group props.",
      props: [],
    },
    {
      name: "SelectLabel",
      about: "The group’s heading. Use it inside a SelectGroup.",
      inherits: "Takes all Base UI Select Group Label props.",
      props: [],
    },
    {
      name: "SelectItem",
      about: "One choice. An icon inside it shows in the button too.",
      inherits:
        "Takes all Base UI Select Item props, such as value and disabled.",
      props: [],
    },
    {
      name: "SelectSeparator",
      about: "A line between groups.",
      inherits: "Takes all Base UI Select Separator props.",
      props: [],
    },
    {
      name: "SelectScrollUpButton",
      about:
        "Scrolls up while the mouse is over it. SelectContent already has one.",
      inherits: "Takes all Base UI Select Scroll Up Arrow props.",
      props: [],
    },
    {
      name: "SelectScrollDownButton",
      about:
        "Scrolls down while the mouse is over it. SelectContent already has one.",
      inherits: "Takes all Base UI Select Scroll Down Arrow props.",
      props: [],
    },
  ],
  popover: [
    {
      name: "Popover",
      about: "Holds the open state.",
      inherits:
        "Takes all Base UI Popover Root props, such as open, onOpenChange and modal.",
      props: [],
    },
    {
      name: "PopoverTrigger",
      about:
        "The button that opens the panel. Pass a Button to its render prop.",
      inherits:
        "Takes all Base UI Popover Trigger props, such as openOnHover and disabled.",
      props: [],
    },
    {
      name: "PopoverContent",
      about: "The panel. Long content scrolls inside it.",
      note: "For right-to-left, set dir on the page and wrap the app in Base UI’s DirectionProvider.",
      inherits:
        "Takes all Base UI Popover Popup props, such as initialFocus and finalFocus.",
      props: [
        {
          name: "side",
          type: '"top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"',
          default: '"bottom"',
          about: "Side of the button to open on. It flips if there is no room.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "4",
          about: "Gap from the button, in pixels.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"center"',
          about: "How it lines up with the button.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "0",
          about: "Moves it along that edge, in pixels.",
        },
      ],
    },
    {
      name: "PopoverHeader",
      about: "Holds the title and description.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "PopoverTitle",
      about:
        "Names the panel for screen readers. Without one, give PopoverContent an aria-label.",
      inherits: "Takes all Base UI Popover Title props.",
      props: [],
    },
    {
      name: "PopoverDescription",
      about: "Muted text under the title.",
      inherits: "Takes all Base UI Popover Description props.",
      props: [],
    },
  ],
  tooltip: [
    {
      name: "TooltipProvider",
      about:
        "Optional. Once one tooltip has opened, the others inside it open at once.",
      inherits:
        "Takes all Base UI Tooltip Provider props, such as delay, which is 600ms.",
      props: [],
    },
    {
      name: "Tooltip",
      about: "One tooltip. It does not show on touch screens.",
      inherits:
        "Takes all Base UI Tooltip Root props, such as open, onOpenChange and disabled.",
      props: [],
    },
    {
      name: "TooltipTrigger",
      about:
        "What you point at. A button with only an icon still needs an aria-label.",
      note: "Screen readers don’t read the tooltip, so keep anything important on the page. A disabled button shows no tooltip, so say why it’s disabled next to it.",
      inherits: "Takes all Base UI Tooltip Trigger props, such as delay.",
      props: [],
    },
    {
      name: "TooltipContent",
      about: "The label. A Kbd inside it takes the label’s colors.",
      note: "A Kbd only shows a key; listen for it yourself. For right-to-left, set dir on the page and wrap the app in Base UI’s DirectionProvider.",
      inherits: "Takes all Base UI Tooltip Popup props.",
      props: [
        {
          name: "side",
          type: '"top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"',
          default: '"top"',
          about:
            "Side of the trigger to open on. It flips if there is no room.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "4",
          about: "Gap from the trigger, in pixels.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"center"',
          about: "How it lines up with the trigger.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "0",
          about: "Moves it along that edge, in pixels.",
        },
      ],
    },
  ],
  dialog: [
    {
      name: "Dialog",
      about:
        "Holds the open state. Opening or closing it from the keyboard skips the animation.",
      inherits:
        "Takes all Base UI Dialog Root props, such as open, onOpenChange, modal and disablePointerDismissal.",
      props: [],
    },
    {
      name: "DialogTrigger",
      about: "The button that opens the dialog.",
      inherits: "Takes all Base UI Dialog Trigger props.",
      props: [],
    },
    {
      name: "DialogPortal",
      about:
        "Moves its children to the end of the page. DialogContent already has one.",
      inherits: "Takes all Base UI Dialog Portal props.",
      props: [],
    },
    {
      name: "DialogOverlay",
      about: "The layer that dims the page. DialogContent already has one.",
      inherits: "Takes all Base UI Dialog Backdrop props.",
      props: [],
    },
    {
      name: "DialogContent",
      about:
        "The window. It stays above a phone’s keyboard. Long content scrolls, and the header and footer stay put.",
      note: "Only the corner key shows Esc. On touch it becomes a close icon, and no field is focused when the dialog opens; to focus one, set initialFocus. You can change the padding with classes. With p-0, pad the body yourself. For right-to-left, set dir on the page and wrap the app in Base UI’s DirectionProvider.",
      inherits:
        "Takes all Base UI Dialog Popup props, such as initialFocus and finalFocus.",
      props: [
        {
          name: "showCloseButton",
          type: "boolean",
          default: "true",
          about: "Shows the Esc key in the corner.",
        },
        {
          name: "closeLabel",
          type: "string",
          default: '"Close"',
          about:
            "The close button’s name. Change it to translate it. “(Esc)” is added at the end.",
        },
      ],
    },
    {
      name: "DialogHeader",
      about:
        "Holds the title and description. Put it first, so it sits on the frame.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "DialogFooter",
      about:
        "The buttons at the end. They stack on a narrow screen, and on touch their Kbd is hidden.",
      note: 'Give kbd="↵" only to the button that Enter presses, such as a form’s submit button. Leave it off a delete button.',
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "showCloseButton",
          type: "boolean",
          default: "false",
          about: "Adds a close button after your buttons.",
        },
        {
          name: "closeLabel",
          type: "string",
          default: '"Close"',
          about: "The close button’s name. Change it to translate it.",
        },
      ],
    },
    {
      name: "DialogTitle",
      about: "Names the dialog for screen readers. Always add one.",
      inherits: "Takes all Base UI Dialog Title props.",
      props: [],
    },
    {
      name: "DialogDescription",
      about: "Muted text under the title.",
      inherits: "Takes all Base UI Dialog Description props.",
      props: [],
    },
    {
      name: "DialogClose",
      about: "Closes the dialog. Pass a Button to its render prop.",
      inherits: "Takes all Base UI Dialog Close props.",
      props: [],
    },
  ],
  accordion: [
    {
      name: "Accordion",
      inherits:
        "Takes all Base UI Accordion props, such as multiple, defaultValue, value, onValueChange and disabled.",
      note: "value and defaultValue are arrays, even when only one row can open.",
      props: [
        {
          name: "hiddenUntilFound",
          type: "boolean",
          default: "true",
          about:
            "Lets the browser’s find in page open closed rows. Their content stays mounted. Set to false to unmount it.",
        },
      ],
    },
    {
      name: "AccordionItem",
      about: "One row.",
      inherits:
        "Takes all Base UI Accordion Item props, such as value and disabled.",
      props: [],
    },
    {
      name: "AccordionTrigger",
      about: "The row’s button, inside a heading. It adds the chevron.",
      inherits: "Takes all Base UI Accordion Trigger props.",
      props: [
        {
          name: "headingLevel",
          type: "2 | 3 | 4 | 5 | 6",
          default: "3",
          about: "Level of the heading. Match your page’s outline.",
        },
      ],
    },
    {
      name: "AccordionContent",
      about:
        "What an open row shows. className styles the box inside the panel.",
      inherits: "Takes all Base UI Accordion Panel props.",
      props: [],
    },
  ],
  frame: [
    {
      name: "Frame",
      about:
        "The gray outer box. Its corners follow --radius, or --frame-radius if you set it.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "FrameHeader",
      about: "The top row.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "FrameTitle",
      inherits: "Takes all <div> props. Use render to make it a heading.",
      props: [],
    },
    {
      name: "FrameDescription",
      inherits: "Takes all <p> props.",
      props: [],
    },
    {
      name: "FramePanel",
      about:
        "An inner panel in your page’s background color. Use as many as you need.",
      note: "Set p-0 if your content should reach the edges.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "FrameFooter",
      about: "The bottom row.",
      inherits: "Takes all <div> props.",
      props: [],
    },
  ],
  "theme-toggle": [
    {
      name: "ThemeToggle",
      inherits:
        "Takes all Button props except value, defaultValue and children.",
      props: [
        {
          name: "value",
          type: "string | undefined",
          required: true,
          about:
            "Current mode: system, light or dark. Pass undefined until you know it.",
        },
        {
          name: "onValueChange",
          type: `(value: ${mode}) => void`,
          required: true,
          about: "Called with the next mode on each press.",
        },
        {
          name: "modes",
          type: `readonly (${mode})[]`,
          default: '["system", "light", "dark"]',
          about: "Modes to cycle through, in order.",
        },
        {
          name: "getLabel",
          type: `(value: ${mode} | undefined) => string`,
          default: "defaultLabel",
          about:
            "Returns the button’s name and tooltip, such as “Theme: System”.",
        },
        {
          name: "variant",
          type: "as on Button",
          default: '"outline"',
          about: "Button style.",
        },
        {
          name: "size",
          type: "as on Button",
          default: '"icon"',
          about: "Button size.",
        },
      ],
    },
    {
      name: "spreadTheme",
      about:
        "Plays the circle animation from your own theme control. If the browser doesn’t support it or reduced motion is on, the theme changes without it.",
      props: [
        {
          name: "origin",
          type: "Element",
          required: true,
          about: "The circle grows from this element.",
        },
        {
          name: "apply",
          type: "() => void",
          required: true,
          about:
            "Changes the theme. The page must be updated by the time it returns.",
        },
        {
          name: "spread",
          type: "boolean",
          default: "true",
          about: "Set false to skip the animation.",
        },
      ],
    },
  ],
  "command-palette": [
    {
      name: "Command",
      about:
        "Wraps the search field, list and bar. In a submenu, Esc or ← goes back.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "shouldFilter",
          type: "boolean",
          default: "true",
          about:
            "Set false to filter the rows yourself, for example on a server or with thousands of rows. Submenus still filter their own rows.",
        },
      ],
    },
    {
      name: "CommandDialog",
      about:
        "Shows a Command in a dialog. Add your own ⌘K listener to open it.",
      inherits:
        "Takes all Base UI Dialog props, such as open and onOpenChange.",
      props: [
        {
          name: "title",
          type: "string",
          default: '"Command Palette"',
          about: "Name for screen readers.",
        },
        {
          name: "description",
          type: "string",
          default: '"Search for a command to run…"',
          about: "Description for screen readers.",
        },
        {
          name: "closeLabel",
          type: "string",
          default: '"Close"',
          about: "Label of the Close button, which is hidden until focused.",
        },
        {
          name: "className",
          type: "string",
          about: "Classes for the dialog box.",
        },
        {
          name: "children",
          type: "ReactNode",
          required: true,
          about: "A Command.",
        },
      ],
    },
    {
      name: "CommandInput",
      about: "The search field. Submenus get a Back button.",
      inherits: "Takes all <input> props except value, onChange and ref.",
      props: [
        {
          name: "placeholder",
          type: "string",
          default: '"Type a command or search…"',
          about: "Placeholder. Also the field’s name for screen readers.",
        },
        {
          name: "actionsPlaceholder",
          type: "string",
          default: '"Search actions…"',
          about: "Placeholder in a submenu.",
        },
        {
          name: "backLabel",
          type: "string",
          default: '"Back"',
          about: "Label of the Back button.",
        },
        {
          name: "shortcut",
          type: "string[]",
          about:
            "Keys to show, such as ['⌘', 'K']. Your app handles the key press. Hidden in submenus and on small screens.",
        },
        {
          name: "onValueChange",
          type: "(value: string) => void",
          about: "Called as you type, but not in submenus.",
        },
      ],
    },
    {
      name: "CommandList",
      about: "The scrolling list of rows.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "label",
          type: "string",
          default: '"Results"',
          about: "Name for screen readers. A submenu uses its row’s name.",
        },
        {
          name: "actionsDescription",
          type: "string",
          default: '"Has actions: press the right arrow key"',
          about: "Screen reader hint for rows with a submenu.",
        },
        {
          name: "actionsLabel",
          type: "string",
          default: '"Actions"',
          about:
            "Name of the ⋯ button that rows with a submenu get on touch screens.",
        },
      ],
    },
    {
      name: "CommandEmpty",
      about: "Shows when nothing matches.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "CommandGroup",
      about: "Rows under a heading. Hides when none of them match.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "heading",
          type: "ReactNode",
          about: "Group title.",
        },
      ],
    },
    {
      name: "CommandItem",
      about:
        "One row. Start with an icon and a label, and end with a CommandHint or CommandShortcut.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "value",
          type: "string",
          about:
            "Name used for search and passed to onSelect. Without it, the row’s label is used. Give rows with the same label their own values. In a server component, set it on a row with a hint, description or shortcut.",
        },
        {
          name: "keywords",
          type: "string[]",
          about: "Extra words that find this row.",
        },
        {
          name: "verb",
          type: "string",
          default: '"Open"',
          about: "What Enter does, shown in the bar.",
        },
        {
          name: "disabled",
          type: "boolean",
          about: "Dims the row and makes it unselectable.",
        },
        {
          name: "destructive",
          type: "boolean",
          about: "Shows the row in the destructive color.",
        },
        {
          name: "actions",
          type: "ReactNode",
          about:
            "Rows of this row’s submenu. Open it with →, a right click, the bar or, on touch screens, ⋯. Enter works too if there’s no onSelect.",
        },
        {
          name: "crumb",
          type: "ReactNode",
          about:
            "What the bar shows in this row’s submenu, such as an icon and a name. Without it, the value is shown.",
        },
        {
          name: "onSelect",
          type: "(value: string) => void",
          about:
            "Called on Enter or click. The dialog stays open until you close it.",
        },
      ],
    },
    {
      name: "CommandItemText",
      about: "Holds a label with a CommandDescription under it.",
      inherits: "Takes all <span> props.",
      props: [],
    },
    {
      name: "CommandDescription",
      about: "Small text under the label.",
      inherits: "Takes all <span> props.",
      props: [],
    },
    {
      name: "CommandHint",
      about: "Small text at the end of a row.",
      inherits: "Takes all <span> props.",
      props: [],
    },
    {
      name: "CommandShortcut",
      about:
        "Shows a shortcut at the end of a row. Your app handles the key press.",
      inherits: "Takes all KbdGroup props.",
      props: [
        {
          name: "keys",
          type: "string[]",
          about:
            "Keys to show, such as ['⌘', 'P']. For a single key, you can use children.",
        },
      ],
    },
    {
      name: "CommandSeparator",
      about: "A line between groups. Hides while searching.",
      inherits: "Takes all <div> props.",
      props: [],
    },
    {
      name: "CommandBar",
      about:
        "Floats over the bottom of the list and shows what Enter does. Its children go on the left.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "actionsLabel",
          type: "string",
          default: '"Actions"',
          about: "Label of the button that opens a submenu.",
        },
      ],
    },
  ],
  "dropdown-menu": [
    {
      name: "DropdownMenu",
      about: "Holds the open state.",
      note: "For right-to-left, set dir on the page or around the button. The menu and its arrow keys follow.",
      inherits:
        "Takes all Base UI Menu Root props, such as open, onOpenChange, modal and disabled.",
      props: [],
    },
    {
      name: "DropdownMenuTrigger",
      about:
        "The button that opens the menu. Pass a Button to its render prop.",
      inherits: "Takes all Base UI Menu Trigger props, such as render.",
      props: [],
    },
    {
      name: "DropdownMenuContent",
      about: "The menu. It scrolls when it is too tall for the screen.",
      inherits: "Takes all Base UI Menu Popup props.",
      props: [
        {
          name: "side",
          type: '"top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"',
          default: '"bottom"',
          about: "Side of the button to open on.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "4",
          about: "Gap from the button, in pixels.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"start"',
          about: "How the menu lines up with the button.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "0",
          about: "Moves the menu along that edge, in pixels.",
        },
      ],
    },
    {
      name: "DropdownMenuGroup",
      about: "Items that belong together.",
      inherits: "Takes all Base UI Menu Group props.",
      props: [],
    },
    {
      name: "DropdownMenuLabel",
      about:
        "A heading. Inside a group it also names the group. Outside one, screen readers may skip it.",
      inherits: "Takes all <div> props.",
      props: [
        {
          name: "inset",
          type: "boolean",
          about: "Lines the text up with items that have an icon.",
        },
      ],
    },
    {
      name: "DropdownMenuItem",
      about: "One action. It closes the menu. Use onClick, not onSelect.",
      note: "To make it a link, pass an <a> to its render prop.",
      inherits:
        "Takes all Base UI Menu Item props, such as onClick, disabled, closeOnClick and render.",
      props: [
        {
          name: "inset",
          type: "boolean",
          about: "Lines the text up with items that have an icon.",
        },
        {
          name: "variant",
          type: '"default" | "destructive"',
          default: '"default"',
          about: "destructive is red, for actions that can’t be undone.",
        },
      ],
    },
    {
      name: "DropdownMenuCheckboxItem",
      about: "An option to turn on or off. The menu stays open.",
      inherits:
        "Takes all Base UI Menu Checkbox Item props, such as checked and onCheckedChange.",
      props: [
        {
          name: "inset",
          type: "boolean",
          about: "Lines the text up with items that have an icon.",
        },
      ],
    },
    {
      name: "DropdownMenuRadioGroup",
      about: "Keeps track of the picked radio item.",
      inherits:
        "Takes all Base UI Menu Radio Group props, such as value and onValueChange.",
      props: [],
    },
    {
      name: "DropdownMenuRadioItem",
      about: "One option in the radio group. The menu stays open.",
      inherits: "Takes all Base UI Menu Radio Item props, such as value.",
      props: [
        {
          name: "inset",
          type: "boolean",
          about: "Lines the text up with items that have an icon.",
        },
      ],
    },
    {
      name: "DropdownMenuSeparator",
      about: "A line between groups.",
      inherits: "Takes all Base UI Separator props.",
      props: [],
    },
    {
      name: "DropdownMenuShortcut",
      about: "Keycaps at the end of an item. It does not listen for the keys.",
      inherits: "Takes all KbdGroup props.",
      props: [
        {
          name: "keys",
          type: "string[]",
          about:
            "Draws one keycap per key. Without it, the children share one keycap.",
        },
      ],
    },
    {
      name: "DropdownMenuSub",
      about: "Holds a submenu.",
      inherits: "Takes all Base UI Menu Submenu Root props.",
      props: [],
    },
    {
      name: "DropdownMenuSubTrigger",
      about: "The item that opens a submenu.",
      inherits: "Takes all Base UI Menu Submenu Trigger props.",
      props: [
        {
          name: "inset",
          type: "boolean",
          about: "Lines the text up with items that have an icon.",
        },
      ],
    },
    {
      name: "DropdownMenuSubContent",
      about: "The submenu. It moves to another side when there is no room.",
      inherits: "Takes all Base UI Menu Popup props.",
      props: [
        {
          name: "side",
          type: '"top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"',
          default: '"inline-end"',
          about: "Side of the item to open on.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "0",
          about: "Gap from the item, in pixels.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"start"',
          about: "How the submenu lines up with the item.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "-5",
          about: "Moves it along that edge. -5 lines up the first rows.",
        },
      ],
    },
    {
      name: "DropdownMenuPortal",
      about:
        "Moves its children to the body. DropdownMenuContent already does this.",
      inherits: "Takes all Base UI Menu Portal props.",
      props: [],
    },
  ],
  "context-menu": [
    {
      name: "ContextMenu",
      about: "Holds the open state.",
      inherits:
        "Takes all Base UI Context Menu Root props, such as onOpenChange and disabled.",
      props: [],
    },
    {
      name: "ContextMenuTrigger",
      about:
        "The area that opens the menu on right-click, or on press and hold on touch. It can be focused with Tab.",
      note: "Shift+F10 and the Menu key open it on Windows and Linux. Macs have no such key, so offer the same actions somewhere else too.",
      inherits: "Takes all Base UI Context Menu Trigger props, such as render.",
      props: [],
    },
    {
      name: "ContextMenuContent",
      about: "The menu. It opens at the pointer.",
      inherits: "Takes all DropdownMenuContent props.",
      props: [
        {
          name: "side",
          type: '"top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"',
          about: "Opens below the pointer unless set.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "side ? 0 : -5",
          about: "Gap from the pointer, in pixels.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"start"',
          about: "How the menu lines up with the pointer.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "side ? 0 : 2",
          about: "Moves the menu along that edge, in pixels.",
        },
      ],
    },
    {
      name: "ContextMenuGroup",
      about: "The same as DropdownMenuGroup.",
      inherits: "Takes all DropdownMenuGroup props.",
      props: [],
    },
    {
      name: "ContextMenuLabel",
      about: "The same as DropdownMenuLabel.",
      inherits: "Takes all DropdownMenuLabel props.",
      props: [],
    },
    {
      name: "ContextMenuItem",
      about: "The same as DropdownMenuItem.",
      inherits: "Takes all DropdownMenuItem props.",
      props: [],
    },
    {
      name: "ContextMenuCheckboxItem",
      about: "The same as DropdownMenuCheckboxItem.",
      inherits: "Takes all DropdownMenuCheckboxItem props.",
      props: [],
    },
    {
      name: "ContextMenuRadioGroup",
      about: "The same as DropdownMenuRadioGroup.",
      inherits: "Takes all DropdownMenuRadioGroup props.",
      props: [],
    },
    {
      name: "ContextMenuRadioItem",
      about: "The same as DropdownMenuRadioItem.",
      inherits: "Takes all DropdownMenuRadioItem props.",
      props: [],
    },
    {
      name: "ContextMenuSeparator",
      about: "The same as DropdownMenuSeparator.",
      inherits: "Takes all DropdownMenuSeparator props.",
      props: [],
    },
    {
      name: "ContextMenuShortcut",
      about: "The same as DropdownMenuShortcut.",
      inherits: "Takes all DropdownMenuShortcut props.",
      props: [],
    },
    {
      name: "ContextMenuSub",
      about: "The same as DropdownMenuSub.",
      inherits: "Takes all DropdownMenuSub props.",
      props: [],
    },
    {
      name: "ContextMenuSubTrigger",
      about: "The same as DropdownMenuSubTrigger.",
      inherits: "Takes all DropdownMenuSubTrigger props.",
      props: [],
    },
    {
      name: "ContextMenuSubContent",
      about: "The same as DropdownMenuSubContent.",
      inherits: "Takes all DropdownMenuSubContent props.",
      props: [],
    },
    {
      name: "ContextMenuPortal",
      about: "The same as DropdownMenuPortal.",
      inherits: "Takes all DropdownMenuPortal props.",
      props: [],
    },
  ],
  "edited-files": [
    {
      name: "EditedFiles",
      inherits: "Takes all <section> props.",
      about: "Lists the files in a change. An empty list renders nothing.",
      note: "loadDiff also returns three flags. numbered means the line numbers are the file’s own, partial means only part of the change is known, and cut means you sent only the start of a long patch. The diff viewer loads when the first row opens.",
      props: [
        {
          name: "files",
          type: "readonly F[]",
          required: true,
          about:
            "One per file: path, op, added and removed, with optional id, previousPath, rev and busy. busy shows a spinner. previousPath shows a rename or move. Null counts mean unknown, not 0.",
        },
        {
          name: "loadDiff",
          type: "LoadDiff<F> | null",
          required: true,
          about:
            "Called when a row opens. Return { patch, numbered, partial, cut }. Pass null until you’re ready, and the placeholder stays. If the promise rejects, the row shows Try again.",
        },
        {
          name: "renderActions",
          type: "(file: F, diff: EditedFileDiff) => ReactNode",
          about:
            "Buttons in the top corner of an open diff, or after its note when there is no diff.",
        },
        {
          name: "colorMode",
          type: '"light" | "dark" | "system"',
          about:
            "Colors of the diff. Leave it out to follow your app’s dark variant; “system” follows the device.",
        },
        {
          name: "initialCount",
          type: "number",
          default: "3",
          about: "Rows shown before “Show N more files”.",
        },
        {
          name: "headingLevel",
          type: "2 | 3 | 4 | 5",
          default: "3",
          about: "Level of the title. Row headings are one level lower.",
        },
      ],
    },
    {
      name: "EditedFilesItem",
      inherits: "Takes all Base UI Accordion Item props, such as disabled.",
      about: "One file, for your own list. Put it in a ul inside an Accordion.",
      props: [
        {
          name: "file",
          type: "F",
          required: true,
          about:
            "Change its rev after each edit, so an open row loads the diff again.",
        },
        {
          name: "loadDiff",
          type: "LoadDiff<F> | null",
          required: true,
          about: "As on EditedFiles.",
        },
        {
          name: "renderActions",
          type: "(file: F, diff: EditedFileDiff) => ReactNode",
          about: "As on EditedFiles.",
        },
        {
          name: "colorMode",
          type: '"light" | "dark" | "system"',
          about: "As on EditedFiles.",
        },
        {
          name: "headingLevel",
          type: "2 | 3 | 4 | 5 | 6",
          default: "3",
          about: "Level of the row’s heading.",
        },
      ],
    },
    {
      name: "diffPaths",
      about:
        "Splits the old and new paths into parts and marks the ones that changed, as the tooltip does.",
      props: [
        {
          name: "from",
          type: "string",
          required: true,
          about: "The old path.",
        },
        { name: "to", type: "string", required: true, about: "The new path." },
      ],
    },
    {
      name: "ChangeCounts",
      about: "Shows counts such as +3 −2. A count of 0 is left out.",
      props: [
        {
          name: "added",
          type: "number",
          required: true,
          about: "Lines added.",
        },
        {
          name: "removed",
          type: "number",
          required: true,
          about: "Lines removed.",
        },
      ],
    },
    {
      name: "FileTypeIcon",
      about: "A colored icon chosen by file name. Screen readers skip it.",
      props: [
        {
          name: "path",
          type: "string",
          required: true,
          about: "A file name or path.",
        },
        { name: "className", type: "string", about: "Sets the size." },
      ],
    },
  ],
};
