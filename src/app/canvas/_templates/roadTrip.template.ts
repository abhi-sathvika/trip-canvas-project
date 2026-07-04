import type { CanvasTemplate } from "../_types/template";

export const roadTripTemplate: CanvasTemplate = {
  id: "road-trip",
  name: "Road Trip",
  description: "Plan your road trip with stops, costs, and packing",
  emoji: "🚗",
  widgets: [
    {
      kind: "checklist",
      position: { x: 40, y: 60 },
      data: {
        title: "Road Trip Packing",
        items: [
          { id: "rt-1", text: "Snacks & drinks", done: false },
          { id: "rt-2", text: "Phone charger", done: false },
          { id: "rt-3", text: "First aid kit", done: false },
          { id: "rt-4", text: "Roadside emergency kit", done: false },
          { id: "rt-5", text: "Sunglasses", done: false },
          { id: "rt-6", text: "Cash & cards", done: false },
          { id: "rt-7", text: "Paper maps (backup)", done: false },
          { id: "rt-8", text: "Blankets & pillows", done: false },
        ],
      },
    },
    {
      kind: "calendar",
      position: { x: 360, y: 60 },
      data: {
        title: "Route Plan (Day by Day)",
        days: [
          { date: "Day 1", items: [
            { id: "rc-1", text: "Depart home" },
            { id: "rc-2", text: "Stop: Lunch at roadside diner" },
            { id: "rc-3", text: "Arrive Stop 1" },
          ]},
          { date: "Day 2", items: [
            { id: "rc-4", text: "Explore Stop 1" },
            { id: "rc-5", text: "Scenic drive" },
            { id: "rc-6", text: "Arrive Stop 2" },
          ]},
          { date: "Day 3", items: [
            { id: "rc-7", text: "Morning hike" },
            { id: "rc-8", text: "Drive to final destination" },
            { id: "rc-9", text: "Check in" },
          ]},
          { date: "Day 4", items: [
            { id: "rc-10", text: "Explore destination" },
            { id: "rc-11", text: "Local dinner" },
          ]},
          { date: "Day 5", items: [
            { id: "rc-12", text: "Return drive" },
            { id: "rc-13", text: "Arrive home" },
          ]},
        ],
      },
    },
    {
      kind: "links",
      position: { x: 800, y: 60 },
      data: {
        title: "Stops & Places to Visit",
        links: [
          { id: "rl-1", name: "Google Maps Route", url: "https://maps.google.com", tag: "maps" },
          { id: "rl-2", name: "GasBuddy", url: "https://www.gasbuddy.com", tag: "fuel" },
          { id: "rl-3", name: "Roadtrippers", url: "https://roadtrippers.com", tag: "planning" },
          { id: "rl-4", name: "Yelp - Restaurants", url: "https://yelp.com", tag: "food" },
          { id: "rl-5", name: "National Parks", url: "https://www.nps.gov", tag: "nature" },
        ],
      },
    },
    {
      kind: "expense",
      position: { x: 800, y: 420 },
      data: {
        title: "Trip Costs",
        members: [],
        entries: [
          { id: "re-1", paidBy: "Everyone", amount: 200, description: "Gas", splitWith: "everyone" },
          { id: "re-2", paidBy: "Everyone", amount: 150, description: "Hotel Night 1", splitWith: "everyone" },
          { id: "re-3", paidBy: "Everyone", amount: 150, description: "Hotel Night 2", splitWith: "everyone" },
          { id: "re-4", paidBy: "Everyone", amount: 80, description: "Food & Snacks", splitWith: "everyone" },
          { id: "re-5", paidBy: "Everyone", amount: 40, description: "Tolls & Parking", splitWith: "everyone" },
        ],
      },
    },
  ],
};
