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
    done: "Copied",
    failed: "Failed",
    command: "install command",
    packages: "package command",
    preview: "preview code",
    doneMessage: (what: string) => `Copied ${what}.`,
    failedMessage:
      "Could not copy. The code is selected, so press your copy shortcut.",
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
    keysHint: "Press these keys on your keyboard to see them go down.",
    // It changes the whole site's theme; the header's button is "Theme".
    themeDemo: (mode?: "system" | "light" | "dark") =>
      mode
        ? `Demo toggle, theme: ${{ system: "System", light: "Light", dark: "Dark" }[mode]}`
        : "Demo toggle",
  },
  installation: {
    title: "Installation · phake",
    description: "Install any item with one shadcn command.",
    // A soft hyphen: with large text on a narrow screen it breaks here.
    heading: "Instal\u00adlation",
    add: "Add an item",
    addHint: "Start with the theme. Each item’s page has its own command.",
    themeLink: "About the theme",
    names: "Use short names",
    namesHint:
      "Optional. Merge this into your project’s components.json to write @phake/button in place of the full address.",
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
      requires: "Install these too, each by its Manual tab.",
      css: "Add this CSS to your global stylesheet.",
      files: (count: number) =>
        plural.select(count) === "one"
          ? "Add this file to your project."
          : "Add these files to your project.",
      paths: "Change the import paths to match your project’s aliases.",
    },
    preview: "Preview",
    code: "Code",
    view: "View",
    usage: "Usage",
    payload: "JSON payload",
    props: "Props",
    prop: {
      name: "Prop",
      type: "Type",
      default: "Default",
      description: "Description",
      none: "none",
      required: "Required",
    },
    onThisPage: "On this page",
    // Copy for AI: the page as Markdown.
    ai: {
      labels: { action: "Copy for AI", done: "Copied", failed: "Failed" },
      // Ends the button's name and the "Copied …" message.
      what: "as Markdown",
      failed:
        "Could not copy. The Markdown is selected below, so press your copy shortcut.",
      field: "Page as Markdown",
      close: "Close",
      page: "Page",
    },
    credit: {
      title: "Inspired by",
      based: "Based on",
      inspired: {
        parts: "The division into parts is inspired by",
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
    motion: { pause: "Pause spinners", play: "Play spinners" },
    button: {
      names: { default: "Default", outline: "Outline" },
      working: "Working…",
    },
    frame: { header: "Header", panel: "Panel" },
    palette: { search: "Search", rows: ["Calendar", "Search emoji"] },
    tabs: {
      settings: "Settings",
      account: { name: "Account", body: "Your name and email." },
      password: { name: "Password", body: "Change how you sign in." },
      team: { name: "Team", body: "Who can see this." },
    },
  },
  notFound: {
    title: "Not found · phake",
    description: "This page does not exist.",
    heading: "404",
    body: "There is nothing at this address.",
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
  button: [
    {
      name: "Button",
      inherits: "Also takes every prop of the Base UI Button.",
      props: [
        {
          name: "variant",
          type: '"default" | "outline" | "secondary" | "ghost" | "destructive" | "link"',
          default: '"default"',
          about:
            "Its look. Default, outline, secondary and destructive are keycaps.",
        },
        {
          name: "size",
          type: '"default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"',
          default: '"default"',
          about: "Its size. The icon sizes are square until they show a key.",
        },
        {
          name: "processing",
          type: "boolean",
          about:
            "Shows a spinner and ignores presses; focus stays. The button announces nothing itself: announce the result yourself, for example in a status region.",
        },
        {
          name: "kbd",
          type: "ReactNode",
          about:
            "A shortcut shown as a key, one key per array entry. It binds no keys; if your app binds it, also set aria-keyshortcuts.",
        },
      ],
    },
    {
      name: "buttonVariants",
      about:
        "A function: it takes variant, size and className and returns the classes, to style a link as a button.",
      props: [],
    },
  ],
  spinner: [
    {
      name: "Spinner",
      inherits:
        "Also takes every attribute of <svg>. Its name is “Loading”; change it with aria-label.",
      props: [
        {
          name: "variant",
          type: '"default" | "snake" | "split" | "wave"',
          default: '"default"',
          about: "The animation. With reduced motion, it pulses instead.",
        },
        {
          name: "strokeWidth",
          type: "number",
          default: "2",
          about: "Line width in a 24px box, for default and snake.",
        },
      ],
    },
  ],
  kbd: [
    {
      name: "Kbd",
      inherits: "Also takes every attribute of <kbd>.",
      props: [
        {
          name: "variant",
          type: '"raised" | "flat"',
          default: '"raised"',
          about: "Raised like a key, or flat and quiet.",
        },
      ],
    },
    {
      name: "KbdGroup",
      about: "Holds the keys of one shortcut or sequence.",
      inherits: "Takes the attributes of a <div> and renders a <kbd>.",
      props: [],
    },
  ],
  "live-keys": [
    {
      name: "LiveKeys",
      about:
        "Takes no props. Mount it once. It reads the text of each Kbd, one key each; set data-key on a Kbd when its text is not the key name. Keys in a disabled button stay still.",
      note: "In a field, keys move only while ⌘ or Ctrl is held. macOS does not report another key’s release while ⌘ is held, so that key stays down until you release ⌘.",
      props: [],
    },
  ],
  tabs: [
    {
      name: "Tabs",
      inherits:
        "Also takes the other props of the Base UI Tabs root, such as value, defaultValue and onValueChange.",
      note: "The marker starts to slide after the first choice by click or key. Until then, a value set in code, such as a stored one, is simply there.",
      props: [
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"horizontal"',
          about: "Which way the tabs run, and which arrow keys move.",
        },
      ],
    },
    {
      name: "TabsList",
      inherits:
        "Also takes the other props of the Base UI Tabs list. Set activateOnFocus to choose a tab as the arrow keys reach it.",
      note: "The ghost pill suits the page. On a gray surface, color it from the list, for example with *:data-[slot=tabs-indicator]:bg-background.",
      props: [
        {
          name: "variant",
          type: '"default" | "line" | "ghost"',
          default: '"default"',
          about:
            "A pill in a box, a line along the chosen tab, or a pill with no box.",
        },
      ],
    },
    {
      name: "TabsTrigger",
      inherits: "Takes the props of the Base UI Tabs tab.",
      props: [],
    },
    {
      name: "TabsContent",
      inherits: "Takes the props of the Base UI Tabs panel.",
      props: [],
    },
    {
      name: "tabsListVariants",
      about: "A function: it takes variant and returns the list’s classes.",
      props: [],
    },
  ],
  frame: [
    {
      name: "Frame",
      about:
        "The gray shell. Its corners follow --radius; set --frame-radius to change one frame.",
      inherits:
        "Takes the attributes of a <div>. Set render to change the element.",
      props: [],
    },
    {
      name: "FrameHeader",
      about: "The first row, on the gray.",
      inherits:
        "Takes the attributes of a <div>. Set render to change the element.",
      props: [],
    },
    {
      name: "FrameTitle",
      inherits:
        "Takes the attributes of a <div>. Set render to the heading level your page needs.",
      props: [],
    },
    {
      name: "FrameDescription",
      inherits:
        "Takes the attributes of a <p>. Set render to change the element.",
      props: [],
    },
    {
      name: "FramePanel",
      about: "A panel in the page’s color. Several stack with a small gap.",
      note: "It has padding of its own; pass p-0 for rows or code that reach its edges.",
      inherits:
        "Takes the attributes of a <div>. Set render to change the element.",
      props: [],
    },
    {
      name: "FrameFooter",
      about: "The last row, on the gray.",
      inherits:
        "Takes the attributes of a <div>. Set render to change the element.",
      props: [],
    },
  ],
  "theme-toggle": [
    {
      name: "ThemeToggle",
      inherits:
        "Also takes the other props of Button, except value, defaultValue and children.",
      props: [
        {
          name: "value",
          type: "string | undefined",
          required: true,
          about:
            "The current mode: system, light or dark. Pass undefined until you know it.",
        },
        {
          name: "onValueChange",
          type: `(value: ${mode}) => void`,
          required: true,
          about: "Gets the next mode on each press.",
        },
        {
          name: "modes",
          type: `readonly (${mode})[]`,
          default: '["system", "light", "dark"]',
          about: "The modes a press steps through, in order.",
        },
        {
          name: "getLabel",
          type: `(value: ${mode} | undefined) => string`,
          default: "defaultLabel",
          about:
            "The button’s name and tooltip. By default it reads like “Theme: System”.",
        },
        {
          name: "variant",
          type: "as on Button",
          default: '"outline"',
          about: "The button’s look.",
        },
        {
          name: "size",
          type: "as on Button",
          default: '"icon"',
          about: "The button’s size.",
        },
      ],
    },
    {
      name: "spreadTheme",
      about:
        "A function for your own theme control. It spreads the change from an element; with reduced motion or no support it changes at once.",
      props: [
        {
          name: "origin",
          type: "Element",
          required: true,
          about: "The circle starts at its middle.",
        },
        {
          name: "apply",
          type: "() => void",
          required: true,
          about: "Changes the theme before it returns.",
        },
        {
          name: "spread",
          type: "boolean",
          default: "true",
          about: "Set false to change the theme with no circle.",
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
            "Set false to filter the rows yourself, for example on a server. Submenus still filter their own rows.",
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
            "Name used for search and passed to onSelect. Must be unique in its list. Without it, the row’s label is used.",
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
            "Rows of this row’s submenu. Open it with →, a right click or the bar. Enter works too if there’s no onSelect.",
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
};
