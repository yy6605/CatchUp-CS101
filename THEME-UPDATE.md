# 白底浅蓝主题更新说明

## 基线与更新范围

本包基于公开仓库 `yy6605/CatchUp-CS101` 的 main 提交：

`6cb9b965474656fe3dc338b9e84c4974b9e7b9fa`

基线链接：<https://github.com/yy6605/CatchUp-CS101/commit/6cb9b965474656fe3dc338b9e84c4974b9e7b9fa>

不是早期 V1 或原始 V2 的重新打包。保留该提交中的指南、练习、互动实验室、学习画像及它们的入口。不新增论坛、登录、后端或第三方运行依赖。

## 已应用的设计

- 页面大底：纯白 `#FFFFFF`。
- 指南卡片及功能面板：浅蓝 `#E6F2FB`。
- 左侧目录栏：更淡的蓝 `#EDF6FC`。
- 主色：深蓝 `#0D00B2`。
- 重点按钮与标题强调：亮黄 `#FFF204`。
- 紫色、橙色仅作分类或少量装饰；答对、答错保留绿色/红色语义。
- 指南正文保持白色阅读区，例子/要点/目录采用浅蓝色系。
- 首页、练习、互动实验室、学习画像都加载同一个 [theme.css](./theme.css)。

## 重要：这次怎样上传

Pages 已配置完成，网址仍是：

<https://yy6605.github.io/CatchUp-CS101/>

**不需要重新建仓库、重新配置 Pages、安装依赖或运行构建。**

1. 解压本包，确认本层就有 [index.html](./index.html)、[theme.css](./theme.css)。
2. 打开原仓库 main 分支的根目录，点击 **Add file → Upload files**。
3. 如果仓库从上述基线后没有新的修改，可上传包内全部内容：同名文件更新，新文件新增。
4. 更保守的上传方式是只上传以下页面和新增主题文件：
   - [index.html](./index.html)
   - [app.js](./app.js)
   - [practice.html](./practice.html)
   - [interact.html](./interact.html)
   - [dashboard.html](./dashboard.html)
   - [theme.css](./theme.css)
   文档和 tools 测试脚本可选上传，不影响网站运行。
5. 提交说明示例：`Apply white-blue theme and preserve enhanced modules`。
6. 在 Actions 等待 Pages 部署完成，然后用 `Ctrl+F5` 或无痕窗口查看。手机可关闭旧标签后重新打开。

不要上传 ZIP 本身，也不要在仓库根目录里再嵌套一层本包文件夹。**新增主题文件不能漏传**，否则页面只会显示原配色。

如果下载本包之后组员又改了上述同名文件，请先比较差异或合并，避免覆盖新内容。本次未把修改推送到 GitHub；需要你完成上传提交后线上才会更新。

## 哪些内容保持不变

- [guides.js](./guides.js)：与仓库基线逐字节相同，保留现有 8 篇示例指南。
- [practice-data.js](./practice-data.js)：逐字节相同，保留现有 100 道示例题。
- [practice.js](./practice.js)：逐字节相同，保留判题、题序、选项映射、错题与本机记录逻辑。
- [styles.css](./styles.css)、[practice.css](./practice.css)：保留基线原样，用独立主题层覆盖配色，便于今后调整。
- 原有 localStorage key 仍为 `catchup-practice-v2`，不清除、不迁移、不上传作答记录。

## 顺手修正的少量既有问题

核对新模块时发现并做了局部修正，未删除任何模块：

1. 学习画像原雷达底图百分比被重复除以 100，四个网格圈几乎挤在中心；现按 25/50/75/100 正确绘制。
2. 学习画像等待题库和指南数据加载完成后再统计。读取有效题目和原选项索引重算正确性，不直接相信存储的 correct 标记；不会改写已保存记录。
3. 学习画像路径地图、总题数及全科徽章跟随当前数据，避免之后内容组更新题库或指南时仍固定为 8 篇、100 题。仍保留未作答时的明确演示模式，演示记录只在内存，不写入浏览器存储。
4. 网络实验的第一次“下一步”从 DNS 开始；重置会停止自动播放，连续点击播放不会叠加定时器。
5. 网络实验读取输入的主机名并按纯文本显示，仍只是模拟，不发真实请求。
6. CPU 内存中的 HALT 显示不再带 `undefined`；流水线滑块在手机上独占一行。

雷达与推荐只是练习辅助，不能当作正式能力测评。未作答主题不等同于能力不足；当前指南、题库与模型仍是需要人工核验的示例。

## 自检与维护

在网站根目录，安装 Node.js 22+ 且本机有 Edge/Chrome 后可运行（不需要 npm install）：

```sh
node tools/practice-test.mjs
node tools/browser-check.mjs
node tools/enhanced-check.mjs
```

可选截图：

```sh
node tools/enhanced-check.mjs --shots artifacts --live
```

`--live` 仅额外检查已部署 Pages 网址，用于改版前后对照；不写入远程站点。其他测试默认使用临时本机服务模拟 `/CatchUp-CS101/` 仓库子路径，也检查本地直接打开。

主题测试覆盖四个页面、四种互动模型、画像演示/真实记录、雷达图、导航与多种屏幕宽度。测试不能代替课程知识审核或所有手机真机验证。

今后若只想调颜色，优先编辑 [theme.css](./theme.css) 顶部变量。页面自身仍有原结构样式，切勿直接将本次“仅预览”的旧设计稿上传替换正式页面。
