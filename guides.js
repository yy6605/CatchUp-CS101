// 通用 CS101 概念演示，不是教师讲义整理、正式课程安排或真实学习反馈。
// week 是建议阅读顺序，不代表课程日期；minutes 是阅读时间估计，不承诺学习成效。
// 所有内容均为纯文本。展示这些字段时请使用 textContent，不要拼接为 HTML。
window.GUIDES = [
  {
    id: "web-request-journey",
    title: "打开一个网页，背后发生了什么？",
    category: "networks",
    week: 1,
    minutes: 8,
    level: "入门",
    description: "沿着一次网页访问，认识 URL、DNS、HTTPS 与浏览器渲染。这里讲的是典型流程，不是每次访问都完全相同的固定步骤。",
    tags: ["互联网", "DNS", "HTTP", "浏览器"],
    sections: [
      {
        title: "先找到地址，再建立连接",
        paragraphs: ["URL 描述要访问的资源，例如协议、主机名和路径。浏览器通常需要通过 DNS 查询把主机名解析为 IP 地址；浏览器、操作系统或网络中的缓存可能让它不必重新查询。", "访问 HTTPS 网站时，客户端与服务端需要建立安全连接，TLS 用于保护传输并验证对方身份。具体连接方式取决于 HTTP 版本：HTTP/1.1 和 HTTP/2 通常基于 TCP，HTTP/3 基于 QUIC。"],
        example: "把网址想成目的地名称：DNS 像查地址，网络连接像建立通道。但 IP 地址不是某一网页的完整地址，同一主机还可能提供许多不同路径的资源。"
      },
      {
        title: "请求、响应与页面出现",
        paragraphs: ["浏览器发送 HTTP 请求，服务器返回状态码、响应头和响应内容。HTML 还可能引用 CSS、JavaScript 与图片，这些资源可能继续触发请求。", "浏览器解析文档、计算样式、安排布局并绘制页面。脚本和资源加载可能交错进行；缓存、重定向及 Service Worker 也可能改变实际流程。"],
        bullets: ["常见误区：网页不是一张从服务器传来的完整截图，而是浏览器根据资源生成的界面。", "常见误区：HTTPS 保护传输，并不保证页面内容一定真实、安全或值得信任。", "可以在浏览器开发者工具的 Network 面板观察请求，但不要分享含账号、令牌或个人信息的记录。"]
      }
    ],
    takeaways: ["区分主机名、IP 地址与 URL 中的资源路径。", "HTTP 负责请求与响应；浏览器还需要解析和渲染资源。", "典型访问流程会受到缓存和协议版本影响。"],
    sources: [
      { label: "MDN：How the web works", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works" },
      { label: "MDN：Overview of HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview" }
    ]
  },
  {
    id: "binary-and-representation",
    title: "二进制：同一串位，为什么能表示不同东西？",
    category: "foundations",
    week: 2,
    minutes: 7,
    level: "入门",
    description: "从 0 和 1 的位权出发，理解数字、文字与图像都需要约定好的编码规则。",
    tags: ["二进制", "编码", "位与字节"],
    sections: [
      {
        title: "二进制是另一种记数方法",
        paragraphs: ["十进制各位的权重是 1、10、100；二进制各位的权重是 1、2、4、8。每一位只能是 0 或 1。通常 8 个位组成 1 个字节。", "固定使用 8 位表示无符号整数时，可以表示 0 到 255。负数和小数需要另外约定表示规则，不能只看位串就认定它是什么数。"],
        example: "二进制 1011 = 1×8 + 0×4 + 1×2 + 1×1 = 十进制 11。8 位无符号数 11111111 则是 255。"
      },
      {
        title: "数据的意义来自编码约定",
        paragraphs: ["同一字节 01000001 按无符号整数解释是 65，按 ASCII 字符编码解释是字母 A。文件格式与程序共同决定怎样解释这些位。", "Unicode 给字符分配码点，UTF-8 则是一种把码点编码为字节的方式。不能笼统地说一个中文字符永远占两个字节，也不能把所有可见字符都等同于一个码点。"],
        bullets: ["常见误区：二进制不是加密；知道编码规则就可以解读它。", "常见误区：文件扩展名只是命名线索，重命名不会自动转换内部编码。", "小练习：用 8、4、2、1 的位权，把十进制 13 写成四位二进制。答案是 1101。"]
      }
    ],
    takeaways: ["位串需要结合编码规则才能获得意义。", "位数有限会限制可表示的数值范围。", "区分字符、码点和编码后的字节。"],
    sources: [
      { label: "MDN：Binary data", url: "https://developer.mozilla.org/en-US/docs/Glossary/Binary_data" },
      { label: "Unicode 官方：UTF-8 FAQ", url: "https://www.unicode.org/faq/utf_bom.html" }
    ]
  },
  {
    id: "paper-cpu-simulation",
    title: "纸上模拟硬件：让一台小 CPU 跑起来",
    category: "foundations",
    week: 3,
    minutes: 10,
    level: "入门",
    description: "用寄存器、内存格和几条虚构指令，手动模拟取指、译码与执行，理解硬件如何按规则改变状态。",
    tags: ["硬件模拟", "CPU", "内存", "指令"],
    sections: [
      {
        title: "搭一台极简模型机",
        paragraphs: ["准备一个保存当前数值的寄存器 A、一列保存指令和数据的内存格，以及指向下一条指令的程序计数器 PC。寄存器是处理器内部的小容量存储，内存则保存运行所需的指令和数据。", "本例自定义 LOAD、ADD、STORE、HALT 四种指令；它们只是教学约定，不是某个真实处理器的完整指令集。真实计算机通常还涉及多级缓存、流水线等机制。"],
        example: "约定 LOAD 7 表示把数值 7 放入 A；ADD 5 表示 A 加 5；STORE 20 表示把 A 写到内存地址 20；HALT 表示停止。按顺序执行后，地址 20 保存 12。"
      },
      {
        title: "每一步都记录状态",
        paragraphs: ["从 PC=0 开始：取出对应指令，理解指令含义，再更新 A、内存和 PC。这里没有跳转指令，所以每执行一条普通指令，PC 就移到下一格。", "这种纸上模拟帮助分清程序和执行过程：程序是一组规则，运行时状态则是执行到某一步时各个存储位置的内容。"],
        bullets: ["常见误区：CPU 不会猜测你的意图；指令或地址写错，结果也会随之改变。", "常见误区：内存和长期存储不是一回事。常见工作内存断电后通常不保留内容，磁盘或闪存用于持久保存。", "小练习：把 ADD 5 改成 ADD 0，逐步记录 PC 和 A，检查地址 20 最后为何变成 7。"]
      }
    ],
    takeaways: ["用状态变化理解取指、译码与执行。", "区分寄存器、内存和长期存储的作用。", "教学模型刻意省略真实硬件细节，不能直接当作真实机器规范。"],
    sources: [
      { label: "Raspberry Pi Foundation：计算机体系结构学习资源", url: "https://www.raspberrypi.org/curriculum/key-stage-3/computer-systems/" }
    ]
  },
  {
    id: "logic-and-conditions",
    title: "逻辑条件：把“并且”和“或者”说清楚",
    category: "logic",
    week: 4,
    minutes: 7,
    level: "入门",
    description: "用布尔值和真值表表达规则，检查条件组合，并识别日常语言里的歧义。",
    tags: ["布尔逻辑", "条件", "真值表"],
    sections: [
      {
        title: "先把条件拆成命题",
        paragraphs: ["命题是在指定情境下可以判断为真或假的陈述。设 A 表示“已完成练习”，B 表示“已阅读说明”，A AND B 只有在两个条件都为真时才为真。", "逻辑 OR 通常是包含式的“或者”：至少一个条件为真即可，两个都真也成立。如果规则要求恰好一个成立，就需要明确使用异或含义。"],
        example: "A、B 分别取 真/真、真/假、假/真、假/假 时，A AND B 的结果依次为 真、假、假、假；A OR B 的结果依次为 真、真、真、假。"
      },
      {
        title: "否定整个条件，不只是改一个词",
        paragraphs: ["“不是 A 并且 B 都成立”等价于“非 A 或非 B”；“不是 A 或 B 至少一个成立”等价于“非 A 且非 B”。这两条关系称为德摩根律。", "把复杂条件写成带括号的表达式，再列出关键情况，往往比直接凭直觉判断更可靠。"],
        bullets: ["常见误区：自然语言里的“或”可能有不同含义，需求中要明确是否允许同时成立。", "常见误区：某次观察到 A 和 B 同时发生，不等于 A 一定导致 B。", "小练习：某提示仅在“未读说明且未完成练习”时出现。它不是“只要有一项未完成就出现”。"]
      }
    ],
    takeaways: ["把模糊规则拆成可判断真假的条件。", "用真值表核对 AND、OR、NOT 的组合。", "区分逻辑关系、事实观察与因果解释。"],
    sources: [
      { label: "MDN：Logical AND", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND" },
      { label: "MDN：Logical OR", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_OR" }
    ]
  },
  {
    id: "search-and-algorithms",
    title: "找一本书：从顺序查找到二分查找",
    category: "algorithms",
    week: 5,
    minutes: 9,
    level: "入门",
    description: "比较两种查找策略，理解算法必须有适用前提，效率也要结合输入规模讨论。",
    tags: ["查找", "算法复杂度", "二分查找"],
    sections: [
      {
        title: "一步步找，也是一种算法",
        paragraphs: ["算法是为解决问题而制定的明确步骤。顺序查找从第一项开始检查，直到找到目标或检查完所有项；它不要求数据事先有序。", "若有 n 个项目，最坏情况下需要检查 n 项，通常记作 O(n)。大 O 描述增长趋势，不是精确秒数，也不能脱离输入和执行环境比较全部实际耗时。"],
        example: "从 16 本没有排序的书中寻找指定编号，最坏需要逐本检查 16 次。提前看到目标就可以停止。"
      },
      {
        title: "有序数据可以排除一半",
        paragraphs: ["二分查找先看中间项。如果目标更小，就只保留左侧候选范围；如果更大，就只保留右侧。每次都排除约一半范围，最坏比较次数按对数增长，记作 O(log n)。", "这里假设数据已按相同规则排序，并且可以高效访问中间项。若数据尚未排序，排序本身也有成本；只查一次时不一定值得先排序。"],
        bullets: ["常见误区：对未排序列表直接二分，可能错误地排除包含答案的区域。", "常见误区：复杂度较低不代表任意小输入上都更快，常数成本也会影响实际表现。", "小练习：对 1 到 16 的有序编号查找 13，使用向下取整的中点，可依次比较 8、12、14、13。"]
      }
    ],
    takeaways: ["算法步骤必须明确，且需要说明输入前提。", "顺序查找适用范围广；二分查找依赖有序性。", "区分增长趋势、预处理成本和实际运行时间。"],
    sources: [
      { label: "NIST：Binary search", url: "https://xlinux.nist.gov/dads/HTML/binarySearch.html" },
      { label: "NIST：Linear search", url: "https://xlinux.nist.gov/dads/HTML/linearSearch.html" }
    ]
  },
  {
    id: "decompose-and-test",
    title: "把大问题拆小：算法也需要检查边界",
    category: "algorithms",
    week: 6,
    minutes: 8,
    level: "入门",
    description: "用计算平均数的例子练习输入、处理、输出与测试，避免只验证一个顺利通过的样例。",
    tags: ["问题分解", "测试", "边界条件"],
    sections: [
      {
        title: "明确问题，再安排步骤",
        paragraphs: ["先说明输入是什么、输出是什么，以及特殊情况如何处理。把“计算一组数的平均值”拆成校验输入、累加、计数、相除与展示，便于逐个理解和检查。", "本例只接受由有限数字组成的非空列表；空列表返回“没有可计算的数据”，而不是把总和 0 除以数量 0。无效输入要明确拒绝，不能悄悄当作 0。"],
        example: "输入 [2, 4, 6]：总和 12，数量 3，平均值 4。输入 [5]：结果是 5。输入空列表：返回约定的提示，不执行除法。"
      },
      {
        title: "测试不仅检查正常路径",
        paragraphs: ["至少考虑正常输入、最小规模、负数、重复值、无效值和较大数值。手工推导预期结果，再与程序结果比较，可以避免用同一段错误逻辑给自己出答案。", "计算机中的常见浮点数表示不能精确表示所有十进制小数。比如 JavaScript 中 0.1 + 0.2 不会严格等于 0.3。显示时的四舍五入与内部计算精度是不同问题。"],
        bullets: ["常见误区：一个示例通过，不等于程序对所有输入正确。", "常见误区：把所有错误都隐藏起来会让问题难以定位；应给出清晰但不泄露敏感信息的提示。", "小练习：为 [-2, 2]、[0, 0] 和含非数字的输入分别写出预期结果与处理规则。"]
      }
    ],
    takeaways: ["分解问题时要保留清晰的输入输出约定。", "空输入和无效输入也是设计的一部分。", "测试能发现错误，但有限测试不等于普遍正确性的证明。"],
    sources: [
      { label: "MDN：Number", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number" },
      { label: "MDN：NaN", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN" }
    ]
  },
  {
    id: "systems-and-bottlenecks",
    title: "系统思维：为什么加快一个环节还不够？",
    category: "systems",
    week: 7,
    minutes: 8,
    level: "进阶",
    description: "从排队和瓶颈理解系统，区分延迟与吞吐量，并思考优化可能带来的连锁影响。",
    tags: ["系统", "瓶颈", "延迟", "吞吐量"],
    sections: [
      {
        title: "先画出边界与依赖",
        paragraphs: ["系统是一组相互作用的组成部分。分析网站响应时，可以先画出浏览器、网络、服务器和存储，再说明当前关注的范围；范围之外的因素仍可能影响结果。", "延迟是一次任务从开始到结束需要的时间，吞吐量是单位时间完成的任务数量。提升其中一项，不一定按相同比例改善另一项。"],
        example: "食堂有点餐和出餐两步：点餐每分钟可处理 10 人，出餐每分钟只能处理 4 人。在持续有足够需求、其他条件不变时，只把点餐加快到每分钟 20 人，仍无法让整个流程稳定每分钟出餐 20 份。"
      },
      {
        title: "瓶颈、队列与取舍",
        paragraphs: ["当进入某环节的工作长期多于它能处理的数量，等待队列就会积累。优化前先测量各环节耗时和负载；当前瓶颈被改善后，瓶颈还可能转移。", "缓存可以减少重复工作，却引入过期数据与失效策略问题；增加并行处理也可能遇到共享资源争用。系统优化不是只盯住一个指标。"],
        bullets: ["常见误区：CPU 使用率高不必然就是唯一瓶颈；网络、存储和锁等待都需要证据判断。", "常见误区：平均响应快不代表每个用户都快，还应关注较慢请求的分布。", "小练习：在食堂例子里先改善出餐，再判断点餐是否会成为新的限制。"]
      }
    ],
    takeaways: ["用边界、组成部分和依赖关系描述系统。", "区分单次任务延迟与整体吞吐量。", "用测量定位瓶颈，并说明优化的代价。"],
    sources: [
      { label: "Google SRE：Monitoring Distributed Systems", url: "https://sre.google/sre-book/monitoring-distributed-systems/" },
      { label: "MDN：HTTP caching", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching" }
    ]
  },
  {
    id: "network-layers-and-failures",
    title: "网络排错：能连上 Wi-Fi，为什么还打不开网页？",
    category: "networks",
    week: 8,
    minutes: 8,
    level: "入门",
    description: "把网络故障按层次拆开，区分本地连接、地址解析、传输与应用响应，不凭一条错误提示下结论。",
    tags: ["网络排错", "分层", "DNS", "HTTP状态码"],
    sections: [
      {
        title: "连接不是一个开关",
        paragraphs: ["连接到 Wi-Fi 通常只说明设备与无线接入点建立了本地连接，不保证已经获得可用的互联网路径，也不保证 DNS、目标服务器和应用都正常。", "可以逐步检查：是否只有一个网站失败，其他设备是否也失败，是否需要完成公共网络的认证页面，浏览器报错指向名称解析、证书还是应用响应。不同证据对应不同排查方向。"],
        example: "若多个网站能打开，只有一个站点返回 HTTP 404，说明至少这次请求已经得到 HTTP 响应；更可能需要检查该资源路径，而不是直接断定 Wi-Fi 已断开。"
      },
      {
        title: "状态码是线索，不是全部答案",
        paragraphs: ["HTTP 404 表示未找到所请求的资源；403 表示服务器理解请求但拒绝处理；5xx 表示服务器端错误类别。状态码帮助定位问题，但不总能揭示根本原因。", "排错时每次只改变一个条件，并记录观察。不要为了“试试”就关闭安全防护或忽略证书警告，也不要把密码、完整请求头或带令牌的 URL 发到公开讨论区。"],
        bullets: ["常见误区：ping 失败不等于网站一定不可用，有些网络或主机会限制相关探测。", "常见误区：DNS 查询成功只说明名称解析得到结果，不保证后续连接和页面业务正常。", "小练习：把“所有网站失败”和“单个页面返回 404”分别列成观察事实，再写出下一项最小检查。"]
      }
    ],
    takeaways: ["本地连接成功不代表整个访问链路成功。", "按层次收集证据，避免盲目同时修改多个设置。", "排错记录也需要保护隐私与访问凭据。"],
    sources: [
      { label: "MDN：HTTP response status codes", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" },
      { label: "MDN：What is a domain name?", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name" }
    ]
  }
];
