# codex-skin

一个很小的 Codex「换肤」工具：给 `~/.codex/AGENTS.md` 切换不同工作风格。

它不改 Codex App 的界面颜色，而是通过 Codex 会读取的 `AGENTS.md` 指令，让 Codex 的回答方式更像不同皮肤：专注、温和、评审。

官方说明：

- [Codex customization overview](https://developers.openai.com/codex/customization/overview)
- [Custom instructions with AGENTS.md](https://developers.openai.com/codex/agent-configuration/agents-md)

## 使用

```bash
git clone https://github.com/YOUR_NAME/codex-skin.git
cd codex-skin
node ./bin/codex-skin.mjs list
node ./bin/codex-skin.mjs apply focus
```

查看某个皮肤：

```bash
node ./bin/codex-skin.mjs show warm
```

移除皮肤：

```bash
node ./bin/codex-skin.mjs remove
```

每次修改已有 `AGENTS.md` 前，工具会在 `~/.codex/.codex-skin-backups/` 里保存备份。

## 内置皮肤

- `focus`：更短、更直接。
- `warm`：更友好、更适合日常协作。
- `reviewer`：更像代码评审。

## 自定义皮肤

在 `themes/` 里新增一个 Markdown 文件即可，例如：

```text
themes/my-style.md
```

然后运行：

```bash
node ./bin/codex-skin.mjs apply my-style
```

## 测试

```bash
node --test
```

## 上传到 GitHub

```bash
git init
git add .
git commit -m "Initial codex-skin release"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/codex-skin.git
git push -u origin main
```

## License

MIT
