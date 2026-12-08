export type NoteKind = "document" | "markdown" | "html" | "canvas" | "database";
export type NotionRole = "page" | "row" | "embedded" | "template";
export interface PageLink {
  id: string;
  title: string;
  kind: NoteKind;
  icon?: string;
  role?: NotionRole;
}
export interface Note {
  expenseTarget?: { databaseId: string; rowId: string };
  expenseRedirect?: { databaseId: string; rowId: string };
  expenseHomeId?: string;
  expenseHomeCategory?: string;
  expenseReturnId?: string;
  expenseEditTarget?: { databaseId: string; rowId: string };
  expenseLedger?: { databaseId: string; categoryDatabaseId?: string; currency?: string; fields?: Record<string, string> };
  notionRole?: NotionRole;
  breadcrumbs?: PageLink[];
  parentPageId?: string | null;
  children?: PageLink[];
  record?: { databaseId: string; rowId: string };
  match_block?: string;
  match_excerpt?: string;
  id: string;
  title: string;
  kind: NoteKind;
  notebook_id: string;
  workspace_id: string;
  tags: string[];
  favorite: boolean;
  trashed: boolean;
  created_at: string;
  updated_at: string;
  list_created_at?: string;
  list_updated_at?: string;
  excerpt: string;
  content?: any;
  dailyDate?: string;
  yjs_state?: string;
  icon?: string;
  cover?: string;
  coverPosition?: { x: number; y: number };
  fontStyle?: "default" | "serif" | "mono";
  smallText?: boolean;
  pageFullWidth?: boolean;
  position?: number;
  source_url?: string;
  databaseSourceId?: string;
  source?: { provider?: string; id?: string; path?: string; file?: string; [key: string]: any };
}
export interface Notebook {
  virtualPage?: boolean;
  page?: PageLink;
  notionRoot?: boolean;
  rootPages?: PageLink[];
  childPages?: PageLink[];
  id: string;
  name: string;
  parent_id: string | null;
  workspace_id: string;
  icon?: string;
  position: number;
}
export interface Link {
  id: string;
  source: string;
  target: string;
  type: string;
  source_block?: string;
  target_block?: string;
  label?: string;
}
export interface Bootstrap {
  workspaces: { id: string; name: string }[];
  notebooks: Notebook[];
  tags?: { name: string; count: number }[];
  notes: Note[];
  settings: Record<string, any>;
  previewOrigin: string;
  counts: Record<string, number>;
  authRequired?: boolean;
  authMethod?: "google" | "token";
}
