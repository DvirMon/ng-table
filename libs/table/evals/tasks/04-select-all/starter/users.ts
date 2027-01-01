export interface User {
  id: number;
  name: string;
  isAdmin: boolean;
}

export const USERS: User[] = [
  { id: 1, name: 'Ada', isAdmin: false },
  { id: 2, name: 'Grace', isAdmin: false },
  { id: 3, name: 'Root', isAdmin: true },
];
