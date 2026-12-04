---
sidebar: auto
---

# 部署

如果你想直接开始使用，可以试试 [Folo](https://folo.is/)，一个面向现代订阅工作流的 AI RSS 阅读器。项目同时在 [GitHub](https://github.com/RSSNext/Folo) 开源。

部署 RSSHub 需要基本的计算机编程常识，如果您在部署过程中遇到无法解决的问题请到 [issues](https://github.com/DIYgod/RSSHub/issues) 寻找类似的问题或 [向我们提问](https://github.com/DIYgod/RSSHub/issues/new/choose)，我们会尽快给您答复。

部署涉及到以下基本编程常识：

1.  命令行操作
2.  [Git](https://git-scm.com/)
3.  [Node.js](https://nodejs.org/)
4.  [npm](https://www.npmjs.com/get-npm) 或 [yarn](https://yarnpkg.com/zh-Hans/docs/install)

部署到可外网访问则可能涉及到：

1.  [Nginx](https://www.nginx.com/resources/wiki/start/topics/tutorials/install/)
2.  [Docker](https://www.docker.com/get-started) 或 [docker-compose](https://docs.docker.com/compose/install/)
3.  [Redis](https://redis.io/download)
4.  [Heroku](https://devcenter.heroku.com/articles/getting-started-with-nodejs)
5.  [Google App Engine](https://cloud.google.com/appengine/)
6.  [Fly.io](https://fly.io/)
7.  [Zeabur](https://zeabur.com)
8.  [Sealos](https://sealos.io)

## 部署到 Hostinger

在 Hostinger 上一键部署 RSSHub，已预配置，开箱即用。

[![Deploy on Hostinger](https://assets.hostinger.com/vps/deploy.svg)](https://www.hostg.xyz/aff_c?offer_id=48&aff_id=244128&url_id=6824)

## Docker 镜像

支持两种镜像仓库：

- Docker Hub: [`diygod/rsshub`](https://hub.docker.com/r/diygod/rsshub)
- GitHub: [`ghcr.io/diygod/rsshub`](https://github.com/DIYgod/RSSHub/pkgs/container/rsshub)

支持以下架构：

- `linux/amd64`

- `linux/arm64`

~~- `linux/arm/v7`~~ （自 `2025-04-22` 起不再支持）

有以下几种 tags：

| Tag | 描述 | 支持 puppeteer | 举例 |
| --- | --- | --- | --- |
| `latest` | 最新 | No | `latest` |
| `chromium-bundled` | 最新 | Yes | `chromium-bundled` |
| `{YYYY-MM-DD}` | 当日构建，同一天的后续构建可能更新此标签 | No | `2021-06-18` |
| `chromium-bundled-{YYYY-MM-DD}` | 包含 Chromium 的当日构建，同一天可能更新 | Yes | `chromium-bundled-2021-06-18` |
| `{commit hash}` | 特定提交  | No | `e7c233b1df982fae10684a11c9df57892e96940a` |
| `chromium-bundled-{commit hash}` | 包含 Chromium 的特定提交 | Yes | `chromium-bundled-e7c233b1df982fae10684a11c9df57892e96940a` |

两种多架构镜像发布成功后，发布工作流会创建标签为 `vYYYY.MM.DD-<7位SHA>` 的 [GitHub 源码 Release](https://github.com/DIYgod/RSSHub/releases)，日期采用 UTC。Release 说明中会列出完整源码提交和对应镜像标签。Docker 部署需要固定到该版本时，使用完整的 40 位提交 SHA，或 `chromium-bundled-<完整SHA>` 作为镜像标签，例如 `ghcr.io/diygod/rsshub:<完整SHA>`。日期标签可能被当天的后续构建更新。

支持 puppeteer 会占用更多资源，但支持更多路由

## Docker Compose 部署（推荐）

### 安装

下载 [docker-compose.yml](https://github.com/DIYgod/RSSHub/blob/master/docker-compose.yml)

```bash
$ wget https://raw.githubusercontent.com/DIYgod/RSSHub/master/docker-compose.yml
```

检查有无需要修改的配置

```bash
$ vi docker-compose.yml  # 也可以是你喜欢的编辑器
```

启动

```bash
$ docker-compose up -d
```

在浏览器中打开 `http://{Server IP}:1200`，enjoy it! ✅

### 更新

**自动更新**

使用 [watchtower](https://github.com/containrrr/watchtower)

**手动更新**

更新镜像

```bash
$ docker-compose pull
```

重启容器

```bash
$ docker-compose up -d
```

### 添加配置

修改 [docker-compose.yml](https://github.com/DIYgod/RSSHub/blob/master/docker-compose.yml) 中的 `environment` 进行配置

### Browserless V2 {#browserless-v2}

当前 Compose 文件使用 [Browserless V2](https://docs.browserless.io/enterprise/open-source) 的 `ghcr.io/browserless/chromium` 镜像。以下配置通过 CDP 连接 RSSHub 和浏览器服务：

```yaml
services:
    rsshub:
        environment:
            PLAYWRIGHT_CDP_ENDPOINT: 'ws://browserless:3000?token=${BROWSERLESS_TOKEN:-rsshub}'
    browserless:
        image: ghcr.io/browserless/chromium
        environment:
            TOKEN: '${BROWSERLESS_TOKEN:-rsshub}'
        healthcheck:
            test: ['CMD-SHELL', 'curl -f "http://localhost:3000/pressure?token=$$TOKEN"']
```

在 Compose 的 `.env` 文件中设置 `BROWSERLESS_TOKEN`，确保端点的 `token` 与 Browserless 的 `TOKEN` 一致。仓库中的文件在未设置该变量时使用 `rsshub`。合并这段配置时，保留已有的 Redis、端口、服务依赖以及 RSSHub 和 Redis 的健康检查；Browserless 的健康检查需要按上例添加 token。`$$TOKEN` 会将 `$TOKEN` 交给容器内的 shell 展开，而不是由宿主机上的 Compose 展开。

更新镜像不会替换已经下载的 Compose 文件。迁移已有部署时，需要手工更新 Browserless 镜像，将原来的 WebSocket 配置替换为 `PLAYWRIGHT_CDP_ENDPOINT`，添加一致的 `TOKEN`，并更新 Browserless 健康检查。随后执行 `docker-compose pull` 和 `docker-compose up -d` 拉取镜像并重新创建服务。

`PLAYWRIGHT_CDP_ENDPOINT` 使用 Chrome DevTools Protocol。`PLAYWRIGHT_WS_ENDPOINT` 用于[原生 Playwright 服务端点](https://playwright.dev/docs/api/class-browsertype#browser-type-connect)，协议不同，且服务端与客户端的 Playwright 版本需要匹配。上面的 Browserless 服务应使用 CDP 配置。

## Docker 部署

:::warning

该部署方式不包括 browserless 和 redis 依赖，如有需要请改用 Docker Compose 部署方式或自行部署外部依赖

:::

### 安装

无 puppeteer 依赖

```bash
$ docker run -d --name rsshub -p 1200:1200 diygod/rsshub
```

有 puppeteer 依赖

```bash
$ docker run -d --name rsshub -p 1200:1200 diygod/rsshub:chromium-bundled
```

在浏览器中打开 `http://{Server IP}:1200`，enjoy it! ✅

### 更新

**自动更新**

使用 [watchtower](https://github.com/containrrr/watchtower)

**手动更新**

删除旧容器

```bash
$ docker stop rsshub
$ docker rm rsshub
```

然后重复安装步骤

### 添加配置

配置运行在 docker 中的 RSSHub，最便利的方法是使用 docker 环境变量

以设置缓存时间为 1 小时举例，只需要在运行时增加参数：`-e CACHE_EXPIRE=3600`

```bash
$ docker run -d --name rsshub -p 1200:1200 -e CACHE_EXPIRE=3600 -e GITHUB_ACCESS_TOKEN=example diygod/rsshub
```

<span id="private-routes"></span>

### 私有路由 {#private-routes}

Node.js 和 Docker 部署可以从指定目录加载独立的 `.mjs` 私有路由模块，无需改动 RSSHub 内置路由。每个文件名定义一个命名空间；已有命名空间和保留的服务路径受到保护，不能被替换。

在 Compose 文件旁创建 `routes-user/personal.mjs`。模块导出 `namespace` 和 `routes` 数组，每个 handler 返回 RSSHub 的 `Data` 结构：

```js
export const namespace = { name: 'Personal', url: 'example.com' };

export const routes = [
    {
        path: '/news',
        name: 'News',
        maintainers: [],
        handler: async () => ({
            title: 'Personal news',
            link: 'https://example.com/',
            item: [
                {
                    title: 'Example item',
                    link: 'https://example.com/#item-1',
                    description: '<p>Replace this item with content from your own source.</p>',
                },
            ],
        }),
    },
];
```

该模块注册 `/personal/news`。将示例条目替换为源站文章，每条使用稳定且唯一的 `link`。源站提供发布时间时填写 `pubDate`，时间未知时省略。

将以下内容合并到已有 RSSHub 服务，以只读方式挂载模块，并将 `USER_ROUTES_PATH` 设置为容器内路径：

```yaml
services:
    rsshub:
        environment:
            USER_ROUTES_PATH: /app/routes-user
            ACCESS_KEY: '${ACCESS_KEY:?Set ACCESS_KEY in the Compose .env file}'
        volumes:
            - ./routes-user:/app/routes-user:ro
```

在 Compose 的 `.env` 文件中设置 `ACCESS_KEY`，订阅时使用文档中的 `key` 或 `code` 参数认证。按照[访问控制配置](/zh/deploy/config#pei-zhi-fang-wen-kong-zhi-pei-zhi)设置访问凭据和需要认证的健康检查。

手动部署 Node.js 时，将 `USER_ROUTES_PATH` 设置为宿主机上该目录的绝对路径。新增或修改模块后重启 RSSHub。独立模块使用 JavaScript，不支持 TypeScript 或 RSSHub 的 `@/` 导入别名。运行时目录加载适用于 Node.js 和 Docker；Workers 需要在构建时包含私有路由。

## 手动部署

部署 `RSSHub` 最直接的方式，您可以按照以下步骤将 `RSSHub` 部署在您的电脑、服务器或者其他任何地方

### 安装

首先是下载 `RSSHub` 的源码

```bash
$ git clone https://github.com/DIYgod/RSSHub.git
$ cd RSSHub
```

下载完成后，需要安装依赖

```bash
pnpm i
```

### 编译

```bash
pnpm build
```

### 启动

然后在 `RSSHub` 文件夹中运行下面的命令就可以启动

::: code-group

```bash [pnpm]
pnpm start
```

```bash [pm2]
pm2 start dist/index.mjs --name rsshub
```

:::

在浏览器中打开 `http://{Server IP}:1200`，enjoy it! ✅

### 添加配置

:::tip

在 arm/arm64 上，此部署方式不包含 puppeteer 依赖。要启用 puppeteer，你需要先从发行版安装 Chromium，然后设置 `CHROMIUM_EXECUTABLE_PATH` 为其可执行路径。

Debian:

```bash
$ apt install chromium
$ echo >> .env
$ echo 'CHROMIUM_EXECUTABLE_PATH=chromium' >> .env
```

Ubuntu/Raspbian:

```bash
$ apt install chromium-browser
$ echo >> .env
$ echo 'CHROMIUM_EXECUTABLE_PATH=chromium-browser' >> .env
```

:::

可以通过设置环境变量来配置 RSSHub

在项目根目录新建一个 `.env` 文件，每行以 `NAME=VALUE` 格式添加环境变量，例如

```shell
CACHE_TYPE=redis
CACHE_EXPIRE=600
```

注意它不会覆盖已有的环境变量，更多规则请参考 [dotenv](https://github.com/motdotla/dotenv)

该部署方式不包括 redis 依赖，如有需要请改用 Docker Compose 部署方式或自行部署外部依赖

### 更新

在 `RSSHub` 文件夹中运行下面的命令就从 github 仓库拉取最新版本

```bash
$ git pull
```

然后重复安装步骤。

### Nix 用户提示

通过 `nix-shell` 配置简化安装 nodejs, yarn 和 jieba：

```nix
let
    pkgs = import <nixpkgs> {};
    node = pkgs.nodejs-12_x;
in pkgs.stdenv.mkDerivation {
    name = "nodejs-yarn-jieba";
    buildInputs = [node pkgs.yarn pkgs.pythonPackages.jieba];
}
```

## Kubernetes(Helm) 部署

RSSHub 可以使用来自 [RSSHub Helm Chart](https://github.com/NaturalSelectionLabs/helm-charts/tree/main/charts/rsshub) 的 Helm Chart 在 Kubernetes 中安装

确保满足以下要求：

-   Kubernetes 1.16+
-   已经 [安装](https://helm.sh/docs/intro/install/) Helm 版本 3.9+

### 安装

将 NaturalSelection Labs Chart 仓库添加到 Helm：

```bash
helm repo add nsl https://naturalselectionlabs.github.io/helm-charts
```

你可以通过运行以下命令更新 Chart 仓库：

```bash
helm repo update
```

然后使用 `helm` 命令行安装：

```bash
helm install my-release nsl/rsshub
```

### 更新

要升级 my-release RSSHub 部署：

```bash
helm upgade my-release nsl/rsshub
```

### 移除

如要删除 my-release RSSHub 部署：

```bash
helm delete my-release
```

### 使用自定义配置安装

::: code-group

```bash [使用 Helm CLI]
helm install my-release nsl/rsshub \
  --set="image.tag=2023-12-04" \
  --set="replicaCount=2"
```

```yaml [使用自定义配置文件]
# custom-values.yml 文件
## 使用 "helm install my-release nsl/rsshub -f ./custom-values.yml" 安装
image:
  tag: "2023-12-04"
replicaCount: 2
```

:::

### 使用 HA 模式安装

::: code-group

```yaml [不使用自动扩缩的 HA 模式]
replicaCount: 3

puppeteer:
  replicaCount: 2
```

```yaml [使用自动扩缩的 HA 模式]
autoscaling:
  enabled: true
  minReplicas: 3

puppeteer:
  autoscaling:
    enabled: true
    minReplicas: 2
```

:::

### 使用外部 Redis 安装

```yaml
redis:
  # -- 禁用内部 redis
  enabled: false
env:
  # -- 其他环境变量 --
  REDIS_URL: redis://external-redis:6379/
```

要配置更多值，请参阅 [RSSHub Helm Chart](https://github.com/NaturalSelectionLabs/helm-charts/tree/main/charts/rsshub)。

## Ansible 部署

这个 Ansible playbook 包括了 RSSHub, Redis, browserless （依赖 Docker） 以及 Caddy 2

目前只支持 Ubuntu 20.04

需要 sudo 权限和虚拟化能力（Docker 将会被自动安装）

### 安装

```bash
sudo apt update
sudo apt install ansible
git clone https://github.com/DIYgod/RSSHub.git ~/RSSHub
cd ~/RSSHub/scripts/ansible
sudo ansible-playbook rsshub.yaml
# 当提示输入 domain name 的时候，输入该主机所使用的域名
# 举例：如果您的 RSSHub 用户使用 https://rsshub.example.com 访问您的 RSSHub 实例，输入 rsshub.example.com（去掉 https://）
```

### 更新

```bash
cd ~/RSSHub/scripts/ansible
sudo ansible-playbook rsshub.yaml
# 当提示输入 domain name 的时候，输入该主机所使用的域名
# 举例：如果您的 RSSHub 用户使用 https://rsshub.example.com 访问您的 RSSHub 实例，输入 rsshub.example.com（去掉 https://）
```

## 保持分叉更新

从分叉部署的方式（Vercel、Heroku、Fly.io 等）只有在分叉更新后才会用上 RSSHub 的新改动。

- 手动更新：在分叉的 GitHub 页面点击「Sync fork」，再点「Update branch」。
- 自动更新：RSSHub 自带一个「Sync fork」工作流，每天从 RSSHub 同步一次你的分叉。
    1.  打开分叉的 Actions 页面启用工作流，然后只保留「Sync fork」工作流，停用其他工作流。
    2.  创建一个带 `workflow` 权限的 [个人访问令牌](https://github.com/settings/tokens)，或者对分叉的 Contents 和 Workflows 有读写权限的细粒度令牌，保存为名为 `SYNC_TOKEN` 的仓库 secret。不配置的话，工作流会使用默认令牌，它无法更新 `.github/workflows/` 下的文件，RSSHub 改动工作流时同步就会失败。
    3.  想立即同步，可以在 Actions 页面手动运行「Sync fork」工作流。

::: danger
在分叉里启用工作流后，RSSHub 的其他工作流（例如每周的全量路由测试）也会一起启用，用不到的可以在 Actions 页面单独停用。
:::

如果你的分叉里有和 RSSHub 冲突的改动，同步会失败，需要你自己解决冲突。

## 部署到 Vercel

### 一键部署（无自动更新）

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/import/project?template=https://github.com/DIYgod/RSSHub)

### 自动更新部署

1.  将 RSSHub [分叉（fork）](https://github.com/DIYgod/RSSHub/fork) 到自己的账户下
2.  去 Vercel 部署一个新项目：使用 GitHub 账户登录 Vercel，进入 [项目创建页面](https://vercel.com/new/) 选择导入 RSSHub 仓库进行部署
3.  按 [保持分叉更新](#bu-shu-bao-chi-fen-cha-geng-xin) 设置自动同步，定期将 RSSHub 改动同步至你的仓库

::: tip
如果在部署过程中遇到 `ERR_REQUIRE_ESM` 错误，需要启用 Node.js 实验性的 require() ES Module 支持。在 Vercel 项目设置中添加环境变量 `NODE_OPTIONS=--experimental-require-module`。详见 [Vercel 文档](https://vercel.com/docs/functions/runtimes/node-js/advanced-node-configuration#experimental-node.js-require-of-es-module)。
:::

## 部署到 Cloudflare Workers

RSSHub 支持一键部署到 Cloudflare Workers。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/DIYgod/RSSHub)

通过 [Cloudflare Browser Run](https://developers.cloudflare.com/browser-run/playwright/) 支持 Playwright，通过 [Cloudflare Workers KV](https://developers.cloudflare.com/kv/) 支持缓存。

### 浏览器会话复用 {#browser-session-reuse}

未设置 `PLAYWRIGHT_WS_ENDPOINT` 时，RSSHub 使用 `BROWSER` 绑定处理浏览器请求。在这种情况下，仓库中的 `wrangler.toml` 通过 `BrowserSession` Durable Object，在不同请求和 Worker isolate 之间协调共享 Browser Run 会话。每个请求使用独立的浏览器上下文；清理时关闭该上下文并断开 Playwright 客户端连接，取得的会话继续保留供后续请求复用，空闲超时为 60 秒。后续请求重新连接时会替换已过期的会话。若配置了 `PLAYWRIGHT_WS_ENDPOINT`，则优先使用远程服务。协议行为可参考 Cloudflare 的 [Playwright 会话复用说明](https://developers.cloudflare.com/browser-run/playwright/#session-reuse)。

自行维护 Wrangler 配置时，同步保留以下配置：

```toml
compatibility_date = "2026-09-01"
compatibility_flags = ["global_fetch_strictly_public"]

[browser]
binding = "BROWSER"

[[durable_objects.bindings]]
name = "BROWSER_SESSIONS"
class_name = "BrowserSession"

[[migrations]]
tag = "browser-session-v1"
new_sqlite_classes = ["BrowserSession"]
```

Worker 入口还需要导出 `BrowserSession`；RSSHub 的 `lib/worker.ts` 已包含：

```ts
export { BrowserSession } from './utils/browser-session.worker';
```

已有 Worker 使用 migrations 时，应保留原有迁移记录；如果尚未创建 `BrowserSession`，再追加使用唯一 tag 的新类迁移。更新自定义配置时，同步保留 `BROWSER`、`BROWSER_SESSIONS`、类导出和迁移。示例沿用仓库的迁移格式；采用其他类生命周期配置的部署可参考 [Durable Object 类迁移文档](https://developers.cloudflare.com/durable-objects/reference/durable-object-class-migrations-legacy/)。

未配置 `BROWSER_SESSIONS` 时，每次使用 `BROWSER` 绑定的浏览器请求都会启动 Browser Run 会话。复用可以减少重复启动，费用变化需要在部署后核对账户用量与最新的 [Browser Run 计费规则](https://developers.cloudflare.com/browser-run/platform/pricing/)。

## 部署到 Zeabur

1.  前往 [Zeabur 完成注册](https://dash.zeabur.com)
2.  创建一个新项目
3.  在项目中选择创建新服务，选择从**服务市场**部署。
4.  添加域名，若使用自定义域名，可参见 [Zeabur 的域名绑定文档](https://docs.zeabur.com/zh-CN/deploy/domain-binding)。

[![Deploy on Zeabur](https://zeabur.com/button.svg)](https://zeabur.com/templates/X46PTP)

## 部署到 Heroku

### 一键部署（无自动更新）

[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy?template=https%3A%2F%2Fgithub.com%2FDIYgod%2FRSSHub)

### 自动更新部署

1.  将 RSSHub [分叉（fork）](https://github.com/DIYgod/RSSHub/fork) 到自己的账户下。
2.  把自己的分叉部署到 Heroku：`https://heroku.com/deploy?template=URL`，其中 `URL` 改为分叉地址 （例如 `https://github.com/USERNAME/RSSHub`）。
3.  检查 Heroku 设置，随代码库更新自动部署。
4.  按 [保持分叉更新](#bu-shu-bao-chi-fen-cha-geng-xin) 设置自动同步，定期将 RSSHub 改动同步至你的分叉。

## 部署到 Fly.io

### 方案一：Fork

1.  将 RSSHub [Fork](https://github.com/DIYgod/RSSHub/fork) 到自己的账户下；

2.  下载分叉的源码

    ```bash
    $ git clone https://github.com/<your username>/RSSHub.git
    $ cd RSSHub
    ```

3.  前往 [Fly.io 完成注册](https://fly.io/app/sign-up)，并安装 [flyctl CLI](https://fly.io/docs/hands-on/install-flyctl/)；

4.  运行 `fly launch`, 并选择一个唯一的名称和实例地区；

5.  使用 `fly secrets set KEY=VALUE` [对部分模块进行配置](config#pei-zhi-bu-fen-rss-mo-kuai-pei-zhi)；

6.  [配置通过 GitHub Actions 自动部署](https://fly.io/docs/app-guides/continuous-deployment-with-github-actions/)；

7.  （可选）利用 `fly certs add 你的域名` 来配置自定义域名，并根据指引在你的 DNS 服务商配置相关域名解析（你可在 Dashboard Certificate 页面查看域名的配置状态）。

更新：在你 Fork 出来的仓库首页点击「Sync fork - Update Branch」来手动更新至官方最新的 master 分支，或按 [保持分叉更新](#bu-shu-bao-chi-fen-cha-geng-xin) 设置定期自动同步。

### 方案二：自行维护 fly.toml

1.  前往 [Fly.io 完成注册](https://fly.io/app/sign-up)，并安装 [flyctl CLI](https://fly.io/docs/hands-on/install-flyctl/)；
2.  自行在本地新建一个空目录，在其中运行 `fly launch`, 并选择一个唯一的名称和实例地区；
3.  编辑生成的 fly.toml 文件，新增

    ```toml
    [build]
    image = "diygod/rsshub:latest"
    ```

    根据实际情况，你可能希望使用其他镜像标签，请阅读 [Docker 镜像](#bu-shu-docker-jing-xiang) 的有关内容；
4.  修改 fly.toml 中的 `[env]` 段或使用`fly secrets set KEY=VALUE` [对部分模块进行配置](config#pei-zhi-bu-fen-rss-mo-kuai-pei-zhi)；
5.  执行 `fly deploy` 启动应用；
6.  （可选）利用 `fly certs add 你的域名` 来配置自定义域名，并根据指引在你的 DNS 服务商配置相关域名解析（你可在 Dashboard Certificate 页面查看域名的配置状态）。

更新：进入你存储了 `fly.toml` 文件的目录，执行 `fly deploy` 即可触发拉取最新镜像、启动应用的步骤。

### 配置内置的 Upstash Redis 缓存

在 `RSSHub` 文件夹下运行

```bash
$ fly redis create
```

来创建一个新的 Redis 数据库，地域选择与你上面创建 RSSHub app 时相同的地域，建议选择开启 [eviction](https://redis.io/docs/reference/eviction/)。创建完成后会输出类似于 `redis://default:<password>@<domain>.upstash.io` 的字符串。

因目前 [上游依赖的一个 bug](https://github.com/luin/ioredis/issues/1576)，你暂时需要在 Fly.io 给你的连接 URL 后追加 `family=6` 的参数，即使用 `redis://default:<password>@<domain>.upstash.io/?family=6` 作为连接 URL。

再配置 fly.toml 中的 `[env]` 段或运行

```bash
$ fly secrets set CACHE_TYPE=redis REDIS_URL='<刚才的连接 URL>'
```

并执行 `fly deploy` 触发重新部署来完成配置。

## 部署到 Railway

包含自动更新。

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template/QxW\_\_f?referralCode=9wT3hc)

从 GitHub 源码部署时，将服务的 Root Directory 设为仓库根目录。Railway 会自动使用根目录的 `Dockerfile` 构建，依赖安装使用项目声明的 Corepack/pnpm 版本。不要设置自定义构建和启动命令，让 Railway 使用 Dockerfile 及其启动命令。RSSHub 会读取 Railway 提供的 `PORT` 环境变量。

如果用上面的模板部署后出现 `yarn@pnpm@...` 或全局 Yarn 版本错误并不断重启，原因是模板把服务的启动命令设成了 `yarn start`。这条命令会替换镜像自带的启动命令，运行 Node.js 镜像里的 Yarn 1。请在 RSSHub 服务的设置中清空自定义启动命令（或改为 `npm run start`），然后重新部署。模板还设置了 `CACHE_TYPE=redis`，却没有传入 Redis 地址，请在 RSSHub 服务中添加 `REDIS_URL` 变量并引用 Redis 服务的 `REDIS_URL`，否则 RSSHub 会回退到 `localhost:6379`，缓存不会生效。配置说明见 Railway 的 [Dockerfile 文档](https://docs.railway.com/builds/dockerfiles)和[启动命令说明](https://docs.railway.com/deployments/start-command)。

## 部署到 Google App Engine

### 准备

[Before you begin](https://cloud.google.com/appengine/docs/flexible/nodejs/quickstart)

按照这里的引导完成 GCP 账号设置，创建 GCP 项目，创建 App Engine 项目，开通付费功能（必须），安装 git 与 gcloud 工具。并完成 gcloud 工具的初始化，初始化具体方式 [请查看这个链接](https://cloud.google.com/sdk/gcloud/?hl=zh-CN)。如果你不打算在本地调试本项目，可以不安装 Node.js 环境。

请注意，GAE 免费用量不支持 Flexible Environment，部署到 Flexible Environment 前请确认收费标准。

Node.JS 的 standard environment 仍在测试中，您可能会在部署或使用中遇到某些不可预期的问题。

运行 `git clone https://github.com/DIYgod/RSSHub.git` 拉取本项目的最新版本。

### app.yaml 配置

#### 部署到 Flexible Environment

在 RSSHub 项目根目录下建立一个 app.yaml 文件，内容示例如下：

```yaml
# [START app_yaml]
runtime: custom
env: flex

# This sample incurs costs to run on the App Engine flexible environment.
# The settings below are to reduce costs during testing and are not appropriate
# for production use. For more information, see:
# https://cloud.google.com/appengine/docs/flexible/nodejs/configuring-your-app-with-app-yaml
manual_scaling:
    instances: 1
# 以下是 app engine 资源配置，可以自行修改，硬盘最低为 10G
resources:
    cpu: 1
    memory_gb: 0.5
    disk_size_gb: 10
network:
    forwarded_ports:
        - 80:1200
        - 443:1200
# 以下是环境配置示例，具体可配置项见本文档配置章节
env_variables:
    CACHE_EXPIRE: '300'
# [END app_yaml]
```

#### 部署到 standard environment

在 RSSHub 项目根目录下建立一个 app.yaml 文件，内容示例如下：

```yaml
# [START app_yaml]
runtime: nodejs8

network:
    forwarded_ports:
        - 80:1200
        - 443:1200
# 以下是环境配置示例，具体可配置项见本文档配置章节
env_variables:
    CACHE_EXPIRE: '300'
# [END app_yaml]
```

### 安装

在 RSSHub 项目根目录下运行

```bash
gcloud app deploy
```

进行项目部署，如果您需要变更 app.yaml 文件名称或者变更部署的项目 ID 或者指定版本号等，请参考 [Deploying a service](https://cloud.google.com/appengine/docs/flexible/nodejs/testing-and-deploying-your-app#deploying_a_service\_2)。

部署完成后可访问您的 Google App Engine URL 查看部署情况。

## 部署到 Sealos

Sealos 模板会部署 RSSHub、Redis 缓存、Browserless、Redis 持久化存储和 HTTPS 访问地址。

[![Deploy on Sealos](https://sealos.io/Deploy-on-Sealos.svg)](https://sealos.io/products/app-store/rsshub)

## 部署到 PikaPods

每月只需 1 美元即可运行 RSSHub。包括自动更新和 5 美元的免费起始额度。

[![Run on PikaPods](https://www.pikapods.com/static/run-button.svg)](https://www.pikapods.com/pods?run=rsshub)

## 部署到 Pethost

[Pethost](https://pethost.dev) 通过一键模板运行 RSSHub（包含 Redis 和 Browserless），并通过 HTTPS 提供访问，每月 €9.99 起。

[![Deploy on Pethost](https://pethost.dev/button.svg)](https://console.pethost.dev/?template=rsshub)

如需直接部署上文的 [docker-compose.yml](https://github.com/DIYgod/RSSHub/blob/master/docker-compose.yml)，可安装 [Pethost CLI](https://pethost.dev/docs/cli/)，在该文件所在目录运行 `pethost deploy`。配置与更新可参见 [Pethost 指南](https://pethost.dev/blog/self-host-rsshub/)。

## 部署到 Weeny.Cloud

在自己的虚拟机上运行 RSSHub 和 Redis，通过私有 HTTPS 访问。该模板支持无需浏览器的路由。

[![Deploy on Weeny.Cloud](https://weeny.cloud/deploy-on-weeny-cloud.svg)](https://weeny.cloud/deploy/rsshub)

## 部署到 Simafri

[Simafri](https://www.simafri.com) 发布了一份[分步指南](https://www.simafri.com/en/guides/self-host-rsshub/)（英文），介绍如何在其托管 VPS 上运行上文的 [docker-compose.yml](https://github.com/DIYgod/RSSHub/blob/master/docker-compose.yml)（包含 Redis、Browserless 和访问密钥），并通过 HTTPS 提供访问；服务器的更新、监控和每晚备份由 Simafri 团队负责。

[![Self-host on Simafri](https://www.simafri.com/assets/img/self-host-on-simafri.svg)](https://www.simafri.com/en/guides/self-host-rsshub/)

## Play with Docker

如果想要测试因为反爬规则导致无法访问的路由，您可以点击下方按钮拉起一套免费，临时，专属于您的 RSSHub

[![Try in PWD](https://raw.githubusercontent.com/play-with-docker/stacks/master/assets/images/button.png)](https://labs.play-with-docker.com/?stack=https://raw.githubusercontent.com/DIYgod/RSSHub/master/docker-compose.yml)

:::warning

-   需要 [DockerHub](https://hub.docker.com) 账号
-   [Play with Docker](https://labs.play-with-docker.com/) 一次仅能使用 4 小时，不能作为持久化解决方案，应当用于测试 / 验证路由规则
-   如果部署完成后不能看到自动识别的端口，请手动点击顶部按钮`open port`并输入`1200`
-   有的时候 PWD 会抽风，如果遇到点击`Start`后空白页面，或者拉起失败，请重试

:::
