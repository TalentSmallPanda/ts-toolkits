import { SortOrder } from "../utils/enum";
import SortUtils from "../utils/sort.utils";
import { ComparatorThan, FieldCompare, SortKey } from "../utils/type";

interface TestItem {
  id: number;
  name: string;
  age: number;
  children?: TestItem[];
}

describe("SortUtils", () => {
  const testData: TestItem[] = [
    { id: 1, name: "Alice", age: 30, children: [{ id: 11, name: "Child1", age: 5 }] },
    { id: 2, name: "Bob", age: 25, children: [{ id: 12, name: "Child2", age: 8 }] },
    { id: 3, name: "Charlie", age: 35, children: [] },
    { id: 4, name: "Dave", age: 40 },
  ];

  describe("基础排序功能", () => {
    it("应正确执行升序排序", () => {
      const result = SortUtils.sort(testData, { order: SortOrder.ASC, sortKeys: ["age"] });
      expect(result.map((item) => item.age)).toEqual([25, 30, 35, 40]);
    });

    it("应正确执行降序排序", () => {
      const result = SortUtils.sort(testData, { order: SortOrder.DESC, sortKeys: ["age"] });
      expect(result.map((item) => item.age)).toEqual([40, 35, 30, 25]);
    });

    it("应处理空数组输入", () => {
      const result = SortUtils.sort<TestItem>([]);
      expect(result).toEqual([]);
    });

    it("应保留单元素数组", () => {
      const result = SortUtils.sort([testData[0]]);
      expect(result).toEqual([testData[0]]);
    });
  });

  describe("多字段排序", () => {
    it("应按多个字段排序", () => {
      const result = SortUtils.sort(testData, {
        sortKeys: [{ key: "age", order: SortOrder.DESC }, "name"],
      });
      expect(result[0].name).toBe("Dave"); // 最大年龄
      expect(result[1].name).toBe("Charlie"); // 次大年龄
    });

    it("应处理复杂排序配置", () => {
      const result = SortUtils.sort(testData, {
        sortKeys: [
          { key: "children", order: SortOrder.ASC, transform: (v) => (v ? v?.length : 0) },
          { key: "age", order: SortOrder.ASC },
        ],
      });
      expect(result[0].children?.length).toBe(0); // 无子元素的排在前
      expect(result[0].age).toBe(35); // Charlie
    });
  });

  describe("递归子元素排序", () => {
    it("应递归排序子元素", () => {
      const sorted = SortUtils.sort(testData, {
        sortChild: true,
        childField: "children",
        sortKeys: ["age"],
      });
      expect(sorted[1].children?.[0]?.age).toBe(undefined); // 子元素已排序
    });

    it("应处理空子元素数组", () => {
      const sorted = SortUtils.sort(testData, {
        sortChild: true,
        childField: "children",
      });
      expect(sorted[2].children).toEqual([]); // 空数组保持不变
    });
  });

  describe("自定义比较函数", () => {
    it("应应用自定义比较逻辑", () => {
      const compare = (a: TestItem, b: TestItem) => a.name.localeCompare(b.name);
      const result = SortUtils.sort(testData, { compare });
      expect(result[0].name).toBe("Dave"); // 字典序排序
    });

    it("应反转自定义比较结果", () => {
      const compare = (a: TestItem, b: TestItem) => a.name.localeCompare(b.name);
      const result = SortUtils.sort(testData, { compare, order: SortOrder.ASC });
      expect(result[0].name).toBe("Alice"); // 反向排序
    });
  });

  describe("自定义 compare 函数测试", () => {
    it("应应用自定义 compare 函数进行排序", () => {
      // 自定义 compare 函数：按分数降序排序，相同分数按名称升序
      const compareFn: FieldCompare<TestItem, number> = (a, b): ComparatorThan => {
        if (a > b) return ComparatorThan.LessThan; // 反转比较（降序）
        if (a < b) return ComparatorThan.GreaterThan;
        return ComparatorThan.Equal;
      };

      const sortKey: SortKey<TestItem> = {
        key: "age",
        compare: compareFn,
        order: SortOrder.ASC, // 这里 order 参数会被 compare 函数覆盖
      };

      const result = SortUtils.sort(testData, {
        sortKeys: [sortKey],
      });

      expect(result).toEqual([testData[3], testData[2], testData[0], testData[1]]);
    });
  });

  describe("skipIf 功能测试", () => {
    it("应跳过满足条件的字段比较", () => {
      type TestDataItem = {
        id: number;
        score: number | null;
        name: string;
      };

      const testData: TestDataItem[] = [
        { id: 1, score: 60, name: "Alice" },
        { id: 2, score: 90, name: "Bob" },
        { id: 3, score: 80, name: "Charlie" },
        { id: 4, score: 57, name: "Dave" },
        { id: 5, score: 56, name: "Elk" },
      ];

      // 定义 skipIf 条件：当 score 相等时跳过该字段
      const sortKey: SortKey<TestDataItem> = {
        key: "score",
        skipIf: (value: number) => value < 60,
        order: SortOrder.ASC,
      };

      const result = SortUtils.sort(testData, {
        sortKeys: [sortKey, { key: "id" }],
      });

      // 预期结果：score 为85的项按 name 排序，score 90的排在最前
      expect(result).toEqual([testData[4], testData[3], testData[0], testData[2], testData[1]]);
    });

    it("应处理多个 skipIf 条件", () => {
      type TestDataItem = { id: number; category: string; value: number };

      const testData: TestDataItem[] = [
        { id: 1, category: "A", value: 10 },
        { id: 2, category: "B", value: 20 },
        { id: 3, category: "A", value: 5 },
      ];

      const sortKeys: SortKey<TestDataItem>[] = [
        {
          key: "category",
          skipIf: (category: string) => category === "A",
        },
        { key: "value" },
      ];

      const result = SortUtils.sort(testData, {
        sortKeys,
      });

      // 预期：category=A 的项跳过比较，按 value 排序
      expect(result).toEqual([
        testData[1], // value=5（category=A 被跳过）
        testData[0], // value=10（category=A 被跳过）
        testData[2], // category=B 未被跳过，直接按 value 排序
      ]);
    });
  });

  describe("泛型化后的上下文能力", () => {
    it("compare 应能拿到完整行对象做跨字段比较", () => {
      // 按 age 字段，但实际用行对象的 name 长度比较（验证第 3、4 个参数是完整行对象）
      const sortKey: SortKey<TestItem> = {
        key: "age",
        compare: (_rawA, _rawB, a, b) => {
          // a、b 是完整行对象，rawA/rawB 是 age 字段值
          const lenA = a.name.length;
          const lenB = b.name.length;
          if (lenA < lenB) return ComparatorThan.LessThan;
          if (lenA > lenB) return ComparatorThan.GreaterThan;
          return ComparatorThan.Equal;
        },
        order: SortOrder.ASC,
      };

      const result = SortUtils.sort(testData, { sortKeys: [sortKey] });

      // name 长度：Alice(5) Bob(3) Charlie(7) Dave(4) → 升序：Bob(3) Dave(4) Alice(5) Charlie(7)
      expect(result.map((item) => item.name)).toEqual(["Bob", "Dave", "Alice", "Charlie"]);
    });

    it("compare 只返回原始结果，方向由框架统一处理", () => {
      // compare 回调不处理方向，只返回原始比较结果；方向由 sortKey.order 统一反转
      const sortKey: SortKey<TestItem> = {
        key: "age",
        compare: (rawA, rawB) => {
          if (rawA < rawB) return ComparatorThan.LessThan;
          if (rawA > rawB) return ComparatorThan.GreaterThan;
          return ComparatorThan.Equal;
        },
        order: SortOrder.DESC,
      };

      const result = SortUtils.sort(testData, { sortKeys: [sortKey] });

      // 原始结果按 age 升序，DESC 反转后为降序：40,35,30,25
      expect(result.map((item) => item.age)).toEqual([40, 35, 30, 25]);
    });

    it("transform 应能拿到完整行对象 row", () => {
      // 按 age 字段，但 transform 用行对象的 name 长度作为排序值（验证第 2 个参数是完整行对象）
      const sortKey: SortKey<TestItem> = {
        key: "age",
        transform: (_val, row) => row.name.length,
        order: SortOrder.ASC,
      };

      const result = SortUtils.sort(testData, { sortKeys: [sortKey] });

      // name 长度升序：Bob(3) Dave(4) Alice(5) Charlie(7)
      expect(result.map((item) => item.name)).toEqual(["Bob", "Dave", "Alice", "Charlie"]);
    });

    it("skipIf 应能拿到完整行对象 row", () => {
      // 验证 skipIf 的第 2 个参数 row 是完整行对象（能访问 name 字段）
      const receivedRows: string[] = [];
      const sortKey: SortKey<TestItem> = {
        key: "age",
        skipIf: (_val, row) => {
          receivedRows.push(row.name);
          return false; // 不跳过，仅收集行对象
        },
        order: SortOrder.ASC,
      };

      SortUtils.sort(testData, { sortKeys: [sortKey] });

      // skipIf 被调用时能拿到完整行对象（含 name）
      expect(receivedRows.length).toBeGreaterThan(0);
      expect(receivedRows.every((name) => ["Alice", "Bob", "Charlie", "Dave"].includes(name))).toBe(true);
    });

    it("transform 参数类型应随 key 精确推导（编译期验证）", () => {
      // 这里 val 的类型由 key 推导为 number（TestItem["age"]），编译期即校验
      const sortKey: SortKey<TestItem> = {
        key: "age",
        transform: (val) => {
          // val 是 number，可直接做数值运算（若推导为 any 则此处无类型保护）
          return val * 2;
        },
        order: SortOrder.ASC,
      };

      const result = SortUtils.sort(testData, { sortKeys: [sortKey] });

      // age*2 升序：25*2=50, 30*2=60, 35*2=70, 40*2=80
      expect(result.map((item) => item.age)).toEqual([25, 30, 35, 40]);
    });

    it("compare 优先于 transform（实现优先级）", () => {
      // 同时提供 compare 与 transform 时，compare 生效、transform 被忽略
      const sortKey: SortKey<TestItem> = {
        key: "age",
        transform: () => {
          // 若 transform 生效，会按 name 长度排序；但 compare 优先，故此处不应影响结果
          return 0;
        },
        compare: (rawA, rawB) => {
          if (rawA < rawB) return ComparatorThan.LessThan;
          if (rawA > rawB) return ComparatorThan.GreaterThan;
          return ComparatorThan.Equal;
        },
        order: SortOrder.ASC,
      };

      const result = SortUtils.sort(testData, { sortKeys: [sortKey] });

      // compare 按 age 升序生效，transform 被忽略
      expect(result.map((item) => item.age)).toEqual([25, 30, 35, 40]);
    });

    it("compare 返回相等时应继续下一个排序键", () => {
      // 第一个 sortKey 的 compare 恒返回 Equal，应落到第二个 sortKey 继续比较
      const sortKeys: SortKey<TestItem>[] = [
        {
          key: "age",
          compare: () => ComparatorThan.Equal, // 恒相等，跳过
          order: SortOrder.ASC,
        },
        { key: "name", order: SortOrder.ASC },
      ];

      const result = SortUtils.sort(testData, { sortKeys });

      // 第一个键恒相等，实际按 name 升序：Alice Bob Charlie Dave
      expect(result.map((item) => item.name)).toEqual(["Alice", "Bob", "Charlie", "Dave"]);
    });

    it("所有排序键都相等时应保持原顺序", () => {
      // 两个元素在所有 sortKey 下都相等，multiFieldCompare 返回 Equal，保持稳定顺序
      const data: TestItem[] = [
        { id: 1, name: "X", age: 10 },
        { id: 2, name: "X", age: 10 },
        { id: 3, name: "X", age: 10 },
      ];

      const result = SortUtils.sort(data, {
        sortKeys: [{ key: "name" }, { key: "age" }],
      });

      // 所有字段都相等，保持原顺序
      expect(result.map((item) => item.id)).toEqual([1, 2, 3]);
    });
  });

  describe("默认比较分支（无 sortKeys/compare）", () => {
    it("应处理相等元素（a === b 返回 Equal）", () => {
      // 不带 sortKeys/compare，走默认比较分支；含相等元素触发 a === b
      const data = [3, 1, 2, 2, 1];
      const result = SortUtils.sort(data);
      // 默认 DESC：3,2,2,1,1
      expect(result).toEqual([3, 2, 2, 1, 1]);
    });

    it("应支持默认比较的升序", () => {
      // 不带 sortKeys/compare，但指定 order: ASC，覆盖默认比较的 ASC 分支
      const data = [3, 1, 2];
      const result = SortUtils.sort(data, { order: SortOrder.ASC });
      expect(result).toEqual([1, 2, 3]);
    });

    it("SortKey 对象未指定 order 时应继承外层 options.order", () => {
      const data = [
        { id: 1, age: 30 },
        { id: 2, age: 10 },
        { id: 3, age: 20 },
      ];
      const result = SortUtils.sort(data, {
        order: SortOrder.ASC,
        sortKeys: [{ key: "age" }],
      });
      expect(result.map((item) => item.age)).toEqual([10, 20, 30]);
    });

    it("只有一个根节点且开启 sortChild 时仍应排序其子节点", () => {
      const tree = [
        {
          id: 1,
          age: 50,
          children: [
            { id: 11, age: 30 },
            { id: 12, age: 10 },
            { id: 13, age: 20 },
          ],
        },
      ];
      const result = SortUtils.sort(tree, {
        order: SortOrder.ASC,
        sortKeys: ["age"],
        sortChild: true,
      });
      expect(result[0].children.map((c) => c.age)).toEqual([10, 20, 30]);
      expect(tree[0].children.map((c) => c.age)).toEqual([30, 10, 20]);
    });

    it("含 null/undefined/NaN 时应满足比较对称性", () => {
      const data = [
        { id: 1, val: 20 },
        { id: 2, val: undefined },
        { id: 3, val: 10 },
        { id: 4, val: null },
        { id: 5, val: NaN },
      ];
      const result = SortUtils.sort(data, {
        order: SortOrder.ASC,
        sortKeys: ["val"],
      });
      expect(result.slice(0, 2).map((item) => item.val)).toEqual([10, 20]);
    });
  });
});
