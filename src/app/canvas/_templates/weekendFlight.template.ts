import type { CanvasTemplate } from "../_types/template";

export const weekendFlightTemplate: CanvasTemplate = {
  id: "weekend-flight",
  name: "Weekend Flight",
  description: "Quick getaway with flights, hotel & itinerary",
  emoji: "✈️",
  widgets: [
    {
      kind: "checklist",
      position: { x: 40, y: 60 },
      data: {
        title: "Packing List",
        items: [
          { id: "wf-1", text: "Passport / ID", done: false },
          { id: "wf-2", text: "Flight tickets (printed or app)", done: false },
          { id: "wf-3", text: "Chargers & adapters", done: false },
          { id: "wf-4", text: "2 outfits + extra", done: false },
          { id: "wf-5", text: "Toiletries (3-1-1 rule)", done: false },
          { id: "wf-6", text: "Medications", done: false },
          { id: "wf-7", text: "Credit cards & cash", done: false },
          { id: "wf-8", text: "Earphones / neck pillow", done: false },
        ],
      },
    },
    {
      kind: "reservations",
      position: { x: 360, y: 60 },
      data: {
        title: "Flights / Hotels / Rental Car",
        items: [
          { id: "wr-1", type: "flight", name: "Outbound Flight", confirmation: "ABC123" },
          { id: "wr-2", type: "flight", name: "Return Flight", confirmation: "XYZ789" },
          { id: "wr-3", type: "hotel", name: "Hotel", confirmation: "HTL456" },
          { id: "wr-4", type: "car", name: "Rental Car", confirmation: "" },
          { id: "wr-5", type: "restaurant", name: "Dinner Reservation", confirmation: "" },
        ],
      },
    },
    {
      kind: "calendar",
      position: { x: 800, y: 60 },
      data: {
        title: "Itinerary",
        days: [
          {
            date: "Day 1",
            items: [
              { id: "wi-1", text: "Morning flight" },
              { id: "wi-2", text: "Check in hotel" },
              { id: "wi-3", text: "Explore neighborhood" },
              { id: "wi-4", text: "Dinner out" },
            ],
          },
          {
            date: "Day 2",
            items: [
              { id: "wi-5", text: "Breakfast at cafe" },
              { id: "wi-6", text: "Sightseeing" },
              { id: "wi-7", text: "Museum / attraction" },
              { id: "wi-8", text: "Evening show" },
            ],
          },
          {
            date: "Day 3",
            items: [
              { id: "wi-9", text: "Late checkout" },
              { id: "wi-10", text: "Brunch" },
              { id: "wi-11", text: "Airport — return flight" },
            ],
          },
        ],
      },
    },
    {
      kind: "expense",
      position: { x: 360, y: 480 },
      data: {
        title: "Budget Tracker",
        members: [],
        entries: [
          { id: "we-1", paidBy: "Everyone", amount: 350, description: "Flights (round trip)", splitWith: "everyone" },
          { id: "we-2", paidBy: "Everyone", amount: 280, description: "Hotel (2 nights)", splitWith: "everyone" },
          { id: "we-3", paidBy: "Everyone", amount: 80, description: "Rental car", splitWith: "everyone" },
          { id: "we-4", paidBy: "Everyone", amount: 120, description: "Dining", splitWith: "everyone" },
          { id: "we-5", paidBy: "Everyone", amount: 60, description: "Activities & tickets", splitWith: "everyone" },
          { id: "we-6", paidBy: "Everyone", amount: 30, description: "Transport (Uber/taxi)", splitWith: "everyone" },
        ],
      },
    },
  ],
};
