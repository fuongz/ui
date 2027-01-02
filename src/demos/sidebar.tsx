// Also needs DropdownMenu: shadcn@latest add https://ui.phake.app/r/dropdown-menu.json
import { Collapsible } from "@base-ui/react/collapsible";
import Analytics01Icon from "@hugeicons/core-free-icons/Analytics01Icon";
import ArrowRight01Icon from "@hugeicons/core-free-icons/ArrowRight01Icon";
import Folder01Icon from "@hugeicons/core-free-icons/Folder01Icon";
import Home01Icon from "@hugeicons/core-free-icons/Home01Icon";
import InboxIcon from "@hugeicons/core-free-icons/InboxIcon";
import PlusSignIcon from "@hugeicons/core-free-icons/PlusSignIcon";
import Settings01Icon from "@hugeicons/core-free-icons/Settings01Icon";
import UnfoldMoreIcon from "@hugeicons/core-free-icons/UnfoldMoreIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#/registry/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "#/registry/ui/sidebar";

const pages = [
  { name: "Home", icon: Home01Icon },
  { name: "Inbox", icon: InboxIcon, count: 12 },
  { name: "Reports", icon: Analytics01Icon },
  { name: "Settings", icon: Settings01Icon },
];
const projects = ["Website", "Mobile app"];
const mark = "flex size-6 shrink-0 items-center justify-center text-xs";
const logo = `${mark} rounded-[calc(var(--radius)*0.4)] bg-foreground text-background`;
const avatar = `${mark} rounded-full bg-foreground/10 text-foreground`;

export default function SidebarDemo() {
  const [page, setPage] = useState("Home");

  return (
    <SidebarProvider
      storageKey="sidebar_demo"
      className="h-128 min-h-0 transform-gpu overflow-hidden rounded-xl border [--sidebar-height:100%]"
    >
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg">
                <span className={logo}>A</span>
                <span>Acme</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Work</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {pages.map(({ name, icon, count }, index) => (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton
                      isActive={page === name}
                      shortcut={["Alt", String(index + 1)]}
                      onClick={() => setPage(name)}
                    >
                      <HugeiconsIcon icon={icon} strokeWidth={2} />
                      <span>{name}</span>
                    </SidebarMenuButton>
                    {count && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupAction aria-label="New project">
              <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                <Collapsible.Root
                  defaultOpen
                  render={<SidebarMenuItem />}
                  className="group/folder"
                >
                  <Collapsible.Trigger render={<SidebarMenuButton />}>
                    <HugeiconsIcon icon={Folder01Icon} strokeWidth={2} />
                    <span>Design</span>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      strokeWidth={2}
                      className="ms-auto transition-transform group-data-open/folder:rotate-90 motion-reduce:transition-none rtl:-scale-x-100"
                    />
                  </Collapsible.Trigger>
                  <Collapsible.Panel>
                    <SidebarMenuSub>
                      {projects.map((name) => (
                        <SidebarMenuSubItem key={name}>
                          <SidebarMenuSubButton
                            isActive={page === name}
                            render={<button type="button" />}
                            onClick={() => setPage(name)}
                          >
                            <span>{name}</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </Collapsible.Panel>
                </Collapsible.Root>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<SidebarMenuButton size="lg" variant="outline" />}
                >
                  <span className={avatar}>AL</span>
                  <span>Ada Lovelace</span>
                  <HugeiconsIcon
                    icon={UnfoldMoreIcon}
                    strokeWidth={2}
                    className="ms-auto text-muted-foreground"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" className="w-52">
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset render={<div />}>
        <header className="flex h-14 shrink-0 items-center gap-2 px-4">
          <SidebarTrigger />
          <h3 className="truncate text-sm font-medium">{page}</h3>
        </header>
        <div className="grid flex-1 grid-rows-[5rem_1fr] gap-3 p-4 pt-0">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-muted" />
            <div className="rounded-xl bg-muted" />
            <div className="rounded-xl bg-muted" />
          </div>
          <div className="rounded-xl bg-muted" />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
