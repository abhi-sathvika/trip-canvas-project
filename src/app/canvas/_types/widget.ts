export type WidgetKind = "checklist" | "calendar" | "expense" | "links" | "reservations" | "custom";

export interface WidgetPosition {
  x: number;
  y: number;
}

export interface WidgetSize {
  width: number;
  height: number;
}

// Per-widget data shapes
export interface ChecklistData {
  title: string;
  items: { id: string; text: string; done: boolean }[];
}

export interface CalendarData {
  title: string;
  days: { date: string; items: { id: string; text: string; time?: string }[] }[];
}

export interface TripMember {
  id: string;
  name: string;
  color: string;
}

export interface ExpenseData {
  title: string;
  members: TripMember[];
  entries: { id: string; paidBy: string; amount: number; description: string; splitWith: "everyone" | string[] }[];
}

export interface LinksData {
  title: string;
  links: { id: string; name: string; url: string; tag?: string }[];
}

export interface ReservationsData {
  title: string;
  items: {
    id: string;
    type: "hotel" | "flight" | "car" | "restaurant" | "other";
    name: string;
    confirmation?: string;
    link?: string;
  }[];
}

export interface CustomData {
  title: string;
  emoji: string;
  fields: { id: string; label: string; value: string }[];
  notes: string;
}

// Discriminated union
export type CanvasWidgetData =
  | { kind: "checklist"; data: ChecklistData }
  | { kind: "calendar"; data: CalendarData }
  | { kind: "expense"; data: ExpenseData }
  | { kind: "links"; data: LinksData }
  | { kind: "reservations"; data: ReservationsData }
  | { kind: "custom"; data: CustomData };

export type CanvasWidget = {
  id: string;
  position: WidgetPosition;
  size?: WidgetSize;
} & CanvasWidgetData;

// Helper to extract data type for a given kind
export type DataForKind<K extends WidgetKind> = Extract<CanvasWidgetData, { kind: K }>["data"];
