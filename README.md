# Vantrel Electric 中英文外贸网站模板

[英文站](https://webgl-demo.click/vantrel/)　[中文站](https://webgl-demo.click/vantrel/?lang=zh)　[产品中心](https://webgl-demo.click/vantrel/products.html?lang=zh)　[型号链接示例](https://webgl-demo.click/vantrel/ve-64.html?lang=zh)

这是中英文静态预览站，Vantrel Electric 是暂拟品牌，未经商标检索。可直接分享链接，页面公开可访问，已加 noindex。不要上传保密图纸、客户名单或内部报价。网站、示例图片和英文目录都保存在 `site/`。只有这个文件夹中的内容需要部署。

## 开源许可与演示素材

- [GitHub 源码](https://github.com/chinaruochen/vantrel-electric) 中的原创 HTML、CSS、JavaScript、Python 工具和配套开发说明采用 [MIT 许可证](LICENSE)。复制或分发代码时请保留版权声明和许可文本。
- Manrope 字体单独适用 [SIL Open Font License 1.1](site/assets/Manrope-LICENSE.txt)。随站点分发字体时请一并保留该许可文件。
- 七张 WebP 图片由 AI 生成，详见[图片与提示词](docs/images.md)。这些图片、示例标志、英文 PDF 目录和产品示例内容供演示模板时使用，未纳入代码的 MIT 许可。改作企业官网时，请换成自有或获授权的品牌和实拍素材。
- 规格、型号、选型图和业务文案均为示例。正式发布前请按实际供货能力核实参数、图纸和认证资料。示例工厂图不代表特定企业的真实生产现场。

## 页面与跳转

官网有 19 个可独立访问的 HTML 页面。解压后打开 `site/index.html` 即可查看英文首页，使用右上角语言菜单切换中文。保留目录结构，导航和图片使用相对路径。

- 首页 `index.html` 和产品中心 `products.html`。点击“产品中心”直接进入目录，旁边的箭头可展开系列菜单。
- 3 个系列页 `ve.html`、`vx.html`、`vd.html`。点击型号进入 9 个详情页，例如 `ve-64.html`。各型号有独立规格和选型示意图，不能直接作为生产或安装图纸。
- 5 个业务页面为 `applications.html`、`customization.html`、`about.html`、`resources.html` 和 `quote.html`。询价、定制和资料申请共用询价页，按入口自动带入型号和需求类型。
- 旧的 `?model=VE-64` 链接会自动打开相应型号页。从本地文件复制型号链接时使用 `site/content.js` 中的 `publicBase`，更换网络地址后请同步更新。

## 更换素材

| 要改的内容 | 文件与操作 |
|---|---|
| 公司资料、系列、型号、应用和定制流程 | 用 UTF-8 打开 `site/content.js`，每组文字依次为英文和简体中文。首屏与产品详情共用系列数据。空箱尺寸顺序为高 × 宽 × 深，单位毫米。 |
| 品牌名称与标志 | 替换 `site/assets/mark.svg` 和配置中的品牌名。检查 `site/app.js` 的首页、下载名和页脚，以及 `site/sections.js` 的业务介绍。更新后按下方步骤重新生成 HTML。 |
| 三张主图 | `hero.webp`、`steel-hero.webp`、`board-hero.webp` 对应 VE、VX、VD。建议横向 2.25 比 1，产品在右，左侧留暗部放标题。第一张为首页预加载图。 |
| 三张产品图 | `steel.webp`、`inox.webp`、`board.webp`。建议正方形、浅灰背景、主体居中，保留上下边距。 |
| 工厂图 | `plant.webp`，建议横向 3 比 2。工厂实拍需取得授权，并隐去客户标识与订单信息。 |
| 英文 PDF | 可直接替换 `site/downloads/vantrel-catalog.pdf`。也可同步更新 `tools/catalog.py` 中的产品数据及品牌，在项目根目录安装 Pillow 和 reportlab 后执行 `python tools/catalog.py`。PDF 独立生成，改网页不会自动改目录。 |
| 询价与邮件 | 默认只在当前页面生成询价单，可复制文字或下载 TXT，不向服务器提交。填写 `site/content.js` 里的真实 `email` 后会出现打开邮件客户端的入口，需买家自行确认发送。自动收件、附件、CRM 等需要另接服务。不要把邮箱密码放进页面。 |
| 对外推广前 | 先复核品牌、主体、实拍、尺寸、装配范围、出货条件和收件流程。核实合规资料后再对外承诺。替换目录中的示例说明，按需关闭 `preview` 和页面 noindex。 |

## 联系买家

1. 在「查找型号」里搜 VE、VX、VD 或尺寸，例如 `600x500x250`。
2. 打开具体型号并点「复制链接」。每个型号对应独立网址，附 `?lang=zh` 则打开中文页。
3. 买家可从型号页询价、申请图纸，或在资料中心申请检测报告。询价单只在当前页面生成，切换语言会保留内容。离开前请复制或下载，刷新页面会清空。正式外发前请替换所有示例信息。
4. 参阅 [配电箱出口认证核查](docs/配电箱出口认证核查.md)。空箱、已装配电器的成套产品和单个元件需分别核实。

## 更新网页与验收

交付的 HTML 已生成。修改文案、脚本、样式或配置后，从项目根目录运行 `python tools/pages.py`，重新生成预先排版的英文页面和缓存版本号。网页模板位于 `site/app.js` 和 `site/sections.js`，样式在 `site/` 下三个 CSS 文件中。请避免只改生成的 HTML。若更改系列或型号，还需更新 `tools/check.py` 中的清单、目录数据和绘图逻辑，核实旧链接的处理方式。

首次运行脚本可先安装依赖，使用 `python -m pip install playwright` 和 `python -m playwright install chromium webkit`。

从项目根目录运行 `python -m http.server 18352 --bind 127.0.0.1 --directory site`，访问 <http://127.0.0.1:18352/>。功能测试可用安装了 Playwright、Chromium 与 WebKit 的 Python 执行 `python tools/check.py`。检查公网地址时把完整站点 URL 作为首个参数。测试数据只在浏览器本地生成。

使用相对地址，部署时保留目标子目录，不覆盖根站点。建议上线前先测试域名、文件响应、手机布局、目录下载、邮件草稿和联系方式。图片提示词见 [生成记录](docs/images.md)。Manrope 字体按 [SIL OFL 1.1](site/assets/Manrope-LICENSE.txt) 随站提供。

## 设计参考

- [BOWO](https://www.bowoelectric.com/) 按产品规格、场景与定制需求组织入口。
- [EWJ](https://ewjele.com/) 将产品选择、图纸和询价串联。
- [ROLEC](https://rolec-enclosures.co.uk/) 提供产品与应用两种查找方式。

本站采用自拟品牌、独立代码和新生成的演示图片。以上链接仅用于信息架构调研。
