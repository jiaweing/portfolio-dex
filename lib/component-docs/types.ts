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
  group: "Print" | "Motion" | "Interface" | "Decor";
  usage: { imports: string; code: string };
  props: PropTable[];
  /** Setup the component needs beyond installing it */
  notes?: string[];
}

export interface RegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: { path: string; type: string }[];
}

export interface ComponentDoc extends ComponentDocExtra {
  name: string;
  title: string;
  description: string;
  type: string;
  dependencies: string[];
  registryDependencies: string[];
  files: { path: string; type: string }[];
}
