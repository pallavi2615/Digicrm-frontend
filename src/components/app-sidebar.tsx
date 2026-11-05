// import { useState, useEffect } from "react";
// import { apiFetch } from "@/lib/api";
// import { Link, useRouterState } from "@/lib/router-compat";
// import * as LucideIcons from "lucide-react";
// import { ChevronDown, Settings } from "lucide-react";
// import {
//   Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
//   SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, useSidebar,
// } from "@/components/ui/sidebar";

// type NavModule = { key: string; name: string; icon: string; url: string; children: NavModule[] };
// type NavGroup = { group: string; modules: NavModule[] };

// export function AppSidebar() {
//   const { state } = useSidebar();
//   const collapsed = state === "collapsed";
//   const pathname = useRouterState({ select: (s) => s.location.pathname });
  
//   const [groups, setGroups] = useState<NavGroup[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [openKeys, setOpenKeys] = useState<Set<string>>(new Set());

//   useEffect(() => {
//     let mounted = true;
//     apiFetch<{ modules: NavGroup[] }>("/api/v1/tenants/my-modules")
//       .then((res) => {
//         if (mounted) {
//           setGroups(res.modules || []);
//           setIsLoading(false);
//         }
//       })
//       .catch((err) => {
//         console.error("Failed to load sidebar:", err);
//         if (mounted) setIsLoading(false);
//       });
//     return () => { mounted = false; };
//   }, []);

//   useEffect(() => {
//     if (!groups.length) return;
//     const newOpen = new Set(openKeys);
//     let changed = false;
    
//     groups.forEach(g => {
//       g.modules.forEach(m => {
//         if (m.children?.some(c => c.url === pathname)) {
//           if (!newOpen.has(m.key)) { newOpen.add(m.key); changed = true; }
//         }
//       });
//     });
//     if (changed) setOpenKeys(newOpen);
//   }, [pathname, groups]);

//   const toggleMenu = (key: string) => {
//     setOpenKeys(prev => {
//       const next = new Set(prev);
//       if (next.has(key)) next.delete(key);
//       else next.add(key);
//       return next;
//     });
//   };

//   const getIcon = (name: string) => (LucideIcons as any)[name] || LucideIcons.Circle;

//   // ⭐ 100% DYNAMIC URL RESOLVER (No Hardcoding)
//   const resolveUrl = (mod: NavModule, groupName: string) => {
//     // 1. Agar backend ne URL diya hai, toh wahi base URL hai
//     const baseUrl = mod.url || `/${mod.key}`;

//     // 2. Agar ye "FINTECH" group ka module hai, toh /fintech prefix laga do
//     // (Agar backend se pehle se /fintech aa raha hai, toh dobara mat lagao)
//     if (groupName.toUpperCase().includes("FINTECH") && !baseUrl.startsWith("/fintech")) {
//       return `/fintech${baseUrl}`;
//     }

//     // 3. Baaki groups (Core CRM, etc.) ke liye wahi URL return karo
//     return baseUrl;
//   };

//   const renderModule = (mod: NavModule, groupName: string, depth = 0) => {
//     const Icon = getIcon(mod.icon);
//     const hasChildren = mod.children && mod.children.length > 0;
//     const isOpen = openKeys.has(mod.key);
//     const finalUrl = resolveUrl(mod, groupName); // ⭐ Dynamic URL resolve
    
//     return (
//       <div key={mod.key} className={depth > 0 ? "ml-4 mt-1 border-l border-white/10 pl-2" : ""}>
//         <SidebarMenuItem>
//           {hasChildren ? (
//             <SidebarMenuButton onClick={() => toggleMenu(mod.key)} className="h-10 w-full justify-between gap-3 rounded-lg px-3 text-[14px] text-slate-300 hover:bg-white/10">
//               <span className="flex items-center gap-3">
//                 <Icon className="h-4.5 w-4.5 shrink-0" />
//                 <span>{mod.name}</span>
//               </span>
//               <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
//             </SidebarMenuButton>
//           ) : (
//             <SidebarMenuButton asChild isActive={pathname === finalUrl} className="h-10 gap-3 rounded-lg px-3 text-[14px] text-slate-300 hover:bg-white/10 data-[active=true]:bg-blue-600 data-[active=true]:text-white">
//               <Link to={finalUrl}>
//                 <Icon className="h-4.5 w-4.5 shrink-0" />
//                 <span>{mod.name}</span>
//               </Link>
//             </SidebarMenuButton>
//           )}
//         </SidebarMenuItem>

//         {hasChildren && isOpen && (
//           <div className="mt-1 space-y-0.5">
//             {mod.children.map(child => renderModule(child, groupName, depth + 1))}
//           </div>
//         )}
//       </div>
//     );
//   };

//   return (
//     <Sidebar collapsible="icon" className="**:data-[sidebar=sidebar]:bg-[linear-gradient(180deg,#0b1b45_0%,#07112b_100%)] **:data-[sidebar=sidebar]:text-slate-300 **:data-[sidebar=sidebar]:border-white/10">
//       <SidebarHeader className="border-b border-white/10 px-2 py-3">
//         <div className="flex items-center gap-3 px-1">
//           <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
//             <img src="/logo.png" alt="Logo" width={32} height={32} className="h-8 w-8 rounded-lg" />
//           </div>
//           {!collapsed && (
//             <div className="flex flex-col leading-tight">
//               <span className="text-[17px] font-bold text-white">DigiCRM AI</span>
//               <span className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Enterprise</span>
//             </div>
//           )}
//         </div>
//       </SidebarHeader>

//       <SidebarContent className="px-2 py-2 scrollbar-thin">
//         {isLoading ? (
//           <div className="p-4 text-sm text-slate-400">Loading menu...</div>
//         ) : (
//           groups.map((group) => (
//             <SidebarGroup key={group.group} className="py-1.5">
//               <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
//                 {group.group}
//               </div>
//               <SidebarGroupContent>
//                 <SidebarMenu className="gap-1">
//                   {/* ⭐ Yahan group.group pass kar rahe hain taaki resolveUrl ko pata chale */}
//                   {group.modules.map((mod) => renderModule(mod, group.group))}
//                 </SidebarMenu>
//               </SidebarGroupContent>
//             </SidebarGroup>
//           ))
//         )}

//         {/* <SidebarGroup className="py-1.5 mt-2 border-t border-white/10 pt-4">
//           <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">System</div>
//           <SidebarGroupContent>
//             <SidebarMenu className="gap-0.5">
//               <SidebarMenuItem>
//                 <SidebarMenuButton asChild className="h-10 gap-3 rounded-lg px-3 text-[14px] font-normal text-slate-300 hover:bg-white/10">
//                   <Link to="/team"><LucideIcons.Users className="h-4.5 w-4.5" /> <span>Teams & Invites</span></Link>
//                 </SidebarMenuButton>
//               </SidebarMenuItem>
//               <SidebarMenuItem>
//                 <SidebarMenuButton asChild className="h-10 gap-3 rounded-lg px-3 text-[14px] font-normal text-slate-300 hover:bg-white/10">
//                   <Link to="/tenant-billing"><LucideIcons.Wallet className="h-4.5 w-4.5" /> <span>Billing</span></Link>
//                 </SidebarMenuButton>
//               </SidebarMenuItem>
//               <SidebarMenuItem>
//                 <SidebarMenuButton asChild className="h-10 gap-3 rounded-lg px-3 text-[14px] font-normal text-slate-300 hover:bg-white/10">
//                   <Link to="/settings"><Settings className="h-4.5 w-4.5" /> <span>Settings</span></Link>
//                 </SidebarMenuButton>
//               </SidebarMenuItem>
//             </SidebarMenu>
//           </SidebarGroupContent>
//         </SidebarGroup> */}
//       </SidebarContent>
//     </Sidebar>
//   );
// }




import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { Link, useRouterState } from "@/lib/router-compat";
import * as LucideIcons from "lucide-react";
import { ChevronDown, Loader2 } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, useSidebar,
} from "@/components/ui/sidebar";

// ⭐ Backend ke exact response ke saath match karo
type NavChild = {
  key: string;
  title: string;
  icon: string;
  url: string;
  children: NavChild[];
};

type NavItem = {
  key: string;
  title: string;
  icon: string;
  url: string;
  parent_key: string | null;
  category: string;
  sort_order: number;
  children: NavItem[];
};

type NavGroup = {
  key: string;
  label: string;
  icon: string;
  items: NavItem[];
};

type MyModulesResponse = {
  modules: NavGroup[];
};

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const [groups, setGroups] = useState<NavGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  // API call
  useEffect(() => {
    let mounted = true;
    apiFetch<MyModulesResponse>("/api/v1/tenants/my-modules")
      .then((res) => {
        if (mounted) {
          console.log("🔍 Sidebar API:", res);
          setGroups(res?.modules || []);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load sidebar:", err);
        if (mounted) setIsLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  // Auto-open active items
  useEffect(() => {
    if (!groups?.length) return;
    const newOpen = new Set(openItems);
    let changed = false;

    groups.forEach(g => {
      (g?.items || []).forEach(item => {
        if ((item?.children || []).some(c => c.url === pathname)) {
          if (!newOpen.has(item.key)) {
            newOpen.add(item.key);
            changed = true;
          }
        }
      });
    });
    if (changed) setOpenItems(newOpen);
  }, [pathname, groups]);

  const toggleItem = (key: string) => {
    setOpenItems(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const getIcon = (name: string) => (LucideIcons as any)[name] || LucideIcons.Circle;

  // ⭐ Recursive render
  const renderModule = (mod: NavItem, depth = 0): React.ReactNode => {
    if (!mod) return null;

    const Icon = getIcon(mod.icon || "Circle");
    const hasChildren = (mod.children || []).length > 0;
    const isOpen = openItems.has(mod.key);
    const isActive = pathname === mod.url;

    return (
      <div key={mod.key} className={depth > 0 ? "ml-4 mt-1 border-l border-white/10 pl-2" : ""}>
        <SidebarMenuItem>
          {hasChildren ? (
            <SidebarMenuButton
              onClick={() => toggleItem(mod.key)}
              className="h-10 w-full justify-between gap-3 rounded-lg px-3 text-[14px] text-slate-300 hover:bg-white/10"
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{mod.title}</span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </SidebarMenuButton>
          ) : (
            <SidebarMenuButton
              asChild
              isActive={isActive}
              className="h-10 gap-3 rounded-lg px-3 text-[14px] text-slate-300 hover:bg-white/10 data-[active=true]:bg-blue-600 data-[active=true]:text-white"
            >
              <Link to={mod.url || "#"}>
                <Icon className="h-4 w-4 shrink-0" />
                <span>{mod.title}</span>
              </Link>
            </SidebarMenuButton>
          )}
        </SidebarMenuItem>

        {hasChildren && isOpen && (
          <div className="mt-1 space-y-0.5">
            {(mod.children || []).map(child => renderModule(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <Sidebar
      collapsible="icon"
      className="**:data-[sidebar=sidebar]:bg-[linear-gradient(180deg,#0b1b45_0%,#07112b_100%)]"
    >
      <SidebarHeader className="border-b border-white/10 px-2 py-3">
        <div className="flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
            <img src="/logo.png" alt="Logo" width={32} height={32} className="h-8 w-8 rounded-lg" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-[17px] font-bold text-white">DigiCRM AI</span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Enterprise</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2 scrollbar-thin">
        {isLoading ? (
          <div className="flex items-center gap-2 p-4 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading menu...
          </div>
        ) : (groups || []).length === 0 ? (
          <div className="p-4 text-sm text-slate-400">No modules found</div>
        ) : (
          (groups || []).map((group) => {
            if (!group) return null;

            const GroupIcon = getIcon(group.icon || "Layers");

            return (
              <SidebarGroup key={group.key} className="py-1.5">
                <div className="px-3 py-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <GroupIcon className="h-3 w-3" />
                  {group.label}
                </div>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-0.5">
                    {(group.items || []).map((item) => renderModule(item, 0))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            );
          })
        )}
      </SidebarContent>
    </Sidebar>
  );
}