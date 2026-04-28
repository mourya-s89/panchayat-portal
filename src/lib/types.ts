export type ComplaintStatus = 'Pending' | 'In Progress' | 'Completed' | 'Forwarded';

export type Category = 'Road' | 'Water' | 'Electricity' | 'Sanitation' | 'Other';

export interface TimelineEvent {
  id: string;
  status: ComplaintStatus;
  date: string;
  description: string;
}

export interface Complaint {
  _id?: any;
  id: string;
  userId: string;
  userName: string;
  category: Category;
  description: string;
  status: ComplaintStatus;
  createdAt: string;
  location: string;
  imageUrl?: string;
  expectedCompletionDate?: string;
  forwardedTo?: string;
  forwardedContact?: string;
  timeline: TimelineEvent[];
}
