import { Complaint } from "./types";

export const MOCK_COMPLAINTS: Complaint[] = [
  {
    id: "CMP-001",
    userId: "us-101",
    userName: "Rajesh Kumar",
    category: "Road",
    description: "Large pothole near the main entrance of the village primary school. It's dangerous for kids during monsoon.",
    status: "In Progress",
    createdAt: "2024-04-20T10:30:00Z",
    location: "Near Primary School, North Ward",
    imageUrl: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?q=80&w=600&auto=format&fit=crop",
    expectedCompletionDate: "2024-05-15",
    timeline: [
      {
        id: "t1",
        status: "Pending",
        date: "2024-04-20T10:30:00Z",
        description: "Complaint registered by Rajesh Kumar."
      },
      {
        id: "t2",
        status: "In Progress",
        date: "2024-04-22T09:00:00Z",
        description: "Site inspection completed by Junior Engineer."
      }
    ]
  },
  {
    id: "CMP-002",
    userId: "us-101",
    userName: "Rajesh Kumar",
    category: "Water",
    description: "The overhead tank supply pipe is leaking severely near the water collection point.",
    status: "Pending",
    createdAt: "2024-04-25T14:15:00Z",
    location: "Main Chowk, Ward 3",
    timeline: [
      {
        id: "t3",
        status: "Pending",
        date: "2024-04-25T14:15:00Z",
        description: "Complaint registered by Rajesh Kumar."
      }
    ]
  },
  {
    id: "CMP-003",
    userId: "us-102",
    userName: "Savitri Devi",
    category: "Sanitation",
    description: "The drainage line is choked near the community center, causing overflow on the street.",
    status: "Completed",
    createdAt: "2024-04-10T08:00:00Z",
    location: "Community Center Lane",
    expectedCompletionDate: "2024-04-12",
    timeline: [
      {
        id: "t4",
        status: "Pending",
        date: "2024-04-10T08:00:00Z",
        description: "Complaint registered."
      },
      {
        id: "t5",
        status: "In Progress",
        date: "2024-04-11T10:00:00Z",
        description: "Sanitation team dispatched."
      },
      {
        id: "t6",
        status: "Completed",
        date: "2024-04-12T16:00:00Z",
        description: "Drainage cleared and sanitized."
      }
    ]
  },
  {
    id: "CMP-004",
    userId: "us-103",
    userName: "Amit Singh",
    category: "Electricity",
    description: "Street light near the temple has been flickering and now stopped working completely.",
    status: "Forwarded",
    createdAt: "2024-04-26T18:30:00Z",
    location: "Temple Road",
    forwardedTo: "State Electricity Board",
    forwardedContact: "Assistant Engineer (SEB) - 9876543210",
    timeline: [
      {
        id: "t7",
        status: "Pending",
        date: "2024-04-26T18:30:00Z",
        description: "Complaint registered."
      },
      {
        id: "t8",
        status: "Forwarded",
        date: "2024-04-27T11:00:00Z",
        description: "Matter escalated to State Electricity Board as it involves high-tension transformer components."
      }
    ]
  }
];
