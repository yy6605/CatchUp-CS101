# CatchUp CS101 · V2 整合版（无论坛）

静态学习指南 + 课程概念练习。基于组内修复版网站与独立练习模块整合；不需要后端、数据库、登录、Node 构建或 AI API。本站目前是**示例内容试运行版**，不是教师审核教材或正式考试平台。

## 一、如何打开

解压后双击 [index.html](./index.html)，即可阅读指南并进入练习。全部站内路径为相对路径，也可发布到 GitHub Pages 的仓库子路径。

如已安装 Python，可在本目录执行：

```sh
python -m http.server 8000 --bind 127.0.0.1
```

再用浏览器打开 `http://127.0.0.1:8000/`。这只是本地预览，不是后端或互联网发布。按 Ctrl+C 停止。

## 二、V1 怎么更新到 GitHub

**不必先删除旧文件，不必重建仓库。相同路径和文件名上传后会更新文件，新文件会新增，历史提交仍然保留。** 上传不会自动删除包内不再包含的旧文件。

1. 解压本发布包，进入能直接看到 [index.html](./index.html) 的目录。
2. 打开现有 GitHub 仓库，确认当前是 `main` 分支，位于仓库根目录。
3. 选择 **Add file → Upload files**（部分界面在文件列表旁的「＋」菜单）。
4. 上传下列全部文件及可选 `tools` 文件夹的内容。不要直接上传 ZIP，也不要套一层 `CatchUp-CS101-v2` 文件夹。
5. 提交说明填写 `Upgrade to V2: guides and practice, no forum`，点击 **Commit changes**。有权限直接更新 main 时可提交到 main；如学校要求审核则走 Pull Request 合并。
6. 回到 Code 文件列表，确认根目录直接有 [index.html](./index.html) 和 [practice.html](./practice.html)。

### 文件清单

```text
index.html             学习指南入口（覆盖旧版）
styles.css             指南样式（覆盖旧版）
app.js                 指南交互与历史状态（覆盖旧版）
guides.js              8 篇现有示例指南（本次保留内容）
practice.html          练习入口（新增）
practice.css           练习样式（新增）
practice.js            判题、错题与本机记录（新增）
practice-data.js       100 道示例题数据（新增）
README.md              本说明（覆盖旧版）
.nojekyll              跳过 Jekyll（可为空文件）
.gitignore             防止提交本地测试依赖和截图
 tools/                可选开发自检，不参与网页运行
  practice-test.mjs
  browser-check.mjs
```

`.nojekyll`、`.gitignore` 在 Windows 资源管理器中可能不容易看到。找不到时可在 GitHub **Create new file** 中分别创建：`.nojekyll` 可留空或填一行说明；`.gitignore` 填写：

```gitignore
.test-tools/
__pycache__/
artifacts/
artifacts-v2/
```

本次没有论坛页面、iframe 或论坛脚本。第一版仓库若只有四个运行文件和说明文档，不需要额外删除。仓库若有自己上传过的压缩包、测试截图或论坛原型，它们不会因本次上传自动消失；可在确认无用后单独删除。旧 `test_site.py` 不是本 V2 的验收依据，可删除或移出发布目录。

## 三、开启 GitHub Pages

上传代码后，进入仓库：

**Settings → Pages → Build and deployment**

- Source：**Deploy from a branch**
- Branch：**main**
- Folder：**/(root)**
- 点击 **Save**

等待部署结束，在该页面查看正式地址。可到 **Actions** 查看 `pages build and deployment` 是否成功。

如果账号是 `yy6605` 且仓库名是 `CatchUp-CS101`，预计地址为：

`https://yy6605.github.io/CatchUp-CS101/`

以 Pages 页面显示的地址为准，仓库页 `github.com/...` 不是网站页。出现 404 时核对分支、根目录是否有入口文件及 Actions 部署结果，不要为了 404 先删仓库。更新后若仍显示旧界面，先 Ctrl+F5，或用无痕窗口打开。

GitHub 网页上传遇到“同名文件”时，是正常的更新行为；但仍应核对路径、差异和提交结果。不要上传到与旧文件平行的另一个子文件夹。

## 四、本次整合做了什么

- 保留修复版的手机单列、侧栏滚动、搜索、键盘操作、指南目录与复制链接。
- 首页和侧栏增加课程练习入口，文章底部可直接练对应主题；练习可返回原指南。
- 用独立练习页面替代 iframe 拼接，不包含本地论坛或多人讨论承诺。
- 保存列表的分类、搜索、卡片/列表视图与滚动位置；站内返回、浏览器后退及重新打开页面尽力恢复。会话存储受限时仍可阅读，但跨页面恢复可能失效。
- 正文改为 1rem（默认 16px），桌面正文列最大约 680px；改善手机顶栏布局和打印样式。
- 修复手机菜单跨宽度断点后残留滚动锁定；调整目录高亮。
- 单选题按轮随机排列选项，判题和持久化始终使用原选项索引；判断题保持「正确 / 错误」顺序，避免答案位置机械重复。
- 练习设置变更会提示「待开始」，不偷偷切换当前轮；总结和错题重做依据当前轮主题。

## 五、内容维护

### 指南

编辑 [guides.js](./guides.js) 的 `window.GUIDES`。保留字段结构：

```js
{
  id: "stable-english-slug",
  title: "标题",
  category: "networks",
  week: 1,
  minutes: 8,
  level: "入门",
  description: "简介",
  tags: ["关键词"],
  sections: [{ title: "小节", paragraphs: ["正文"], example: "可选例子", bullets: ["可选要点"] }],
  takeaways: ["核心结论"],
  sources: [{ label: "资料名称", url: "https://example.org/" }]
}
```

`id` 唯一且尽量稳定，建议仅用英文字母、数字和连字符，避免原分享链接失效。`week` 为示例阅读顺序，不是核实过的课程周次。可选字段 `updatedAt` 只有填入真实日期后才会显示，不自动编造更新日期。

分类使用 `foundations`、`logic`、`algorithms`、`systems`、`networks`。文字按纯文本显示；不支持把 HTML 直接写入内容。外链仅接收 HTTP/HTTPS，不要移除脚本中的转义和协议检查。

### 题库

编辑 [practice-data.js](./practice-data.js) 的 `window.PRACTICE_QUESTIONS`：

```js
{
  id: "stable-question-id",
  category: "networks",
  type: "single", // 或 "boolean"
  prompt: "题干",
  options: ["选项一", "选项二", "选项三", "选项四"],
  answer: 0, // options 的原始零基索引，不是页面显示的 A/B/C/D
  explanation: "解释与适用条件",
  difficulty: "基础"
}
```

判断题的 options 必须为 `["正确", "错误"]`。单选题会在每轮开始时打乱显示顺序，但答案和记录仍按原数据索引处理，返回上一题不会再次打乱本轮选项。

建议先发布经过人工审核的小批量内容，不以凑满 100 题作为目标。增加/删除题目后，测试会按实际数据检查，不要求永远 100 题。若改变题目含义或原选项顺序，请给该题一个新 id，避免旧作答记录被错误套用。

### 审核与演示标记

当前 8 篇指南和 100 道题仍是通用概念示例，没有因整合而自动获得课程授权或教师审核。不把结构校验/判题测试当作知识准确性审核。

发布正式稿前，请团队逐项确认课程适用范围、答案、解析、参考来源及复制权限；涉及把课件上传第三方 AI 时另确认处理权限。仅有链接不等于获得转载许可。

当前页面说明统一针对演示内容。将来换成真实审核稿后，应同时更新 [index.html](./index.html)、[app.js](./app.js)、[practice.html](./practice.html) 中的相关说明，让真实状态与文字一致；不要未经审核就删除提示或自称官方平台。

## 六、记录与隐私边界

- 本站无账号、数据库、成绩服务器、论坛、AI API 或统计上报 SDK。
- 练习记录仅在提交后尝试存入当前浏览器的 `catchup-practice-v2` localStorage，不跨设备同步，不发给团队。
- 未提交的本轮选项不会持久化；刷新会重新组题，但已提交的有效记录可继续用于错题/未作答筛选。
- 存储被禁用、满额或读写失败时明确提示临时模式，仍可练习；刷新后本次内存记录可能丢失。
- 清除浏览器数据、无痕窗口、换域名或从本地文件改成网站访问时，旧记录可能不存在。
- 页面是自测，不设置防作弊或考试安全；答案本来就随静态文件公开。
- 托管平台和外链网站可能记录常规请求日志，不要把个人信息、密码、令牌写进公开代码或网址。

## 七、开发自检（可选，不影响发布）

需要 Node.js 22+；浏览器检查还需本机 Edge 或 Chrome。不需要 npm install。

```sh
node tools/practice-test.mjs
node tools/browser-check.mjs
```

浏览器测试会临时启动仅本机可访问的服务，模拟 `/CatchUp-CS101/` 仓库子路径，覆盖指南、搜索、返回状态、练习判题与记录、手机布局、直接打开和存储失败降级。脚本退出后关闭临时服务，不会自动部署到 GitHub。

如需截图：

```sh
node tools/browser-check.mjs --shots artifacts
```

自动化检查不能替代老师/同学对内容、学习价值与真机体验的检查。建议上线后请组外同学用手机完成一遍「找指南 → 阅读 → 做题 → 看解析 → 返回指南」。
