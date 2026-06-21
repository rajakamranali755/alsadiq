export type SeedUser = {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Admin" | "Accountant" | "Data Entry";
  status: "Active" | "Inactive";
  createdAt: string;
};

export const users: SeedUser[] = [
  { id: "U-001", name: "Hafiz Tariq Mahmood", email: "admin@alsadiq.org", role: "Super Admin", status: "Active", createdAt: "2024-01-12" },
  { id: "U-002", name: "Mubashir Ali", email: "mubashir@alsadiq.org", role: "Admin", status: "Active", createdAt: "2024-02-04" },
  { id: "U-003", name: "Saima Iqbal", email: "saima@alsadiq.org", role: "Accountant", status: "Active", createdAt: "2024-03-19" },
  { id: "U-004", name: "Bilal Ahmed", email: "bilal@alsadiq.org", role: "Data Entry", status: "Active", createdAt: "2024-04-22" },
  { id: "U-005", name: "Nadia Rehman", email: "nadia@alsadiq.org", role: "Accountant", status: "Inactive", createdAt: "2024-05-30" },
];