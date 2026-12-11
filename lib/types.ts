export type Status =
  | "Idea"
  | "Script"
  | "Shoot"
  | "Edit"
  | "Client review"
  | "Approved"
  | "Live";

export type Format = "reel" | "static";

export type Post = {
  id: string;
  title: string;
  format: Format;
  owner: string;
  brief: string;
  due: string;
  golive: string;
  status: Status;
  color: string;
  lastReminded?: string;
};

export type Reminder = {
  id: string;
  postId: string;
  title: string;
  owner: string;
  due: string;
  status: Status;
  at: string;
  sent: boolean;
  via: string;
};

export type Event = {
  id: string;
  name: string;
  at: string;
  detail?: string;
};

export type Store = {
  client: string;
  month: string;
  token: string;
  posts: Post[];
  reminders: Reminder[];
  events: Event[];
};

export const STATUSES: Status[] = [
  "Idea",
  "Script",
  "Shoot",
  "Edit",
  "Client review",
  "Approved",
  "Live",
];

export const OWNERS = ["Meera", "Arjun", "Neel"];
