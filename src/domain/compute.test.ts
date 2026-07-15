import { describe, expect, it } from "vitest";
import { calculateComputeBom, calculateComputeMetrics } from "./compute";

describe("calculateComputeMetrics", () => {
  it.each([
    [4, 0, 2],
    [5, 4, 2],
    [33, 18, 16],
    [128, 64, 32],
    [129, 80, 64]
  ])("calculates B300=%i", (b300Servers, leaf, spine) => {
    expect(calculateComputeMetrics(b300Servers)).toMatchObject({ supported: true, leaf, spine });
  });

  it("marks B300=225 as unsupported", () => {
    expect(calculateComputeMetrics(225)).toMatchObject({ supported: false, warning: "B300数量超过224台，三层组网后续支持。" });
  });

  it.each([
    [8, 0, 2, [0]],
    [9, 4, 2, [4]],
    [64, 16, 8, [16]],
    [65, 17, 16, [16, 1]],
    [512, 128, 64, Array.from({ length: 8 }, () => 16)],
    [513, 144, 128, Array.from({ length: 9 }, () => 16)],
    [960, 240, 128, Array.from({ length: 15 }, () => 16)]
  ])("calculates TH5 B300=%i", (b300Servers, leaf, spine, podLeafCounts) => {
    expect(calculateComputeMetrics(b300Servers, "th5")).toMatchObject({ product: "th5", supported: true, leaf, spine, podLeafCounts });
  });

  it("marks TH5 B300=961 as unsupported", () => {
    expect(calculateComputeMetrics(961, "th5")).toMatchObject({ supported: false, warning: "B300数量超过960台，三层组网后续支持。" });
  });

  it("uses TH5 equipment details without reusing TH5T BOM quantities", () => {
    const bom = calculateComputeBom(65, "th5");
    expect(bom).toEqual(expect.arrayContaining([
      expect.objectContaining({ productName: "计算网SPINE交换机", model: "RG-S6990-128QC2XS", quantity: 16 }),
      expect.objectContaining({ productName: "计算网LEAF交换机", model: "RG-S6990-128QC2XS", quantity: 17 })
    ]));
  });

  it("creates the full TH5 direct BOM from the direct formulas", () => {
    const quantities = Object.fromEntries(calculateComputeBom(8, "th5").map((item) => [item.productName, item.quantity]));
    expect(quantities).toEqual({
      "计算网SPINE交换机": 2,
      "SPINE互联光模块": 128,
      "SPINE间互联光纤-50米": 64,
      "SPINE下联光模块": 128,
      "服务器侧800G光模块": 64,
      "交换机-服务器互联光纤": 128
    });
  });

  it("creates the full TH5 virtual dual-plane BOM with 64-port LPO formulas", () => {
    const quantities = Object.fromEntries(calculateComputeBom(65, "th5").map((item) => [item.productName, item.quantity]));
    expect(quantities).toEqual({
      "计算网SPINE交换机": 16,
      "计算网LEAF交换机": 17,
      "SPINE-LEAF互联LPO光模块": 2176,
      "SPINE-LEAF互联光纤-50米": 544,
      "SPINE-LEAF互联光纤-100米": 544,
      "LEAF下联光模块": 1040,
      "服务器侧800G光模块": 520,
      "交换机-服务器互联光纤": 1040
    });
  });

  it("adds TH5 physical dual-plane escape materials", () => {
    const quantities = Object.fromEntries(calculateComputeBom(513, "th5").map((item) => [item.productName, item.quantity]));
    expect(quantities).toMatchObject({
      "计算网SPINE交换机": 128,
      "计算网LEAF交换机": 144,
      "SPINE-LEAF互联LPO光模块": 18432,
      "SPINE-LEAF互联光纤-50米": 4608,
      "SPINE-LEAF互联光纤-100米": 4608,
      "LEAF下联光模块": 8208,
      "服务器侧800G光模块": 4104,
      "交换机-服务器互联光纤": 8208,
      "SPINE逃生链路LPO光模块": 1024,
      "SPINE逃生链路互联光纤-10米": 512
    });
  });

  it("does not generate a compute BOM beyond the selected product limit", () => {
    expect(calculateComputeBom(225, "th5t")).toEqual([]);
    expect(calculateComputeBom(961, "th5")).toEqual([]);
  });

  it("uses the same leaf and spine quantities in the BOM", () => {
    const bom = calculateComputeBom(33);
    expect(bom).toEqual(expect.arrayContaining([
      expect.objectContaining({ productName: "计算网LEAF交换机", quantity: 18 }),
      expect.objectContaining({ productName: "计算网SPINE交换机", quantity: 16 })
    ]));
  });
});
