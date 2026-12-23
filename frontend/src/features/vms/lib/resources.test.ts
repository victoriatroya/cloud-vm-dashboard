import { describe, it, expect } from "vitest";
import { computeResourceTotals, formatGb } from "./resources";
import { makeVm } from "@/test/make-vm";

describe("computeResourceTotals", () => {
  it("devuelve ceros con una lista vacía", () => {
    expect(computeResourceTotals([])).toEqual({
      total: 0, running: 0, cores: 0, ramGb: 0, diskGb: 0,
    });
  });

  it("cuenta todas las VMs pero suma recursos solo de las encendidas", () => {
    const vms = [
      makeVm({ id: "1", cores: 2, ramGb: 4, diskGb: 50 }),
      makeVm({ id: "2", cores: 4, ramGb: 8, diskGb: 100 }),
      makeVm({ id: "3", status: "STOPPED", cores: 16, ramGb: 64, diskGb: 500 }),
    ];

    expect(computeResourceTotals(vms)).toEqual({
      total: 3, running: 2, cores: 7, ramGb: 12, diskGb: 150,
    });
  });
});

describe("formatGb", () => {
  it("muestra GB por debajo de 1024", () => {
    expect(formatGb(512)).toBe("512 GB");
  });

  it("convierte a TB desde 1024 con un decimal", () => {
    expect(formatGb(1024)).toBe("1.0 TB");
    expect(formatGb(1536)).toBe("1.5 TB");
  });
});
