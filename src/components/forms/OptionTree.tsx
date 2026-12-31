import { useState } from "react";
import { ChevronDown, ChevronRight, CornerDownRight, Plus, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger,
  DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export const separator = " › ";
export type Branch = { name: string; children: Branch[] };

export function parseTree(options: string[]) {
  const roots: Branch[] = [];
  for (const option of options) {
    let level = roots;
    for (const name of option.split(separator)) {
      let node = level.find(item => item.name === name);
      if (!node) {
        node = { name, children: [] };
        level.push(node);
      }
      level = node.children;
    }
  }
  return roots;
}

export function paths(nodes: Branch[], parents: string[] = []): string[] {
  const seen = new Set<string>();
  return nodes.flatMap(node => {
    const label = node.name.trim();
    if (!label || label.includes("›")) throw Error("Enter an option name without the › character.");
    if (seen.has(label.toLowerCase())) throw Error("Options under the same parent must have different names.");
    seen.add(label.toLowerCase());
    const path = [...parents, label];
    return node.children.length ? paths(node.children, path) : [path.join(separator)];
  });
}

type EditorProps = { nodes: Branch[]; change: (nodes: Branch[]) => void; disabled: boolean };
function BranchRow({ node, change, remove, disabled }: {
  node: Branch; change: (value: Branch) => void; remove: () => void; disabled: boolean;
}) {
  const [open, setOpen] = useState(true);
  const children = node.children;
  return <div className="space-y-1">
    <div className="flex items-center gap-1">
      <button type="button" className="p-1 disabled:opacity-30" disabled={!children.length || disabled}
        aria-expanded={open} aria-label="Toggle children" onClick={() => setOpen(!open)}>
        {open && children.length ? <ChevronDown size={15}/> : <ChevronRight size={15}/>}
      </button>
      <input className="h-8 min-w-0 flex-1 rounded-md border bg-background px-2 text-sm"
        autoFocus={!node.name} aria-label="Option name" placeholder="Option name" maxLength={120}
        value={node.name} disabled={disabled} onChange={e => change({...node, name:e.target.value})}/>
      <button type="button" className="p-1 text-destructive" disabled={disabled} aria-label="Remove option"
        onClick={() => { if (!children.length || window.confirm("Remove this option and all its children?")) remove(); }}>
        <Trash2 size={15}/>
      </button>
    </div>
    <div className="ml-3 border-l pl-2">
      {open && <Rows nodes={children} disabled={disabled} change={next => change({...node, children:next})}/>}
      <button type="button" className="flex items-center gap-1 px-1 py-0.5 text-xs text-blue-600"
        disabled={disabled} onClick={() => {
          setOpen(true);
          change({...node,children:[...children,{name:"",children:[]}]});
        }}><CornerDownRight size={16}/> Add child</button>
    </div>
  </div>;
}
function Rows({nodes, change, disabled}: EditorProps) {
  return <>{nodes.map((node, i) => <BranchRow key={i} node={node} disabled={disabled}
    change={next => change(nodes.map((item, j) => j === i ? next : item))}
    remove={() => change(nodes.filter((_, j) => j !== i))}/>)}</>;
}
export function OptionTree(props: EditorProps) {
  return <div className="space-y-2 overflow-auto rounded-lg border p-3">
    <div className="flex items-center justify-between text-sm font-medium">Options
      <button type="button" disabled={props.disabled} className="rounded-md bg-primary/10 p-1 text-primary"
        aria-label="Add parent option" title="Add parent option"
        onClick={() => props.change([...props.nodes,{name:"",children:[]}])}><Plus size={17}/></button>
    </div>
    <Rows {...props}/>
  </div>;
}

function MenuLevel({ nodes, parents, value, change }: {
  nodes: Branch[]; parents: string[]; value: string; change: (path: string) => void;
}) {
  return <>{nodes.map(node => {
    const parts = [...parents, node.name];
    const path = parts.join(separator);
    if (!node.children.length) {
      return <DropdownMenuItem key={path} onSelect={() => change(path)}
        className={value === path ? "bg-accent font-semibold" : ""}>
        <span className="break-words">{node.name}</span>
      </DropdownMenuItem>;
    }
    return <DropdownMenuSub key={path}>
      <DropdownMenuSubTrigger>{node.name}</DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent collisionPadding={8}
          className="z-[100] min-w-40 max-w-[80vw] max-h-[min(20rem,var(--radix-dropdown-menu-content-available-height))] overflow-y-auto">
          <MenuLevel nodes={node.children} parents={parts} value={value} change={change}/>
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>;
  })}</>;
}

export function Cascade({id, options, value, disabled, required, change}: {
  id:string; options:string[]; value:string; disabled:boolean; required:boolean; change:(value:string)=>void;
}) {
  const label = value.split(separator).reverse().join(", ");
  return <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <button id={id} type="button" disabled={disabled} title={label}
        className="flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-left text-sm focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
        <span className="truncate">{label || "Select an option"}</span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-60"/>
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" collisionPadding={8}
      className="z-[100] w-[var(--radix-dropdown-menu-trigger-width)] max-h-[min(20rem,var(--radix-dropdown-menu-content-available-height))]">
      {!required && value && <DropdownMenuItem onSelect={() => change("")}>Clear selection</DropdownMenuItem>}
      <MenuLevel nodes={parseTree(options)} parents={[]} value={value} change={change}/>
    </DropdownMenuContent>
  </DropdownMenu>;
}
