import type { Vm } from "@/features/vms/types";

export const makeVm = (overrides: Partial<Vm> = {}): Vm => ({
  id: "vm-1",
  name: "web-01",
  cores: 2,
  ramGb: 4,
  diskGb: 50,
  os: "UBUNTU",
  status: "RUNNING",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  ...overrides,
});
