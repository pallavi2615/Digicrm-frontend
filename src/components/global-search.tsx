import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@/lib/router-compat";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

import * as Icons from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth, type AppRole } from "@/hooks/use-auth";
import { activeTenantId } from "@/lib/tenant-context";
import { MODULES, can, moduleFor } from "@/lib/permissions";

interface SearchItem {
  id: string;
  label: string;
  route: string;
  group: string;
  keywords?: string[];
  icon: React.ElementType;
}

interface Props {
  open: boolean;
  onOpenChange: (value: boolean) => void;
}

interface MenuNode {
  key: string;
  title: string;
  url: string;
  icon: string;
  children?: MenuNode[];
}
type Menu = { modules: { label: string; items: MenuNode[] }[] };
type Access = { role: AppRole; permissions: Record<string, string[]>; nav: Record<string, boolean> };

function availablePages(menu: Menu, access: Access): SearchItem[] {
  const pages = new Map<string, SearchItem>();
  const dependencies: Record<string, string> = { tickets: "tasks", proposals: "pipeline" };
  function visit(node: MenuNode, group: string) {
    const route = node.url?.split(/[?#]/)[0].replace(/\/+$/, "");
    const key = node.key.replace(/_/g, "-");
    const keyedRule = moduleFor(key);
    const rule = MODULES.find(m => m.route === route && m.key !== "user-roles")
      ?? MODULES.filter(m => m.route && route?.startsWith(m.route + "/"))
        .sort((a, b) => b.route!.length - a.route!.length)[0];
    const keys = new Set([node.key, key, rule?.key, dependencies[key], dependencies[rule?.key ?? ""]]);
    let granted = false;
    for (const k of keys) {
      if (!k) continue;
      const actions = access.permissions[k];
      if (actions !== undefined && !actions.includes("view")) return;
      if (access.nav[k] === false) return;
      if (actions?.includes("view") || access.nav[k] === true) granted = true;
    }
    if (keyedRule && !can([access.role], keyedRule.key, "view")) return;
    if (rule && !can([access.role], rule.key, "view")) return;
    if (node.children?.length) {
      node.children.forEach(child => visit(child, group));
      return;
    }
    if (!route?.startsWith("/") || route.startsWith("//") || pages.has(route)) return;
    if (!rule && !keyedRule && !granted) return;
    if (/^\/(admin|onboarding|settings-cms)([-/]|$)/.test(route) && access.role !== "super_admin") return;
    pages.set(route, {
      id: route, route: node.url, group, label: node.title,
      icon: (Icons as unknown as Record<string, React.ElementType>)[node.icon] || Icons.Circle,
    });
  }
  menu.modules.forEach(group => group.items.forEach(node => visit(node, group.label)));
  return [...pages.values()];
}

export function GlobalSearch({ open, onOpenChange }: Props) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { user } = useAuth();
  const scope = user ? `${user.id}:${user.role}:${activeTenantId() ?? user.tenant_id}` : "";
  const [result, setResult] = useState<{ scope: string; pages: SearchItem[]; error?: boolean } | null>(null);

  useEffect(() => {
    let current = true;
    setResult(null);
    if (!open || !scope) return;
    Promise.all([
      apiFetch<Menu>("/api/v1/tenants/my-modules"),
      apiFetch<Access>("/api/v1/auth/my-permissions"),
    ]).then(([menu, access]) => {
      if (current) setResult({ scope, pages: availablePages(menu, access) });
    }).catch(() => {
      if (current) setResult({ scope, pages: [], error: true });
    });
    return () => { current = false; };
  }, [open, scope]);

  const searchableItems = open && result?.scope === scope ? result.pages : [];

  const filteredItems = useMemo(() => {
    const term = q.trim().toLowerCase();

    if (!term) {
      return searchableItems;
    }

    return searchableItems.filter((item) => {
      const searchableText = [
        item.label,
        item.group,
        item.route,
        ...(item.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(term);
    });
  }, [q, searchableItems]);

  /*
   * Group results by sidebar section.
   */
  const groupedResults = useMemo(() => {
    const groups = new Map<string, SearchItem[]>();

    for (const item of filteredItems) {
      const existing = groups.get(item.group) ?? [];
      existing.push(item);
      groups.set(item.group, existing);
    }

    return Array.from(groups.entries());
  }, [filteredItems]);

  useEffect(() => {
    if (!open) {
      setQ("");
    }
  }, [open]);

  const go = (route: string) => {
    onOpenChange(false);

    navigate({
      to: route as any,
    });
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <CommandInput
        placeholder="Search pages, tabs, CRM..."
        value={q}
        onValueChange={setQ}
      />

      <CommandList>
        <CommandEmpty>
          {result?.scope !== scope ? "Loading modules…" : result.error ? "Could not load modules." : "No matching module found."}
        </CommandEmpty>

        {groupedResults.map(
          ([group, items], index) => (
            <div key={group}>
              {index > 0 && <CommandSeparator />}

              <CommandGroup heading={group}>
                {items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <CommandItem
                      key={item.id}
                      value={`${item.label} ${item.group} ${item.route}`}
                      onSelect={() =>
                        go(item.route)
                      }
                    >
                      <Icon className="mr-2 h-4 w-4" />

                      <div className="flex flex-col">
                        <span>
                          {item.label}
                        </span>

                        {item.group && (
                          <span className="text-xs text-muted-foreground">
                            {item.group}
                          </span>
                        )}
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </div>
          )
        )}
      </CommandList>
    </CommandDialog>
  );
}