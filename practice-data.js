/* CatchUp CS101 V2 · 试运行（示例内容）
 * AI 辅助生成，尚未逐题人工审核；不是正式试题或教师审核题库。
 * 题干、选项、原索引 answer 与解析保留自提供的概念练习。
 * answer 始终是原 options 的零基索引，不随显示顺序改变。
 * 无原始来源条目的题目不补造 sources。所有字段只按纯文本渲染。
 */
(function (root) {
  "use strict";

  root.PRACTICE_QUESTIONS = [
    {
      "id": "foundations-01",
      "category": "foundations",
      "type": "single",
      "prompt": "二进制数 10110 按无符号整数解释，等于哪个十进制数？",
      "options": [
        "22",
        "20",
        "26",
        "18"
      ],
      "answer": 0,
      "explanation": "各位权重从右到左为 1、2、4、8、16，因此 10110 = 16 + 4 + 2 = 22。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-02",
      "category": "foundations",
      "type": "single",
      "prompt": "十进制整数 13 写成四位无符号二进制数是什么？",
      "options": [
        "1011",
        "1101",
        "1110",
        "1001"
      ],
      "answer": 1,
      "explanation": "13 = 8 + 4 + 1，对应 8、4、2、1 的位分别为 1、1、0、1。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-03",
      "category": "foundations",
      "type": "single",
      "prompt": "固定用 8 位表示无符号整数时，可表示的范围是什么？",
      "options": [
        "1 到 256",
        "-128 到 127",
        "0 到 255",
        "0 到 256"
      ],
      "answer": 2,
      "explanation": "8 位有 2 的 8 次方即 256 种组合，从 0 开始编号，最大值为 255。负数需要另行约定表示规则。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-04",
      "category": "foundations",
      "type": "single",
      "prompt": "按 1 字节等于 8 位计算，3 字节共有多少位？",
      "options": [
        "3 位",
        "8 位",
        "11 位",
        "24 位"
      ],
      "answer": 3,
      "explanation": "位数为字节数乘以 8，因此 3 × 8 = 24 位。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-05",
      "category": "foundations",
      "type": "single",
      "prompt": "字节 01000001 可以表示整数 65，也可以按 ASCII 表示字母 A。这说明什么？",
      "options": [
        "位串的意义依赖解释规则",
        "位串只能表示文字",
        "一个字节能自动识别自己的类型",
        "二进制数据天然经过加密"
      ],
      "answer": 0,
      "explanation": "同一组位可以按不同编码或数据类型解释。需要结合程序和文件格式约定确定意义。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-06",
      "category": "foundations",
      "type": "single",
      "prompt": "关于 Unicode 与 UTF-8，哪项描述正确？",
      "options": [
        "Unicode 要求每个字符固定占两个字节",
        "Unicode 分配码点，UTF-8 把码点编码成字节",
        "UTF-8 是一种图片压缩算法",
        "码点与屏幕上的可见字符永远一一对应"
      ],
      "answer": 1,
      "explanation": "Unicode 定义字符及其码点，UTF-8 是编码方式之一。可见字符可能由多个码点组成，编码长度也不是固定两字节。",
      "difficulty": "进阶"
    },
    {
      "id": "foundations-07",
      "category": "foundations",
      "type": "single",
      "prompt": "只把文件名从 notes.txt 改为 notes.png，且不改变文件内容，会发生什么？",
      "options": [
        "文本自动转为有效 PNG 图像",
        "所有字节自动被删除",
        "名称改变，但内部数据不会自动转换为图像格式",
        "文件一定被加密"
      ],
      "answer": 2,
      "explanation": "扩展名是命名线索，重命名不会执行内容编码或格式转换；某些程序的打开方式可能因此改变。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-08",
      "category": "foundations",
      "type": "single",
      "prompt": "在简化 CPU 模型中，程序计数器 PC 的主要作用是什么？",
      "options": [
        "永久保存所有用户文件",
        "决定屏幕像素的颜色",
        "记录内存的总容量",
        "指出接下来要取出的指令位置"
      ],
      "answer": 3,
      "explanation": "PC 用于定位下一条要取出的指令。顺序执行时向后移动，跳转等操作则可能改变它的值。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-09",
      "category": "foundations",
      "type": "single",
      "prompt": "约定 LOAD n 将数值 n 放入寄存器 A，ADD n 令 A 加 n，STORE a 将 A 写入地址 a。执行 LOAD 6、ADD 9、STORE 20 后，地址 20 保存什么？",
      "options": [
        "15",
        "20",
        "6",
        "9"
      ],
      "answer": 0,
      "explanation": "LOAD 6 后 A = 6；ADD 9 后 A = 15；STORE 20 将 15 写入地址 20，地址不是要相加的数值。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-10",
      "category": "foundations",
      "type": "single",
      "prompt": "上述模型中，A 初始为 8，执行 STORE 12 后，哪项状态描述符合约定？",
      "options": [
        "A 变成 12，地址 12 不变",
        "地址 12 保存 8，A 仍为 8",
        "地址 8 保存 12，A 清零",
        "A 与所有内存格都变成 12"
      ],
      "answer": 1,
      "explanation": "STORE 12 把 A 的当前值复制到地址 12；此教学约定没有要求改变 A 或其他内存位置。",
      "difficulty": "进阶"
    },
    {
      "id": "foundations-11",
      "category": "foundations",
      "type": "single",
      "prompt": "哪项最恰当地描述寄存器？",
      "options": [
        "用于跨断电永久备份的大容量设备",
        "互联网中的远程域名记录",
        "处理器内部用于快速保存少量状态的存储位置",
        "所有程序的源代码文件"
      ],
      "answer": 2,
      "explanation": "寄存器位于处理器内部，容量通常很小，用于保存当前运算数据、地址等状态，不是长期备份设备。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-12",
      "category": "foundations",
      "type": "single",
      "prompt": "需要在关机断电后继续保留一份报告，通常应保存到哪里？",
      "options": [
        "只保存在 CPU 寄存器中",
        "只保存在普通工作内存中",
        "只保存在尚未保存的编辑缓冲区中",
        "磁盘或闪存等持久存储中"
      ],
      "answer": 3,
      "explanation": "常见工作内存和寄存器不能作为断电后的可靠保存位置。持久存储用于跨断电保留数据，重要数据还应备份。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-13",
      "category": "foundations",
      "type": "single",
      "prompt": "简化 CPU 的基本指令处理过程，哪种顺序最合适？",
      "options": [
        "取指、译码、执行",
        "执行、取指、译码",
        "译码、关机、取指",
        "存档、绘图、断电"
      ],
      "answer": 0,
      "explanation": "CPU 先取得指令，再理解操作含义，最后执行并更新状态。这是概念模型，真实硬件可能重叠处理多个阶段。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-14",
      "category": "foundations",
      "type": "single",
      "prompt": "若只用 4 位保存无符号整数，运算 15 + 1 的数学结果为何不能直接完整表示？",
      "options": [
        "4 位最多只能表示 14",
        "结果 16 超出 0 到 15 的范围",
        "二进制中不存在加法",
        "所有偶数都需要 8 位"
      ],
      "answer": 1,
      "explanation": "4 位共有 16 种组合，可表示 0 到 15。数学结果 16 需要更多位；实际系统怎样处理溢出取决于规则。",
      "difficulty": "进阶"
    },
    {
      "id": "foundations-15",
      "category": "foundations",
      "type": "single",
      "prompt": "用每像素固定 3 字节的方式存储一幅 2 × 2 图像，不计文件头、压缩和其他开销，像素数据占多少字节？",
      "options": [
        "4 字节",
        "6 字节",
        "12 字节",
        "24 字节"
      ],
      "answer": 2,
      "explanation": "图像共有 2 × 2 = 4 个像素，每个像素 3 字节，总共 4 × 3 = 12 字节。",
      "difficulty": "进阶"
    },
    {
      "id": "foundations-16",
      "category": "foundations",
      "type": "single",
      "prompt": "关于程序和运行状态，哪项区分正确？",
      "options": [
        "程序就是此刻所有寄存器数值",
        "同一程序的每次执行状态必然完全相同",
        "运行状态只包括屏幕内容",
        "程序规定步骤，运行状态描述某一步的寄存器和内存等内容"
      ],
      "answer": 3,
      "explanation": "程序是操作规则，状态是执行过程中某一时刻的具体内容；输入不同或执行位置不同都可能导致状态不同。",
      "difficulty": "进阶"
    },
    {
      "id": "foundations-17",
      "category": "foundations",
      "type": "boolean",
      "prompt": "只知道一个位串而不知道编码约定，通常不足以唯一确定它表达的含义。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "数字、文字、指令等都可由位表示，必须依赖编码规则与上下文解释。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-18",
      "category": "foundations",
      "type": "boolean",
      "prompt": "把一段明文写成二进制数字，就足以保证未经授权的人无法读懂。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "二进制是一种表示方式，不是保密机制；了解编码规则的人可以恢复内容。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-19",
      "category": "foundations",
      "type": "boolean",
      "prompt": "教学 CPU 模型可以省略缓存和流水线，因此不能把它直接当作所有真实处理器的完整规范。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "模型保留了有助于理解的部分，真实处理器的结构和指令细节要查相应规范。",
      "difficulty": "基础"
    },
    {
      "id": "foundations-20",
      "category": "foundations",
      "type": "boolean",
      "prompt": "在 UTF-8 中，任何一个可见字符都恰好占两个字节。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "UTF-8 的编码长度可变，而且可见字符还可能由多个码点组成，不能统一认定为两个字节。",
      "difficulty": "进阶"
    },
    {
      "id": "logic-01",
      "category": "logic",
      "type": "single",
      "prompt": "当布尔值 A 为真、B 为假时，A AND B 的结果是什么？",
      "options": [
        "假",
        "真",
        "同时为真和假",
        "由 A 的名称决定"
      ],
      "answer": 0,
      "explanation": "AND 要求两个条件都为真；B 为假已经使整个合取为假。",
      "difficulty": "基础"
    },
    {
      "id": "logic-02",
      "category": "logic",
      "type": "single",
      "prompt": "采用包含式 OR 时，A 与 B 都为真，A OR B 的结果是什么？",
      "options": [
        "假",
        "真",
        "无法判断",
        "必须先将 A 取反"
      ],
      "answer": 1,
      "explanation": "包含式 OR 在至少一个条件为真时为真，也包括两个条件同时为真的情况。",
      "difficulty": "基础"
    },
    {
      "id": "logic-03",
      "category": "logic",
      "type": "single",
      "prompt": "NOT (A AND B) 与哪个表达式等价？",
      "options": [
        "(NOT A) AND (NOT B)",
        "A OR B",
        "(NOT A) OR (NOT B)",
        "A AND (NOT B)"
      ],
      "answer": 2,
      "explanation": "按德摩根律，否定合取要把 AND 换成 OR，并同时否定两个条件。",
      "difficulty": "进阶"
    },
    {
      "id": "logic-04",
      "category": "logic",
      "type": "single",
      "prompt": "NOT (A OR B) 与哪个表达式等价？",
      "options": [
        "A AND B",
        "(NOT A) OR (NOT B)",
        "A OR (NOT B)",
        "(NOT A) AND (NOT B)"
      ],
      "answer": 3,
      "explanation": "至少一个成立的否定是两个都不成立，即非 A 且非 B。",
      "difficulty": "进阶"
    },
    {
      "id": "logic-05",
      "category": "logic",
      "type": "single",
      "prompt": "设 A 表示“已读说明”，B 表示“已完成练习”。提示仅在两件事都没做时出现，条件应是什么？",
      "options": [
        "(NOT A) AND (NOT B)",
        "(NOT A) OR (NOT B)",
        "A AND B",
        "A OR B"
      ],
      "answer": 0,
      "explanation": "两件事都没做要求 A、B 同时为假，用 AND 连接两个否定条件。",
      "difficulty": "基础"
    },
    {
      "id": "logic-06",
      "category": "logic",
      "type": "single",
      "prompt": "规则要求“方案 A 与方案 B 恰好选择一个”。哪种情况不满足规则？",
      "options": [
        "只选 A",
        "A、B 都选",
        "只选 B",
        "选择 A 且不选 B"
      ],
      "answer": 1,
      "explanation": "恰好一个成立是异或含义，同时选择两个不符合要求；只选其中一个符合。",
      "difficulty": "基础"
    },
    {
      "id": "logic-07",
      "category": "logic",
      "type": "single",
      "prompt": "对两个独立布尔变量 A、B 列出完整真值表，需要考虑多少种输入组合？",
      "options": [
        "2 种",
        "3 种",
        "4 种",
        "8 种"
      ],
      "answer": 2,
      "explanation": "每个变量有真、假两种取值，两者共有 2 × 2 = 4 种组合。",
      "difficulty": "基础"
    },
    {
      "id": "logic-08",
      "category": "logic",
      "type": "single",
      "prompt": "若 x = 5，条件 (x > 3) AND (x < 5) 的结果是什么？",
      "options": [
        "真，因为 x > 3",
        "真，因为小于包含等于",
        "无法判断，因为两个条件不同",
        "假，因为 x < 5 不成立"
      ],
      "answer": 3,
      "explanation": "5 > 3 为真，但 5 < 5 为假；AND 的结果为假。严格小于不包含等于。",
      "difficulty": "基础"
    },
    {
      "id": "logic-09",
      "category": "logic",
      "type": "single",
      "prompt": "对数值 x，区间条件 10 ≤ x ≤ 20 的否定应如何表达？",
      "options": [
        "x < 10 OR x > 20",
        "x ≤ 10 AND x ≥ 20",
        "x > 10 AND x < 20",
        "x < 10 AND x > 20"
      ],
      "answer": 0,
      "explanation": "不在闭区间内，就是小于下界或大于上界；端点 10 和 20 仍属于原区间。",
      "difficulty": "进阶"
    },
    {
      "id": "logic-10",
      "category": "logic",
      "type": "single",
      "prompt": "设 A 为假，B 为真，C 为假。表达式 (A OR B) AND (NOT C) 的值是什么？",
      "options": [
        "假",
        "真",
        "等于 C",
        "无法由这些值确定"
      ],
      "answer": 1,
      "explanation": "A OR B 为真，NOT C 也为真，两个真通过 AND 得到真。",
      "difficulty": "进阶"
    },
    {
      "id": "logic-11",
      "category": "logic",
      "type": "single",
      "prompt": "布尔表达式 A OR (NOT A) 对 A 的所有可能取值有什么结果？",
      "options": [
        "总为假",
        "只有 A 为真时才为真",
        "总为真",
        "只有 A 为假时才为假"
      ],
      "answer": 2,
      "explanation": "A 为真时左项成立，A 为假时右项成立；在二值布尔逻辑中该表达式恒真。",
      "difficulty": "基础"
    },
    {
      "id": "logic-12",
      "category": "logic",
      "type": "single",
      "prompt": "要证明 A OR B 与 A AND B 并非总是等价，哪个输入可作为反例？",
      "options": [
        "A 真、B 真",
        "A 假、B 假",
        "A 与 B 都取同一个布尔值",
        "A 真、B 假"
      ],
      "answer": 3,
      "explanation": "当 A 真、B 假时，OR 为真而 AND 为假；找到一组结果不同的输入就能否定恒等。",
      "difficulty": "进阶"
    },
    {
      "id": "logic-13",
      "category": "logic",
      "type": "single",
      "prompt": "产品规则只写“学生或教师可申请”，但没说明兼具两种身份的情况。最合理的下一步是什么？",
      "options": [
        "确认“或”是否允许两种身份同时成立",
        "默认两种身份同时成立会导致程序崩溃",
        "直接删除教师条件",
        "把“或”无条件改成“并且”"
      ],
      "answer": 0,
      "explanation": "自然语言的“或”可能有歧义，应先澄清包含式或异或含义，再写程序条件。",
      "difficulty": "基础"
    },
    {
      "id": "logic-14",
      "category": "logic",
      "type": "single",
      "prompt": "关于观察与因果，哪项推断最严谨？",
      "options": [
        "A、B 同时发生一次，已证明 A 导致 B",
        "A、B 同时发生是观察，因果关系还需额外证据",
        "A 发生在 B 之前，就必然是 B 的唯一原因",
        "只要有相关性，就不必检查其他因素"
      ],
      "answer": 1,
      "explanation": "共同出现或先后出现本身不能排除巧合、共同原因等可能，不能直接等同于因果证明。",
      "difficulty": "进阶"
    },
    {
      "id": "logic-15",
      "category": "logic",
      "type": "single",
      "prompt": "对布尔变量 A，NOT (NOT A) 等价于什么？",
      "options": [
        "总为真",
        "总为假",
        "A",
        "NOT A"
      ],
      "answer": 2,
      "explanation": "连续两次否定会恢复原布尔值：真变假再变真，假变真再变假。",
      "difficulty": "基础"
    },
    {
      "id": "logic-16",
      "category": "logic",
      "type": "single",
      "prompt": "程序执行“若 x ≥ 0 则输出甲，否则输出乙”。当 x = 0 时输出什么？",
      "options": [
        "甲和乙都输出",
        "不输出任何内容",
        "乙",
        "甲"
      ],
      "answer": 3,
      "explanation": "0 ≥ 0 为真，进入第一个分支。if/else 在这次判断中只执行所选的一侧。",
      "difficulty": "基础"
    },
    {
      "id": "logic-17",
      "category": "logic",
      "type": "boolean",
      "prompt": "在二值布尔逻辑中，A AND B 与 B AND A 对所有输入的结果相同。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "这是合取的交换律，两个条件的布尔值互换不会改变“都为真才成立”的规则。此处讨论逻辑值，不涉及程序表达式的副作用。",
      "difficulty": "基础"
    },
    {
      "id": "logic-18",
      "category": "logic",
      "type": "boolean",
      "prompt": "“不是 A 和 B 都成立”表示 A 和 B 必须都不成立。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "否定“两者都成立”只需至少一个不成立，即非 A 或非 B；不要求两者同时为假。",
      "difficulty": "进阶"
    },
    {
      "id": "logic-19",
      "category": "logic",
      "type": "boolean",
      "prompt": "当 A 为假时，无论 B 的布尔值是什么，A AND B 都为假。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "AND 要求全部条件为真，已有一个假条件即可确定整个结果为假。",
      "difficulty": "基础"
    },
    {
      "id": "logic-20",
      "category": "logic",
      "type": "boolean",
      "prompt": "检查复杂条件时，只测试所有变量都为真的情况，就能覆盖它的完整真值表。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "还需检查其他真值组合。混合真假和全部为假的输入可能暴露条件组合中的错误。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-01",
      "category": "algorithms",
      "type": "single",
      "prompt": "关于顺序查找，哪项描述正确？",
      "options": [
        "可用于未排序列表",
        "必须先按升序排序",
        "总能一次比较就找到目标",
        "只能查找数字，不能查找文字"
      ],
      "answer": 0,
      "explanation": "顺序查找逐项比较，不依赖数据有序性；最坏情况下需要检查全部项目。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-02",
      "category": "algorithms",
      "type": "single",
      "prompt": "在包含 9 项的列表中顺序查找一个不存在的目标，若每项只检查一次，需要检查多少项？",
      "options": [
        "0 项",
        "9 项",
        "4 项",
        "10 项"
      ],
      "answer": 1,
      "explanation": "只有检查完全部 9 项后才能确认不存在，因此恰好检查 9 项。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-03",
      "category": "algorithms",
      "type": "single",
      "prompt": "在升序数组中使用通常的二分查找，哪组前提最合适？",
      "options": [
        "元素必须都是偶数",
        "数据必须没有任何重复值",
        "按比较规则有序，且能高效访问中间项",
        "目标必须已知存在于数组中"
      ],
      "answer": 2,
      "explanation": "二分依靠有序性安全排除半个范围，高效访问中点支持对数级查找。基本存在性查找允许重复值，也允许目标不存在。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-04",
      "category": "algorithms",
      "type": "single",
      "prompt": "对升序值 1 到 16 二分查找 13，每次在闭区间内选择向下取整的中点值，比较次序是什么？",
      "options": [
        "8、4、2、1",
        "16、15、14、13",
        "8、12、10、13",
        "8、12、14、13"
      ],
      "answer": 3,
      "explanation": "先比较 8，再在 9 到 16 中比较 12，再在 13 到 16 中比较 14，最后在 13 到 13 中找到 13。",
      "difficulty": "进阶"
    },
    {
      "id": "algorithms-05",
      "category": "algorithms",
      "type": "single",
      "prompt": "通常所说顺序查找的最坏时间复杂度是什么？",
      "options": [
        "O(n)",
        "O(1)",
        "O(log n)",
        "O(n²)"
      ],
      "answer": 0,
      "explanation": "若有 n 项，最坏要检查 n 项；在每次比较成本固定的模型中，工作量随 n 线性增长。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-06",
      "category": "algorithms",
      "type": "single",
      "prompt": "对可高效随机访问的有序数组，通常二分查找的最坏时间复杂度是什么？",
      "options": [
        "O(n²)",
        "O(log n)",
        "O(n)",
        "O(2 的 n 次方)"
      ],
      "answer": 1,
      "explanation": "每轮将候选范围缩小约一半，轮数随输入规模按对数增长。这里不包含事先排序的成本。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-07",
      "category": "algorithms",
      "type": "single",
      "prompt": "算法的 O(n) 通常描述什么？",
      "options": [
        "对所有输入都恰好执行 n 秒",
        "只在 n 小于 100 时有效",
        "工作量随输入规模增长的渐近上界",
        "完全不受硬件和实现影响的精确耗时"
      ],
      "answer": 2,
      "explanation": "大 O 用于描述增长上界，并非精确秒数；常数、输入特征和执行环境仍影响实际时间。",
      "difficulty": "进阶"
    },
    {
      "id": "algorithms-08",
      "category": "algorithms",
      "type": "single",
      "prompt": "对一份未排序数据只查找一次，哪种判断最合理？",
      "options": [
        "二分查找无需排序就一定正确",
        "先排序的总耗时永远更少",
        "顺序查找在任何规模下都更慢",
        "应比较顺序查找成本与排序后查找的总成本"
      ],
      "answer": 3,
      "explanation": "排序是额外工作，只查一次时未必能抵消成本，不能只比较查找阶段的复杂度。",
      "difficulty": "进阶"
    },
    {
      "id": "algorithms-09",
      "category": "algorithms",
      "type": "single",
      "prompt": "平均数函数约定只接受非空、有限数字列表，收到空列表时最合适的行为是什么？",
      "options": [
        "返回约定的无数据提示，不执行除法",
        "默认平均数为 1",
        "执行 0 除以 0 并声称结果可靠",
        "偷偷加入一个分数再计算"
      ],
      "answer": 0,
      "explanation": "空列表没有可按该约定计算的平均值，应走特殊分支，避免用数量 0 作除数。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-10",
      "category": "algorithms",
      "type": "single",
      "prompt": "列表 [-2, 2, 6] 的算术平均数是多少？",
      "options": [
        "6",
        "2",
        "3",
        "-2"
      ],
      "answer": 1,
      "explanation": "总和为 -2 + 2 + 6 = 6，项目数为 3，因此平均数为 6 ÷ 3 = 2。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-11",
      "category": "algorithms",
      "type": "single",
      "prompt": "哪个测试最直接检查查找算法对空输入的处理？",
      "options": [
        "在 [1, 2, 3] 中查找 2",
        "在 [1] 中查找 1",
        "在 [] 中查找 7",
        "在 [7, 7] 中查找 7"
      ],
      "answer": 2,
      "explanation": "空列表没有任何候选项，应安全返回未找到，而不是访问不存在的中间元素。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-12",
      "category": "algorithms",
      "type": "single",
      "prompt": "二分查找使用闭区间 [low, high]，当中点值小于目标时，通常应如何缩小范围？",
      "options": [
        "令 high = mid + 1",
        "令 low = mid，始终保留已排除的中点",
        "令 high = mid - 1",
        "令 low = mid + 1"
      ],
      "answer": 3,
      "explanation": "有序性保证中点及左侧都不可能是目标，因此下一轮从 mid + 1 开始，也确保范围向前推进。",
      "difficulty": "进阶"
    },
    {
      "id": "algorithms-13",
      "category": "algorithms",
      "type": "single",
      "prompt": "二分查找采用闭区间 [low, high]，候选范围为空的条件是什么？",
      "options": [
        "low > high",
        "low = high",
        "low = 0",
        "high > low"
      ],
      "answer": 0,
      "explanation": "low = high 时仍有一个候选元素；只有 low 超过 high 才表示候选范围已空。",
      "difficulty": "进阶"
    },
    {
      "id": "algorithms-14",
      "category": "algorithms",
      "type": "single",
      "prompt": "平均数函数仅接受有限数字。收到 [2, \"苹果\", 4] 时，应如何处理？",
      "options": [
        "把“苹果”默认为 0 并继续",
        "按约定拒绝无效输入并给出清晰提示",
        "把“苹果”当作 2 处理",
        "随机删除一个数字让长度变为 2"
      ],
      "answer": 1,
      "explanation": "输入不符合契约，应明确报告问题；静默替换会改变数据含义，让输出看似有效却不可依赖。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-15",
      "category": "algorithms",
      "type": "single",
      "prompt": "在使用常见二进制浮点数的 JavaScript 中，为什么不能普遍依赖 0.1 + 0.2 === 0.3 来判断十进制计算正确？",
      "options": [
        "加法运算符总会把数字变成字符串",
        "JavaScript 无法表示整数 3",
        "部分十进制小数无法被有限二进制浮点数精确表示",
        "所有浮点运算都会产生完全随机的结果"
      ],
      "answer": 2,
      "explanation": "0.1 和 0.2 的常见二进制浮点表示存在舍入误差，和可能不严格等于 0.3；需要依据业务选择适当精度策略。",
      "difficulty": "进阶"
    },
    {
      "id": "algorithms-16",
      "category": "algorithms",
      "type": "single",
      "prompt": "为平均数程序准备测试时，哪种做法最能减少“用相同错误逻辑验证自己”的风险？",
      "options": [
        "不计算预期值，只看程序是否运行",
        "直接复制被测函数作为唯一参考",
        "只测一个最顺利的输入",
        "先独立手算预期结果，再与程序输出比较"
      ],
      "answer": 3,
      "explanation": "独立推导预期值可降低共享错误的风险，还应覆盖空输入、单元素、负数等边界与无效输入。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-17",
      "category": "algorithms",
      "type": "boolean",
      "prompt": "顺序查找允许在第一次遇到匹配目标后立即结束，而不再检查剩余项目。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "若任务只是判断是否存在或返回首个匹配项，发现目标后即可停止；若要求全部匹配位置则需继续。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-18",
      "category": "algorithms",
      "type": "boolean",
      "prompt": "对任意未排序列表，直接按中点大小排除一半元素的二分查找仍能保证正确。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "未排序时中点大小不能推断左右区域，可能直接丢弃目标所在的位置。",
      "difficulty": "基础"
    },
    {
      "id": "algorithms-19",
      "category": "algorithms",
      "type": "boolean",
      "prompt": "有限个测试样例全部通过，通常不能单独作为算法对所有合法输入都正确的证明。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "样例只覆盖部分输入；全面正确性通常还需要基于契约、循环不变量等的推理或其他证明方法。",
      "difficulty": "进阶"
    },
    {
      "id": "algorithms-20",
      "category": "algorithms",
      "type": "boolean",
      "prompt": "只要算法的渐近复杂度更低，它在每一个小规模输入上都必定更快。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "常数开销、预处理和具体实现可能使渐近更优的算法在小规模输入上更慢。",
      "difficulty": "基础"
    },
    {
      "id": "systems-01",
      "category": "systems",
      "type": "single",
      "prompt": "用户发起一次操作到收到完整结果共花了 240 毫秒，这个指标最直接描述什么？",
      "options": [
        "此次操作的延迟",
        "每秒完成的任务数",
        "磁盘总容量",
        "服务器的机器数量"
      ],
      "answer": 0,
      "explanation": "延迟描述单次任务从开始到结束的耗时；单位时间内完成多少任务是吞吐量。",
      "difficulty": "基础"
    },
    {
      "id": "systems-02",
      "category": "systems",
      "type": "single",
      "prompt": "某系统在 10 秒内完成 500 个任务，这段时间的平均吞吐量是多少？",
      "options": [
        "5000 个任务/秒",
        "50 个任务/秒",
        "5 个任务/秒",
        "20 个任务/秒"
      ],
      "answer": 1,
      "explanation": "平均吞吐量为完成数量除以时间：500 ÷ 10 = 50 个任务/秒。",
      "difficulty": "基础"
    },
    {
      "id": "systems-03",
      "category": "systems",
      "type": "single",
      "prompt": "理想流水流程有两个独立工位，处理能力分别为每分钟 12 件和 5 件。需求充足、无其他限制时，长期总吞吐量最多是多少？",
      "options": [
        "17 件/分钟",
        "12 件/分钟",
        "5 件/分钟",
        "60 件/分钟"
      ],
      "answer": 2,
      "explanation": "每件任务都必须经过两个工位，较慢工位每分钟只能完成 5 件，限制了长期输出。",
      "difficulty": "基础"
    },
    {
      "id": "systems-04",
      "category": "systems",
      "type": "single",
      "prompt": "上述两工位能力为每分钟 12 件和 5 件，只把前者提高到每分钟 24 件，其他条件不变，长期输出上限如何变化？",
      "options": [
        "提高到 24 件/分钟",
        "提高到 29 件/分钟",
        "下降到 0 件/分钟",
        "仍为 5 件/分钟"
      ],
      "answer": 3,
      "explanation": "第二工位仍只能处理每分钟 5 件，未改善瓶颈时，单独加快前一环节不能提高总输出上限。",
      "difficulty": "基础"
    },
    {
      "id": "systems-05",
      "category": "systems",
      "type": "single",
      "prompt": "任务以每分钟 7 个持续到达，单个服务环节每分钟最多处理 5 个，且任务不丢弃。长期最可能出现什么？",
      "options": [
        "等待队列持续积累",
        "等待队列必然自动清空",
        "每分钟完成数量自动变为 7",
        "每个任务的处理时间必然为零"
      ],
      "answer": 0,
      "explanation": "长期到达率超过服务能力，在没有丢弃、限流等变化时，未处理任务会不断积累。",
      "difficulty": "基础"
    },
    {
      "id": "systems-06",
      "category": "systems",
      "type": "single",
      "prompt": "准备优化一个响应缓慢的网站，最合理的第一步是什么？",
      "options": [
        "不测量，直接购买最多的 CPU",
        "测量主要环节的耗时、负载与等待情况",
        "删除全部错误日志",
        "只优化代码行数最多的模块"
      ],
      "answer": 1,
      "explanation": "先收集证据定位瓶颈，再选择优化方向；代码长短和单一资源指标都不能直接代表用户等待的原因。",
      "difficulty": "基础"
    },
    {
      "id": "systems-07",
      "category": "systems",
      "type": "single",
      "prompt": "缓存最直接的潜在收益是什么？",
      "options": [
        "让所有数据永不过期",
        "保证所有请求都不需要网络",
        "复用结果，减少重复计算或读取",
        "使存储容量变为无限"
      ],
      "answer": 2,
      "explanation": "缓存通过复用已取得的数据或计算结果减少重复工作；缓存未命中和数据更新仍需要处理。",
      "difficulty": "基础"
    },
    {
      "id": "systems-08",
      "category": "systems",
      "type": "single",
      "prompt": "商品价格已更新，但缓存仍返回旧价格。这个例子主要说明什么问题？",
      "options": [
        "二进制位权错误",
        "CPU 不支持加法",
        "任何缓存都没有价值",
        "缓存新鲜度和失效策略需要设计"
      ],
      "answer": 3,
      "explanation": "缓存内容可能落后于数据源，必须考虑有效期、更新或失效机制，并根据业务接受程度作取舍。",
      "difficulty": "基础"
    },
    {
      "id": "systems-09",
      "category": "systems",
      "type": "single",
      "prompt": "10 次请求中，9 次耗时 10 毫秒、1 次耗时 910 毫秒。平均耗时是多少？",
      "options": [
        "100 毫秒",
        "10 毫秒",
        "91 毫秒",
        "910 毫秒"
      ],
      "answer": 0,
      "explanation": "总耗时为 9 × 10 + 910 = 1000 毫秒，平均为 1000 ÷ 10 = 100 毫秒；平均数无法单独展示那次慢请求。",
      "difficulty": "进阶"
    },
    {
      "id": "systems-10",
      "category": "systems",
      "type": "single",
      "prompt": "为什么只报告平均响应时间可能不够？",
      "options": [
        "平均值能完整表示每个请求",
        "平均值可能掩盖少量特别慢的请求",
        "延迟没有统计意义",
        "吞吐量与用户体验完全相同"
      ],
      "answer": 1,
      "explanation": "用户可能遇到慢请求，除平均值外还应观察延迟分布、较高分位数或其他适合业务的指标。",
      "difficulty": "进阶"
    },
    {
      "id": "systems-11",
      "category": "systems",
      "type": "single",
      "prompt": "两组并行任务都频繁争用同一把锁。单纯增加工作线程可能怎样？",
      "options": [
        "必然让速度按线程数成比例提高",
        "自动消除锁的等待",
        "增加争用和等待，收益可能有限",
        "让共享数据不再需要协调"
      ],
      "answer": 2,
      "explanation": "共享资源的串行限制可能成为瓶颈，更多线程还可能增加协调开销，并不保证线性加速。",
      "difficulty": "进阶"
    },
    {
      "id": "systems-12",
      "category": "systems",
      "type": "single",
      "prompt": "分析网页响应时，明确“只测服务器处理耗时，不含网络和浏览器渲染”的主要意义是什么？",
      "options": [
        "证明用户总延迟等于服务器耗时",
        "证明网络永远不会影响用户体验",
        "使所有其他因素停止变化",
        "界定指标范围，避免把局部耗时误当成全程耗时"
      ],
      "answer": 3,
      "explanation": "测量边界决定指标代表什么；范围之外的网络、浏览器等因素仍可能影响端到端体验。",
      "difficulty": "进阶"
    },
    {
      "id": "systems-13",
      "category": "systems",
      "type": "single",
      "prompt": "串行任务原先由 80 毫秒计算和 20 毫秒读取组成。若只把计算加快为原来的两倍速度，其他不变，总耗时是多少？",
      "options": [
        "60 毫秒",
        "50 毫秒",
        "40 毫秒",
        "100 毫秒"
      ],
      "answer": 0,
      "explanation": "计算耗时变为 80 ÷ 2 = 40 毫秒，读取仍为 20 毫秒，总耗时 60 毫秒，并未整体减半。",
      "difficulty": "进阶"
    },
    {
      "id": "systems-14",
      "category": "systems",
      "type": "single",
      "prompt": "两个串行工位的能力原为每分钟 6 件、4 件。把第二工位改善到每分钟 9 件后，在理想稳定流水条件下哪个工位成为瓶颈？",
      "options": [
        "第二工位，因为数字更大",
        "第一工位，因为每分钟只能处理 6 件",
        "两个工位都不再有容量限制",
        "无法讨论任何长期上限"
      ],
      "answer": 1,
      "explanation": "改善后每件任务仍需经过第一工位，而它每分钟只能处理 6 件；瓶颈从第二工位转移到了第一工位。",
      "difficulty": "进阶"
    },
    {
      "id": "systems-15",
      "category": "systems",
      "type": "single",
      "prompt": "一个串行任务无排队、无重叠，先经历 30 毫秒网络阶段，再经历 50 毫秒处理阶段。总延迟是多少？",
      "options": [
        "20 毫秒",
        "50 毫秒",
        "80 毫秒",
        "1500 毫秒"
      ],
      "answer": 2,
      "explanation": "按题设两个阶段依次进行且不重叠，总延迟为 30 + 50 = 80 毫秒。",
      "difficulty": "基础"
    },
    {
      "id": "systems-16",
      "category": "systems",
      "type": "single",
      "prompt": "下列哪项属于系统优化中需要明确的取舍？",
      "options": [
        "只追求最快，完全忽略数据是否正确",
        "把所有错误都隐藏即可提高可靠性",
        "只要增加硬件就无需测量",
        "增加缓存可能减少读取耗时，但需承担存储与一致性管理成本"
      ],
      "answer": 3,
      "explanation": "优化常有收益与代价；缓存消耗空间，还需要管理数据更新，不能只看命中时的速度。",
      "difficulty": "进阶"
    },
    {
      "id": "systems-17",
      "category": "systems",
      "type": "boolean",
      "prompt": "延迟衡量单次任务耗时，吞吐量衡量单位时间完成量，两者不应混为同一个指标。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "两个指标描述不同维度。通过并行增加完成量，不代表每个任务的延迟都按相同比例下降。",
      "difficulty": "基础"
    },
    {
      "id": "systems-18",
      "category": "systems",
      "type": "boolean",
      "prompt": "只看到 CPU 使用率较高，就足以证明 CPU 是系统唯一瓶颈。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "还需结合请求耗时、网络、存储、队列、锁等待等证据，高使用率本身不能排除其他瓶颈。",
      "difficulty": "基础"
    },
    {
      "id": "systems-19",
      "category": "systems",
      "type": "boolean",
      "prompt": "对系统某个瓶颈完成优化后，应重新测量，因为新的限制因素可能已经出现。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "瓶颈取决于各环节相对能力，改善一处可能让另一处成为新的限制。",
      "difficulty": "基础"
    },
    {
      "id": "systems-20",
      "category": "systems",
      "type": "boolean",
      "prompt": "启用缓存后，所有请求必定命中缓存，且返回数据必定是最新版本。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "首次请求、失效或容量限制都可能导致未命中，缓存数据也可能过期，需要明确策略。",
      "difficulty": "基础"
    },
    {
      "id": "networks-01",
      "category": "networks",
      "type": "single",
      "prompt": "在 URL https://example.org/books?id=7 中，主机名是哪一部分？",
      "options": [
        "example.org",
        "https",
        "/books",
        "id=7"
      ],
      "answer": 0,
      "explanation": "https 是协议方案，example.org 是主机名，/books 是路径，id=7 是查询部分。",
      "difficulty": "基础"
    },
    {
      "id": "networks-02",
      "category": "networks",
      "type": "single",
      "prompt": "典型网页访问中，DNS 主要帮助完成什么工作？",
      "options": [
        "把整个网页渲染成截图",
        "将主机名解析为 IP 地址等记录",
        "保证网页内容真实可信",
        "自动修复服务器的所有程序错误"
      ],
      "answer": 1,
      "explanation": "DNS 提供名称解析服务。取得地址并不意味着后续连接、TLS 或应用逻辑一定成功。",
      "difficulty": "基础"
    },
    {
      "id": "networks-03",
      "category": "networks",
      "type": "single",
      "prompt": "输入网址后，浏览器没有发出新的 DNS 网络查询，也可能正常打开网页。最合理的解释是什么？",
      "options": [
        "所有 HTTPS 都不需要知道服务器地址",
        "DNS 必须先关闭才能访问网页",
        "浏览器或操作系统可能已有可用的解析缓存",
        "URL 中的路径自动代替了 IP 地址"
      ],
      "answer": 2,
      "explanation": "可用缓存可能避免重复 DNS 查询，访问流程不一定每次都重新进行名称解析。",
      "difficulty": "基础"
    },
    {
      "id": "networks-04",
      "category": "networks",
      "type": "single",
      "prompt": "在正常验证证书的典型 HTTPS 连接中，TLS 的主要作用是什么？",
      "options": [
        "保证商家绝不欺诈",
        "保证服务器永远不会宕机",
        "把资源路径翻译成网页标题",
        "保护传输并帮助验证服务端身份"
      ],
      "answer": 3,
      "explanation": "TLS 提供传输机密性、完整性和身份验证相关机制，但不保证网站业务可信或内容无害。",
      "difficulty": "基础"
    },
    {
      "id": "networks-05",
      "category": "networks",
      "type": "single",
      "prompt": "关于 HTTP，不同版本的典型底层连接方式哪项正确？",
      "options": [
        "HTTP/1.1 和 HTTP/2 通常基于 TCP，HTTP/3 基于 QUIC",
        "所有 HTTP 版本都只基于同一种连接方式",
        "HTTP/3 不需要任何网络传输",
        "HTTP/2 只能通过蓝牙传输"
      ],
      "answer": 0,
      "explanation": "不能把所有网页访问都描述成完全相同的 TCP 流程；HTTP/3 使用 QUIC，而前两者通常使用 TCP。",
      "difficulty": "进阶"
    },
    {
      "id": "networks-06",
      "category": "networks",
      "type": "single",
      "prompt": "浏览器收到 HTML 后，页面引用的 CSS、脚本和图片通常怎样获得？",
      "options": [
        "必定已包含在一张完整屏幕截图中",
        "可能继续请求相关资源，或从缓存等来源取得",
        "只能由 DNS 直接生成",
        "只能由用户手工输入每个字节"
      ],
      "answer": 1,
      "explanation": "HTML 可引用其他资源，浏览器继续加载并解析渲染；缓存等机制可能减少网络请求。",
      "difficulty": "基础"
    },
    {
      "id": "networks-07",
      "category": "networks",
      "type": "single",
      "prompt": "访问某路径得到 HTTP 404，最直接的含义是什么？",
      "options": [
        "设备一定未连接 Wi-Fi",
        "服务器拒绝所有用户的所有请求",
        "本次响应表示未找到所请求的资源",
        "DNS 一定没有返回任何结果"
      ],
      "answer": 2,
      "explanation": "404 的语义是未找到请求资源。既然收到 HTTP 响应，就不能仅凭它断定本地网络完全断开。",
      "difficulty": "基础"
    },
    {
      "id": "networks-08",
      "category": "networks",
      "type": "single",
      "prompt": "HTTP 403 通常表示什么？",
      "options": [
        "请求必定成功并返回全部内容",
        "服务器要求永久重命名本地文件",
        "浏览器无法解析主机名",
        "服务器理解请求，但拒绝处理"
      ],
      "answer": 3,
      "explanation": "403 表示拒绝处理请求，可能涉及访问策略等原因；具体根因仍需结合上下文排查。",
      "difficulty": "基础"
    },
    {
      "id": "networks-09",
      "category": "networks",
      "type": "single",
      "prompt": "HTTP 状态码 500 属于哪一类？",
      "options": [
        "服务器端错误类",
        "成功响应类",
        "重定向类",
        "仅表示本地无线信号弱的类别"
      ],
      "answer": 0,
      "explanation": "5xx 是服务器端错误类别。状态码提供线索，但通常不足以单独说明底层根因。",
      "difficulty": "基础"
    },
    {
      "id": "networks-10",
      "category": "networks",
      "type": "single",
      "prompt": "设备显示已连接 Wi-Fi，但所有网站都打不开。哪种解释最严谨？",
      "options": [
        "Wi-Fi 图标证明 DNS 和远端服务器全部正常",
        "只证明建立了本地无线连接，仍需检查后续链路",
        "一定是每个网站都删除了首页",
        "一定要立刻关闭所有安全防护"
      ],
      "answer": 1,
      "explanation": "本地连接不代表已具备完整互联网路径，还可能存在认证、地址配置、DNS 或其他连接问题。",
      "difficulty": "基础"
    },
    {
      "id": "networks-11",
      "category": "networks",
      "type": "single",
      "prompt": "多个网站能正常访问，只有一个页面返回 404。下一步哪项检查最有针对性？",
      "options": [
        "立即更换所有设备硬盘",
        "认定整个互联网已断开",
        "检查该页面的 URL 路径及资源是否仍存在",
        "公开发布自己的密码请别人测试"
      ],
      "answer": 2,
      "explanation": "已有多个成功访问，且失败页面返回 HTTP 响应，应先围绕该资源路径收集证据，而非盲目判断全局网络故障。",
      "difficulty": "基础"
    },
    {
      "id": "networks-12",
      "category": "networks",
      "type": "single",
      "prompt": "访问 HTTPS 网站出现证书警告，最合理的处理原则是什么？",
      "options": [
        "无条件忽略并输入密码",
        "关闭所有证书验证以永久解决",
        "把账号令牌发给陌生人确认",
        "暂停敏感操作，核对网址并通过可信途径排查"
      ],
      "answer": 3,
      "explanation": "证书警告涉及身份验证风险，不应为了尝试访问而绕过验证或提交敏感信息。",
      "difficulty": "基础"
    },
    {
      "id": "networks-13",
      "category": "networks",
      "type": "single",
      "prompt": "在一次访问中，DNS 已成功解析，但连接目标端口超时。哪项推断合理？",
      "options": [
        "名称解析阶段有结果，但后续连接仍可能失败",
        "DNS 成功已证明应用业务完全正常",
        "端口超时说明 URL 必定没有主机名",
        "应把超时统一归类为 HTTP 404"
      ],
      "answer": 0,
      "explanation": "DNS、传输连接和应用响应是不同环节，一个阶段成功不能保证后续阶段成功；连接超时也不是收到 404。",
      "difficulty": "进阶"
    },
    {
      "id": "networks-14",
      "category": "networks",
      "type": "single",
      "prompt": "排查网络故障时，为什么建议每次只改变一个条件并记录结果？",
      "options": [
        "因为网络只能有一个配置项",
        "便于判断哪次改变与观察结果有关",
        "这样可以不再记录错误信息",
        "这样一定能在一次操作内修复全部问题"
      ],
      "answer": 1,
      "explanation": "同时改变多个条件会混淆因果线索。控制变量和记录观察有助于缩小问题范围，但不保证立刻修复。",
      "difficulty": "基础"
    },
    {
      "id": "networks-15",
      "category": "networks",
      "type": "single",
      "prompt": "分享 Network 面板记录用于求助前，最应该做什么？",
      "options": [
        "确保包含完整密码",
        "添加更多个人身份信息",
        "移除或遮蔽 Cookie、令牌及敏感查询参数等信息",
        "把所有记录当作天然公开信息"
      ],
      "answer": 2,
      "explanation": "请求头、Cookie 和 URL 查询参数可能包含访问凭据或隐私，分享前应审查并脱敏，必要时避免分享原始记录。",
      "difficulty": "基础"
    },
    {
      "id": "networks-16",
      "category": "networks",
      "type": "single",
      "prompt": "为什么不能把一个 IP 地址当作某一网页资源的完整地址？",
      "options": [
        "IP 地址只能表示图片",
        "同一主机永远只能有一个页面",
        "路径信息一定由 CPU 自动猜出",
        "访问还可能需要主机名、协议、路径等信息来确定资源"
      ],
      "answer": 3,
      "explanation": "IP 地址用于网络寻址，同一地址可服务多个站点和路径；URL 提供比单独 IP 更完整的资源定位信息。",
      "difficulty": "进阶"
    },
    {
      "id": "networks-17",
      "category": "networks",
      "type": "boolean",
      "prompt": "HTTP 请求得到 200 成功状态码，仍不代表网页上的所有说法都真实可信。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "状态码描述 HTTP 层的处理结果，不负责证明内容事实、商业信誉或所有业务逻辑都正确。",
      "difficulty": "基础"
    },
    {
      "id": "networks-18",
      "category": "networks",
      "type": "boolean",
      "prompt": "只要 ping 某网站失败，就能证明浏览器一定无法访问该网站。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "某些主机或网络限制 ping 相关探测，但仍允许网页连接，不能用单一探测结果替代实际访问判断。",
      "difficulty": "基础"
    },
    {
      "id": "networks-19",
      "category": "networks",
      "type": "boolean",
      "prompt": "网络排错可以按本地连接、名称解析、传输连接和应用响应等层次分别收集证据。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 0,
      "explanation": "分层有助于区分故障所在的环节，避免把所有问题都误判为 Wi-Fi 断开或服务器宕机。",
      "difficulty": "基础"
    },
    {
      "id": "networks-20",
      "category": "networks",
      "type": "boolean",
      "prompt": "每次打开网页都必定经历全新的 DNS 查询、全新的连接，并下载全部资源，任何步骤都不受缓存影响。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": 1,
      "explanation": "DNS 缓存、资源缓存、连接复用及其他浏览器机制都可能改变实际流程，不能把典型步骤当成每次必然重做的清单。",
      "difficulty": "进阶"
    }
  ];
})(typeof window === "undefined" ? globalThis : window);
