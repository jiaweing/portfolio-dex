export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface PropTable {
  /** The component or function the rows belong to */
  of: string;
  rows: PropRow[];
}

export interface ComponentDocExtra {
  /** Sidebar group */
  group:
    | "Styles"
    | "Print"
    | "Motion"
    | "Interface"
    | "Reading"
    | "Data"
    | "Play"
    | "Decor";
  usage: { imports: string; code: string; lang?: "tsx" | "css" };
  props: PropTable[];
  /** Setup the component needs beyond installing it */
  notes?: string[];
  /** "bleed" lets the demo fill the preview box edge to edge, for a demo
      that is a scene of its own. The default pads and centres it. */
  preview?: "bleed";
}

/** CSS rules in a registry item: selectors to declarations, or at-rules
    wrapping more of the same */
export interface RegistryCss {
  [selector: string]: string | RegistryCss;
}

/** A file of a registry item. `target` is where it lands when the item
    keeps its own folders, as the 3D room does. It starts with a shadcn
    placeholder such as @components/, so it follows the user's aliases. */
export interface RegistryFile {
  path: string;
  type: string;
  target?: string;
}

export interface RegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files?: RegistryFile[];
  css?: RegistryCss;
}

export interface ComponentDoc extends ComponentDocExtra {
  name: string;
  title: string;
  description: string;
  type: string;
  dependencies: string[];
  registryDependencies: string[];
  files: RegistryFile[];
  css?: RegistryCss;
}
