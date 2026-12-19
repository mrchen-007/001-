# Kimi_Agent 施工管理展示网站

工程造价与施工管理相关的展示项目。仓库包含 React/webpack 工程，以及成本计算和 SaaS 系统相关目录。

## 主要目录与文件

- `src/`、`app/`：项目应用相关源码。
- `cost-calculator/`：成本计算相关内容。
- `saas-system/`：SaaS 系统相关内容。
- `package.json`：根目录依赖及脚本定义。

## 开发脚本

根目录 `package.json` 定义了 `npm start`（webpack 开发服务器）和 `npm run build`（生产构建）。使用前请先安装依赖并检查 webpack 配置；这些命令尚未在本次整理中运行验证。`npm test` 当前是占位脚本，不能作为有效测试。

## 本地配置

环境文件可能包含敏感信息，请勿提交真实凭据。`.gitignore` 仅影响尚未被跟踪的文件，不会自动移除已纳入版本管理的环境文件。
