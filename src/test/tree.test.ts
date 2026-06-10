import { IsLast, IsVisible, TreeLevel } from "../utils/enum";
import TreeUtils from "../utils/tree.utils";
import { ListToTreeOps, UpdateOperation } from "../utils/type";

/** 辅助函数：创建带 _level 的初始化树数据 */
function createTestTree() {
  const data = [
    { id: 1, children: [{ id: 11, children: [{ id: 111 }] }, { id: 12 }] },
    { id: 2, children: [{ id: 21 }] },
    { id: 3, children: [] },
  ];
  return TreeUtils.initTree(data, 2, true) as any[];
}

describe("TreeUtils", () => {
  describe("initTree", () => {
    it("应该正确初始化树结构", () => {
      const data = [
        { id: 1, children: [{ id: 11 }, { id: 12 }] },
        { id: 2, children: [{ id: 21 }] },
      ];

      const result = TreeUtils.initTree(data, 2, true);

      expect(result.length).toBe(2);
      expect(result[0]._level).toBe(TreeLevel.One);
      expect(result[0]._expanded).toBe(true);
      expect(result[0].children.length).toBe(2);
      expect(result[0].children[0]._level).toBe(TreeLevel.Two);
      expect(result[0].children[0]._expanded).toBe(true);
      expect(result[0].children[0]._uniKey).toBe("0-0");
      expect(result[1]._level).toBe(TreeLevel.One);
      expect(result[1]._expanded).toBe(true);
      expect(result[1].children.length).toBe(1);
      expect(result[1].children[0]._level).toBe(TreeLevel.Two);
      expect(result[1].children[0]._expanded).toBe(true);
      expect(result[1].children[0]._uniKey).toBe("1-0");
      expect(result[1].children[0]._visible).toBe(IsVisible.Y);

      //检查lastArray
      expect(result[0]._lastArray).toEqual([IsLast.F]);
      expect(result[1]._lastArray).toEqual([IsLast.T]);
      expect(result[0].children[0]._lastArray).toEqual([IsLast.F, IsLast.F]);
      expect(result[0].children[1]._lastArray).toEqual([IsLast.F, IsLast.T]);
      expect(result[1].children[0]._lastArray).toEqual([IsLast.T, IsLast.T]);

      //检查idxs
      expect(result[0]._idxs).toEqual([0]);
      expect(result[1]._idxs).toEqual([1]);
      expect(result[0].children[0]._idxs).toEqual([0, 0]);
      expect(result[0].children[1]._idxs).toEqual([0, 1]);
      expect(result[1].children[0]._idxs).toEqual([1, 0]);
    });

    it("应该正确处理空数据", () => {
      const result = TreeUtils.initTree([]);
      expect(result).toEqual([]);
    });

    it("应该正确处理没有子节点的数据", () => {
      const data = [{ id: 1 }, { id: 2 }];
      const result = TreeUtils.initTree(data);
      expect(result.length).toBe(2);
      expect(result[0].children).toEqual([]);
      expect(result[1].children).toEqual([]);
    });
  });

  describe("initFlatTree", () => {
    it("应该正确初始化扁平树结构", () => {
      const data = [
        { id: 1, children: [{ id: 11 }, { id: 12 }] },
        { id: 2, children: [{ id: 21 }] },
      ];

      const result = TreeUtils.initFlatTree(data, 1, true);

      expect(result.length).toBe(5);
      expect(result[0].id).toBe(1);
      expect(result[0]._level).toBe(TreeLevel.One);
      expect(result[0]._expanded).toBe(true);

      expect(result[1].id).toBe(11);
      expect(result[1]._level).toBe(TreeLevel.Two);
      expect(result[1]._expanded).toBe(true);
      expect(result[1]._visible).toBe(IsVisible.Y);

      expect(result[2].id).toBe(12);
      expect(result[2]._level).toBe(TreeLevel.Two);
      expect(result[2]._expanded).toBe(true);

      expect(result[3].id).toBe(2);
      expect(result[3]._level).toBe(TreeLevel.One);
      expect(result[3]._expanded).toBe(true);

      // 检查 _uniKey
      expect(result[0]._uniKey).toBe("0");
      expect(result[1]._uniKey).toBe("0-0");
      expect(result[2]._uniKey).toBe("0-1");
      expect(result[3]._uniKey).toBe("1");

      // 检查 _lastArray
      expect(result[0]._lastArray).toEqual([IsLast.F]);
      expect(result[1]._lastArray).toEqual([IsLast.F, IsLast.F]);
      expect(result[2]._lastArray).toEqual([IsLast.F, IsLast.T]);
      expect(result[3]._lastArray).toEqual([IsLast.T]);

      // 检查 _idxs
      expect(result[0]._idxs).toEqual([0]);
      expect(result[1]._idxs).toEqual([0, 0]);
      expect(result[2]._idxs).toEqual([0, 1]);
      expect(result[3]._idxs).toEqual([1]);
    });

    it("应该正确处理空数据", () => {
      const result = TreeUtils.initFlatTree([]);
      expect(result).toEqual([]);
    });

    it("应该正确处理带有expandLevel的数据", () => {
      const data = [
        { id: 1, children: [{ id: 11 }, { id: 12 }] },
        { id: 2, children: [{ id: 21 }] },
      ];

      const result = TreeUtils.initFlatTree(data);
      expect(result.length).toBe(5);
      expect(result[0]._visible).toBe(IsVisible.Y);
      expect(result[1]._visible).toBe(IsVisible.N);
      expect(result[3]._visible).toBe(IsVisible.Y);
      expect(result[4]._visible).toBe(IsVisible.N);
    });

    it("应该正确处理展开标志的数据", () => {
      const data = [
        { id: 1, children: [{ id: 11 }, { id: 12 }] },
        { id: 2, children: [{ id: 21 }] },
      ];

      const result = TreeUtils.initFlatTree(data, 0);
      expect(result.length).toBe(5);
      expect(result[0]._expanded).toBe(true);
      expect(result[0]._visible).toBe(IsVisible.Y);
      expect(result[1]._expanded).toBe(false);
      expect(result[1]._visible).toBe(IsVisible.Y);
      expect(result[3]._expanded).toBe(true);
      expect(result[3]._visible).toBe(IsVisible.Y);
    });

    it("应该正确处理没有子节点的数据", () => {
      const data = [{ id: 1 }, { id: 2 }];
      const result = TreeUtils.initFlatTree(data);
      expect(result.length).toBe(2);
      expect(result[0].children).toBeUndefined();
      expect(result[1].children).toBeUndefined();
    });
  });

  describe("createTree", () => {
    it("应该正确创建树结构", () => {
      const result = TreeUtils.createTree(["id"], 2, 2);
      expect(result.length).toBe(2);
      expect(result[0].id).toBe("id_0");
      expect(result[0].children.length).toBe(2);
      expect(result[0].children[0].id).toBe("id_0_0");
      expect(result[1].id).toBe("id_1");
      expect(result[1].children.length).toBe(2);
      expect(result[1].children[0].id).toBe("id_1_0");
    });

    it("应该正确处理最大层级", () => {
      const result = TreeUtils.createTree(["id"], 1, 2);
      expect(result.length).toBe(2);
      expect(result[0].children[0].id).toBe("id_0_0");
      expect(result[1].children[0].id).toBe("id_1_0");
    });

    it("应该正确处理空字段", () => {
      const result = TreeUtils.createTree(
        [
          "id",
          { enName: "enName" },
          { chName: "chName" },
          { address: "address" },
          { img: "img" },
          { uuid: "uuid" },
          { email: "email" },
          { count: 1 },
          { price: 1.11 },
          { idShow: true },
        ],
        2,
        2
      );
      expect(result.length).toBe(2);
      expect(result[0].children.length).toBe(2);
      expect(result[0].children[0].children.length).toBe(2);
    });

    it("应该覆盖所有特殊字符串类型（name/phone/color/cnName）", () => {
      const result = TreeUtils.createTree(
        ["id", { name: "name" }, { phone: "phone" }, { color: "color" }, { cnName: "cnName" }],
        1,
        1
      );
      expect(result.length).toBe(1);
      expect(typeof result[0].name).toBe("string");
      expect(typeof result[0].phone).toBe("string");
      expect(result[0].color).toMatch(/^#/);
      expect(typeof result[0].cnName).toBe("string");
    });

    it("应该处理非标准字段值类型（null/对象）", () => {
      const result = TreeUtils.createTree(["id", { extra: null as any }], 0, 1);
      expect(result.length).toBe(1);
      // null 类型走 fallback 分支
      expect(result[0].extra).toBeDefined();
    });
  });

  describe("expandTree", () => {
    const baseData = [
      {
        id: "1",
        _expanded: false,
        children: [
          { id: "11", _expanded: false },
          { id: "12", _expanded: false },
        ],
      },
      { id: "2", _expanded: false, children: [{ id: "21", _expanded: false }] },
    ];
    it("应该针对特定ID正确展开树", () => {
      const data = TreeUtils.initTree(baseData);
      const expands = ["1"];
      const result = TreeUtils.expandTree(data, expands, undefined, "id");
      expect(result[0]._expanded).toBe(true);
      expect(result[0].children[0]._expanded).toBe(false);
      expect(result[1]._expanded).toBe(false);
    });
    it("应该正确处理空的展开数组", () => {
      const data = TreeUtils.initTree(baseData);
      const expands: string[] = [];
      const result = TreeUtils.expandTree(data, expands, "id");
      expect(result[0]._expanded).toBe(false);
      expect(result[0].children[0]._expanded).toBe(false);
      expect(result[1]._expanded).toBe(false);
    });

    it("当expands是数字时应该根据深度展开树", () => {
      const data = TreeUtils.initTree(baseData);
      const expands = 1; // 仅展开第一级
      const result = TreeUtils.expandTree(data, expands);
      expect(result[0]._expanded).toBe(true);
      expect(result[0].children[0]._expanded).toBe(true);
      expect(result[1]._expanded).toBe(true);
    });

    it("如果给定深度为0则不应展开任何项", () => {
      const data = TreeUtils.initTree(baseData);
      const expands = 0;
      const result = TreeUtils.expandTree(data, expands);
      expect(result[0]._expanded).toBe(true);
      expect(result[0].children[0]._expanded).toBe(false);
      expect(result[1]._expanded).toBe(false);
      expect(result[3]._expanded).toBe(true);
    });
  });

  describe("handleListToTree", () => {
    it("应该正确将列表转换为树", () => {
      const list = [
        { id: "01", name: "张大大", pid: "", job: "项目经理" },
        { id: "02", name: "小亮", pid: "01", job: "产品leader" },
        { id: "03", name: "小美", pid: "01", job: "UIleader" },
        { id: "04", name: "老马", pid: "01", job: "技术leader" },
        { id: "05", name: "老王", pid: "01", job: "测试leader" },
        { id: "06", name: "老李", pid: "01", job: "运维leader" },
        { id: "07", name: "小丽", pid: "02", job: "产品经理" },
        { id: "08", name: "大光", pid: "02", job: "产品经理" },
        { id: "09", name: "小高", pid: "03", job: "UI设计师" },
        { id: "10", name: "小刘", pid: "04", job: "前端工程师" },
        { id: "11", name: "小华", pid: "04", job: "后端工程师" },
        { id: "12", name: "小李", pid: "04", job: "后端工程师" },
        { id: "13", name: "小赵", pid: "05", job: "测试工程师" },
        { id: "14", name: "小强", pid: "05", job: "测试工程师" },
        { id: "15", name: "小涛", pid: "06", job: "运维工程师" },
        { id: "16", name: "4-10-1", pid: "10", job: "运维工程师" },
        { id: "18", name: "4-10-2", pid: "10", job: "运维工程师" },
        { id: "19", name: "4-10-4", pid: "10", job: "运维工程师" },
        { id: "022", name: "张小亮", pid: "", job: "产品leader" },
        { id: "023", name: "4-10-4", pid: "022", job: "运维工程师" },
      ];
      const ops: ListToTreeOps<{ id: string; pid: string }> = {
        keyField: "id",
        parentKeyField: "pid",
      };
      const result = TreeUtils.handleListToTree(list, "", ops);
      expect(result.length).toBe(2);
      expect(result[0].id).toBe("01");
      expect(result[0].children.length).toBe(5);
    });
    it("应该正确处理最大层级", () => {
      const list = [
        { id: "01", name: "张大大", pid: "", job: "项目经理" },
        { id: "02", name: "小亮", pid: "01", job: "产品leader" },
        { id: "03", name: "小美", pid: "01", job: "UIleader" },
        { id: "04", name: "老马", pid: "01", job: "技术leader" },
        { id: "05", name: "老王", pid: "01", job: "测试leader" },
        { id: "06", name: "老李", pid: "01", job: "运维leader" },
        { id: "07", name: "小丽", pid: "02", job: "产品经理" },
        { id: "08", name: "大光", pid: "02", job: "产品经理" },
        { id: "09", name: "小高", pid: "03", job: "UI设计师" },
        { id: "10", name: "小刘", pid: "04", job: "前端工程师" },
        { id: "11", name: "小华", pid: "04", job: "后端工程师" },
        { id: "12", name: "小李", pid: "04", job: "后端工程师" },
        { id: "13", name: "小赵", pid: "05", job: "测试工程师" },
        { id: "14", name: "小强", pid: "05", job: "测试工程师" },
        { id: "15", name: "小涛", pid: "06", job: "运维工程师" },
        { id: "16", name: "4-10-1", pid: "10", job: "运维工程师" },
        { id: "18", name: "4-10-2", pid: "10", job: "运维工程师" },
        { id: "19", name: "4-10-4", pid: "10", job: "运维工程师" },
        { id: "022", name: "张小亮", pid: "", job: "产品leader" },
        { id: "023", name: "4-10-4", pid: "022", job: "运维工程师" },
      ];
      const ops: ListToTreeOps<{ id: string; pid: string }> = {
        keyField: "id",
        parentKeyField: "pid",
        maxLevel: 0,
      };
      const result = TreeUtils.handleListToTree(list, "", ops);
      expect(result.length).toBe(2);
      expect(result[0].id).toBe("01");
      expect(result[0].children?.length).toBe(0);
    });
    it("应该处理maxLevel < 0的情况", () => {
      const list = [{ id: "01", name: "张大大", pid: "", job: "项目经理" }];
      const ops: ListToTreeOps<{ id: string; pid: string }> = {
        keyField: "id",
        parentKeyField: "pid",
        maxLevel: -1,
      };
      const result = TreeUtils.handleListToTree(list, "", ops);
      expect(result.length).toBe(0);
    });

    it("应该处理循环引用的数据", () => {
      // A → B → A 形成循环
      const list = [
        { id: "01", pid: "02" },
        { id: "02", pid: "01" },
      ];
      const ops: ListToTreeOps<{ id: string; pid: string }> = {
        keyField: "id",
        parentKeyField: "pid",
      };
      const result = TreeUtils.handleListToTree(list, "", ops);
      // 循环引用不会成为根节点，结果应为空
      expect(result.length).toBe(0);
    });

    it("应该处理父节点不存在（断头路）的情况", () => {
      const list = [
        { id: "01", pid: "" },
        { id: "02", pid: "99" }, // pid=99 不存在
      ];
      const ops: ListToTreeOps<{ id: string; pid: string }> = {
        keyField: "id",
        parentKeyField: "pid",
      };
      const result = TreeUtils.handleListToTree(list, "", ops);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe("01");
    });
  });

  describe("getTreeItemByIdxs", () => {
    it("应该通过idxs正确获取树项", () => {
      const data = [
        { id: 1, children: [{ id: 11, children: [{ id: 111 }] }, { id: 12 }] },
        { id: 2, children: [{ id: 21 }] },
      ];
      const item = TreeUtils.getTreeItemByIdxs(data, [0, 0, 0]);
      expect(item?.id).toBe(111);
      const item2 = TreeUtils.getTreeItemByIdxs(data, [1, 0]);
      expect(item2?.id).toBe(21);
      const item3 = TreeUtils.getTreeItemByIdxs(data, [0, 1]);
      expect(item3?.id).toBe(12);
      const item4 = TreeUtils.getTreeItemByIdxs(data, [2, 0]);
      expect(item4?.id).toBe(21);
    });

    it("应该在空数组时返回null", () => {
      const result = TreeUtils.getTreeItemByIdxs([], [0]);
      expect(result).toBeNull();
    });

    it("应该在idxs为空数组时返回null", () => {
      const data = [{ id: 1, children: [] }];
      const result = TreeUtils.getTreeItemByIdxs(data, []);
      expect(result).toBeNull();
    });
  });

  describe("updateTreeItemByIdxs", () => {
    it("应该通过idxs正确更新树项", () => {
      const data = [
        { id: 1, children: [{ id: 11 }, { id: 12 }] },
        { id: 2, children: [{ id: 21 }] },
      ];
      const updatedData = TreeUtils.updateTreeItemByIdxs(TreeUtils.initTree(data), [0, 0], "id", 111);
      expect(updatedData[0].children[0].id).toBe(111);
      expect(updatedData).not.toBe(data); // 确保返回新数组
    });

    it("应该正确更新根节点（idxs长度为1）", () => {
      const tree = createTestTree();
      const updated = TreeUtils.updateTreeItemByIdxs(tree, [1], "id", 999);
      // 根节点被替换为新对象
      expect(updated[1].id).toBe(999);
      expect(updated[1]).not.toBe(tree[1]);
      // 其他根节点引用不变
      expect(updated[0]).toBe(tree[0]);
      expect(updated[2]).toBe(tree[2]);
    });

    it("应该在idxs为空时返回数据副本", () => {
      const tree = createTestTree();
      const updated = TreeUtils.updateTreeItemByIdxs(tree, [], "id", 999);
      expect(updated).not.toBe(tree);
      expect(updated.length).toBe(tree.length);
    });

    it("应该在idxs越界时返回数据副本", () => {
      const tree = createTestTree();
      const updated = TreeUtils.updateTreeItemByIdxs(tree, [99, 0], "id", 999);
      expect(updated).not.toBe(tree);
    });

    it("应该在深层嵌套（3层）时正确更新", () => {
      const tree = createTestTree();
      const updated = TreeUtils.updateTreeItemByIdxs(tree, [0, 0, 0], "id", 999);
      expect(updated[0].children[0].children[0].id).toBe(999);
      // 被更新节点的祖先引用都变了
      expect(updated[0]).not.toBe(tree[0]);
      expect(updated[0].children[0]).not.toBe(tree[0].children[0]);
    });

    it("应该在children为空时不报错", () => {
      const tree = createTestTree();
      // 节点 id=3 的 children 是空数组
      const updated = TreeUtils.updateTreeItemByIdxs(tree, [2, 0], "id", 999);
      expect(updated).not.toBe(tree);
    });

    it("应该处理子节点索引越界的情况", () => {
      const tree = createTestTree();
      // 根节点 0 只有 2 个 children，访问 index 99 越界
      const updated = TreeUtils.updateTreeItemByIdxs(tree, [0, 99], "id", 999);
      expect(updated).not.toBe(tree);
    });

    it("应该处理深层路径不存在的情况", () => {
      const tree = createTestTree();
      // 路径 [0, 1, 5] 中 id=12 没有 children，深层不存在
      const updated = TreeUtils.updateTreeItemByIdxs(tree, [0, 1, 5], "id", 999);
      expect(updated).not.toBe(tree);
    });

    it("应该处理扁平树中查找失败的情况", () => {
      // 数据中没有 _level === 0 的节点
      const flatData = [{ id: 1, _level: 5, children: [] }];
      const updated = TreeUtils.updateTreeItemByIdxs(flatData as any, [0], "id", 999);
      expect(updated).not.toBe(flatData);
    });
  });

  describe("updateTreeItemsByIdxs", () => {
    it("应该正确更新多个树项", () => {
      const data = [
        { id: 1, children: [{ id: 11 }, { id: 12 }] },
        { id: 2, children: [{ id: 21 }] },
      ];
      const updates: UpdateOperation<(typeof data)[number]>[] = [
        { idxs: [0, 0], field: "id", value: 111 },
        { idxs: [1, 0], field: "id", value: 222 },
      ];
      const updatedData = TreeUtils.updateTreeItemsByIdxs(TreeUtils.initTree(data), updates);
      expect(updatedData[0].children[0].id).toBe(111);
      expect(updatedData[1].children[0].id).toBe(222);
      expect(updatedData).not.toBe(data);
    });

    it("应该在updates为空时返回数据副本", () => {
      const tree = createTestTree();
      const updated = TreeUtils.updateTreeItemsByIdxs(tree, []);
      expect(updated).not.toBe(tree);
      expect(updated.length).toBe(tree.length);
    });

    it("应该跳过无效的更新操作", () => {
      const tree = createTestTree();
      const updates = [
        { idxs: [99], field: "id" as const, value: 999 },
        { idxs: [0], field: "id" as const, value: 100 },
      ];
      const updated = TreeUtils.updateTreeItemsByIdxs(tree, updates);
      // 第一个更新无效，第二个生效
      expect(updated[0].id).toBe(100);
    });
  });

  describe("deleteTreeItemByIdxs", () => {
    it("应该通过idxs正确删除树项", () => {
      const data = [
        { id: 1, children: [{ id: 11 }, { id: 12 }] },
        { id: 2, children: [{ id: 21 }] },
      ];
      const updatedData = TreeUtils.deleteTreeItemByIdxs(TreeUtils.initTree(data), [0, 0]);
      expect(updatedData[0].children.length).toBe(1);
      expect(updatedData[0].children[0].id).toBe(12);
      expect(updatedData).not.toBe(data);
    });

    it("应该正确删除根节点（idxs长度为1）", () => {
      const tree = createTestTree();
      const originalLen = tree.length;
      const updated = TreeUtils.deleteTreeItemByIdxs(tree, [1]);
      expect(updated.length).toBe(originalLen - 1);
      expect(updated.find((o: any) => o.id === 2)).toBeUndefined();
    });

    it("应该在idxs为空时返回数据副本", () => {
      const tree = createTestTree();
      const updated = TreeUtils.deleteTreeItemByIdxs(tree, []);
      expect(updated).not.toBe(tree);
      expect(updated.length).toBe(tree.length);
    });
  });

  describe("deleteTreeItemsByIdxs", () => {
    it("应该正确删除多个树项", () => {
      const data = [
        { id: 1, children: [{ id: 11 }, { id: 12 }] },
        { id: 2, children: [{ id: 21 }] },
      ];
      const idxsList = [
        [0, 0],
        [1, 0],
      ];
      const updatedData = TreeUtils.deleteTreeItemsByIdxs(TreeUtils.initTree(data), idxsList);
      expect(updatedData[0].children.length).toBe(1);
      expect(updatedData[1].children.length).toBe(0);
      expect(updatedData).not.toBe(data);
    });

    it("应该在idxsList为空时返回数据副本", () => {
      const tree = createTestTree();
      const updated = TreeUtils.deleteTreeItemsByIdxs(tree, []);
      expect(updated).not.toBe(tree);
      expect(updated.length).toBe(tree.length);
    });

    it("应该正确批量删除根节点（降序删除避免索引偏移）", () => {
      const tree = createTestTree();
      // 删除第0个和第1个根节点
      const updated = TreeUtils.deleteTreeItemsByIdxs(tree, [[0], [1]]);
      expect(updated.length).toBe(tree.length - 2);
      // 只剩下原来的第3个根节点（id=3）
      expect(updated[0].id).toBe(3);
    });

    it("应该正确处理相同idxs路径", () => {
      const tree = createTestTree();
      const originalChildCount = tree[0].children.length;
      const updated = TreeUtils.deleteTreeItemsByIdxs(tree, [
        [0, 0],
        [0, 0],
      ]);
      // 删除 [0,0] 两次，第一次删掉原 index 0，第二次又删当前 index 0
      expect(updated[0].children.length).toBe(originalChildCount - 2);
    });
  });
});
