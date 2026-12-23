# Year in Git

一个本地运行的 GitHub 年度总结小工具。

输入 GitHub 用户名和年份，读取公开的 GitHub 用户信息、仓库和年度活动，生成一份类似年度音乐回顾的报告。

## 当前功能

- 用户资料、头像和简介
- Commit 统计
- Pull Request / 合并 Pull Request 统计
- Issue 统计
- Release 统计
- 目标年份创建的仓库
- 月度活动分布
- 常见活动时间
- 最长连续活动天数
- 代表性项目
- 主要编程语言
- 当前 followers / following 状态
- Markdown 报告下载
- 可复制、可修改的生图提示词

> followers / following 目前是生成报告时的当前状态，不代表过去一年的新增数量。GitHub 没有直接提供完整的历史关注快照。

## 本地启动

需要 Node.js 18 或更高版本。

```bash
git clone <repository-url>
cd github-wrapped
npm install
npm run dev
```

然后打开终端中显示的本地地址。

## 构建检查

```bash
npm run build
```

## GitHub Token（可选）

默认使用公开 GitHub API，不需要登录。如果请求较多，可以在页面中填写自己的 GitHub Token，以提高 API 限额。

Token 只在当前页面请求 GitHub 时使用，不会上传到项目作者的服务器。不要将 Token 写入代码、提交到 Git 仓库或发送给他人。

## 数据说明

- 报告只统计 GitHub API 能够获取到的公开活动。
- 私有仓库和未推送到 GitHub 的本地活动无法统计。
- Commit、代码行数和活动数量不代表真实工作量或个人能力。
- 未认证 API 可能受到 GitHub 速率限制。
- 部分搜索接口可能受到 GitHub API 返回范围的影响，报告会尽量展示警告。

## 项目状态

这是一个本地优先的个人开源项目，当前重点是验证“GitHub 年度活动报告”是否有趣、可信、值得分享。

后续可能增加：

- 本地 followers / following 快照；
- 多年份对比；
- 仓库级年度总结；
- 更多报告主题；
- 用户自定义 Prompt；
- 可选的图片或视频导出。
