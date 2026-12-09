import { describe, it, expect } from "vitest";
import {
  createTempId, isTempVm, upsertVm, removeVm, removeTempByName, insertVmAt,
} from "./vms-cache";
import { makeVm } from "@/test/make-vm";

describe("createTempId / isTempVm", () => {
  it("genera ids temporales que se reconocen como temporales", () => {
    const id = createTempId();
    expect(id.startsWith("temp-")).toBe(true);
    expect(isTempVm(makeVm({ id }))).toBe(true);
    expect(isTempVm(makeVm({ id: "abc" }))).toBe(false);
  });
});

describe("upsertVm", () => {
  it("agrega una VM nueva al inicio", () => {
    const list = [makeVm({ id: "1" })];
    const result = upsertVm(list, makeVm({ id: "2" }));
    expect(result.map((v) => v.id)).toEqual(["2", "1"]);
  });

  it("reemplaza una VM existente sin duplicarla", () => {
    const list = [makeVm({ id: "1", status: "STOPPED" })];
    const result = upsertVm(list, makeVm({ id: "1", status: "RUNNING" }));
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe("RUNNING");
  });

  it("no muta la lista original", () => {
    const list = [makeVm({ id: "1" })];
    upsertVm(list, makeVm({ id: "2" }));
    expect(list).toHaveLength(1);
  });

  it("funciona con la caché vacía (undefined)", () => {
    expect(upsertVm(undefined, makeVm({ id: "1" }))).toHaveLength(1);
  });
});

describe("removeVm", () => {
  it("elimina la VM por id", () => {
    const list = [makeVm({ id: "1" }), makeVm({ id: "2" })];
    expect(removeVm(list, "1").map((v) => v.id)).toEqual(["2"]);
  });
});

describe("removeTempByName", () => {
  it("quita solo la VM temporal con ese nombre, no la real", () => {
    const list = [
      makeVm({ id: "temp-123", name: "api" }),
      makeVm({ id: "real-1", name: "api" }),
    ];
    expect(removeTempByName(list, "api").map((v) => v.id)).toEqual(["real-1"]);
  });
});

describe("insertVmAt (rollback de un borrado)", () => {
  it("restaura la VM en su posición original", () => {
    const list = [makeVm({ id: "1" }), makeVm({ id: "3" })];
    const result = insertVmAt(list, makeVm({ id: "2" }), 1);
    expect(result.map((v) => v.id)).toEqual(["1", "2", "3"]);
  });

  it("no la duplica si ya volvió por el socket", () => {
    const list = [makeVm({ id: "1" }), makeVm({ id: "2" })];
    expect(insertVmAt(list, makeVm({ id: "2" }), 0)).toHaveLength(2);
  });

  it("usa la posición 0 si el índice es negativo", () => {
    const list = [makeVm({ id: "1" })];
    expect(insertVmAt(list, makeVm({ id: "2" }), -5)[0].id).toBe("2");
  });
});
