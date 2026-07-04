import type { WidgetKind } from "../_types/widget";
import type { ChecklistData, CalendarData, ExpenseData, LinksData, ReservationsData, CustomData } from "../_types/widget";
import ChecklistWidget from "../_components/widgets/ChecklistWidget";
import CalendarWidget from "../_components/widgets/CalendarWidget";
import ExpenseWidget from "../_components/widgets/ExpenseWidget";
import LinksWidget from "../_components/widgets/LinksWidget";
import ReservationsWidget from "../_components/widgets/ReservationsWidget";
import CustomWidget from "../_components/widgets/CustomWidget";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface WidgetRegistryEntry {
  label: string;
  emoji: string;
  description: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createDefaultData: () => any;
}

export const WIDGET_REGISTRY: Record<WidgetKind, WidgetRegistryEntry> = {
  checklist: {
    label: "Checklist",
    emoji: "✅",
    description: "Packing lists, to-dos",
    component: ChecklistWidget,
    createDefaultData: (): ChecklistData => ({
      title: "Checklist",
      items: [
        { id: crypto.randomUUID(), text: "Item 1", done: false },
        { id: crypto.randomUUID(), text: "Item 2", done: false },
      ],
    }),
  },
  calendar: {
    label: "Itinerary",
    emoji: "📅",
    description: "Day-by-day trip plan",
    component: CalendarWidget,
    createDefaultData: (): CalendarData => ({
      title: "Trip Itinerary",
      days: [
        { date: new Date().toISOString().split("T")[0], items: [
          { id: crypto.randomUUID(), text: "Arrive" },
          { id: crypto.randomUUID(), text: "Check in" },
        ]},
        {
          date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
          items: [
            { id: crypto.randomUUID(), text: "Explore" },
            { id: crypto.randomUUID(), text: "Dinner" },
          ],
        },
      ],
    }),
  },
  expense: {
    label: "Expenses",
    emoji: "💰",
    description: "Track costs & budget",
    component: ExpenseWidget,
    createDefaultData: (): ExpenseData => ({
      title: "Trip Expenses",
      members: [],
      entries: [],
    }),
  },
  links: {
    label: "Links",
    emoji: "🔗",
    description: "Places, maps, bookmarks",
    component: LinksWidget,
    createDefaultData: (): LinksData => ({
      title: "Useful Links",
      links: [{ id: crypto.randomUUID(), name: "Google Maps", url: "https://maps.google.com", tag: "maps" }],
    }),
  },
  reservations: {
    label: "Reservations",
    emoji: "🏨",
    description: "Flights, hotels, rentals",
    component: ReservationsWidget,
    createDefaultData: (): ReservationsData => ({
      title: "Reservations",
      items: [
        { id: crypto.randomUUID(), type: "flight", name: "Flight", confirmation: "" },
        { id: crypto.randomUUID(), type: "hotel", name: "Hotel", confirmation: "" },
      ],
    }),
  },
  custom: {
    label: "Custom",
    emoji: "📝",
    description: "Your own custom widget",
    component: CustomWidget,
    createDefaultData: (): CustomData => ({
      title: "Custom Widget",
      emoji: "📝",
      fields: [],
      notes: "",
    }),
  },
};

export function getWidgetConfig(kind: WidgetKind): WidgetRegistryEntry {
  return WIDGET_REGISTRY[kind];
}
