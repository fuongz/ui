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
  select: [
    {
      name: "Select",
      about:
        "Holds the value. It reads each item’s text from the SelectItem elements inside it.",
      note: "With no items to show, set disabled.",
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
      about: "What the row opens. className styles the box inside the panel.",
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
        "Plays the circle animation from your own theme control. Where the browser can’t, or reduced motion is on, the theme just changes.",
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
  "edited-files": [
    {
      name: "EditedFiles",
      inherits: "Takes all <section> props.",
      about: "The files one change touched. An empty list draws nothing.",
      note: "numbered: the line numbers are the file’s own. partial: only part of the change is known. cut: you sent only the start of a long patch. The diff viewer loads with the first open row.",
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
            "Called when a row opens. Return { patch, numbered, partial, cut }. Pass null while you are not ready; the placeholder stays. A rejection shows Try again.",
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
            "Change its rev after each edit, so an open row reads the diff again.",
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
        "Splits a renamed path’s two sides into parts and marks the ones that changed, as the tooltip does.",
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
      about: "+3 −2. A side that is 0 is left out.",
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
      about: "A colored icon by file name. Screen readers skip it.",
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
