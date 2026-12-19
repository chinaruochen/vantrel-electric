# Vantrel Electric 官网交接

[英文站](https://webgl-demo.click/vantrel/)　[中文站](https://webgl-demo.click/vantrel/?lang=zh)　[型号链接示例](https://webgl-demo.click/vantrel/?model=VE-64)

这是中英文静态预览站，Vantrel Electric 是暂拟品牌，未经商标检索。可直接分享链接，页面公开可访问，已加 noindex。不要上传保密图纸、客户名单或内部报价。网站、示例图片和英文目录都保存在 `site/`。只有这个文件夹中的内容需要部署。

## 更换素材

| 要改的内容 | 文件与操作 |
|---|---|
| 公司资料、系列、型号、应用和定制流程 | 用 UTF-8 打开 `site/content.js`，每组文字依次为英文和简体中文。首屏与产品详情共用系列数据。空箱尺寸顺序为高 × 宽 × 深，单位毫米。 |
| 品牌名称与标志 | 替换 `site/assets/mark.svg` 和配置中的品牌名。同步修改 `site/index.html` 的页面标题、摘要和无脚本内容，以及 `site/app.js` 的企业介绍、下载名、页脚。 |
| 三张主图 | `hero.webp`、`steel-hero.webp`、`board-hero.webp` 对应 VE、VX、VD。建议横向 2.25 比 1，产品在右，左侧留暗部放标题。第一张为首页预加载图。 |
| 三张产品图 | `steel.webp`、`inox.webp`、`board.webp`。建议正方形、浅灰背景、主体居中，保留上下边距。 |
| 工厂图 | `plant.webp`，建议横向 3 比 2。工厂实拍需取得授权，并隐去客户标识与订单信息。 |
| 英文 PDF | 可直接替换 `site/downloads/vantrel-catalog.pdf`。也可同步更新 `tools/catalog.py` 中的产品数据及品牌，在项目根目录安装 Pillow 和 reportlab 后执行 `python tools/catalog.py`。PDF 独立生成，改网页不会自动改目录。 |
| 询价与邮件 | 默认只在当前页面生成询价单，可复制文字或下载 TXT，不向服务器提交。填写 `site/content.js` 里的真实 `email` 后会出现打开邮件客户端的入口，需买家自行确认发送。自动收件、附件、CRM 等需要另接服务。不要把邮箱密码放进页面。 |
| 对外推广前 | 先复核品牌、主体、实拍、尺寸、装配范围、出货条件和收件流程。核实合规资料后再对外承诺。替换目录中的示例说明，按需关闭 `preview` 和页面 noindex。 |

## 联系买家

1. 在「查找型号」里搜 VE、VX、VD 或尺寸，例如 `600x500x250`。
2. 打开具体型号并点「复制链接」。链接中的 `model` 指向选中型号，附 `lang=zh` 则打开中文页。
3. 买家可以选择询价，或在采购资料中申请检测报告。申请单和报价单分别保存草稿，刷新页面会清空。正式外发前请替换所有示例信息。
4. 参阅 [配电箱出口认证核查](docs/配电箱出口认证核查.md)。空箱、已装配电器的成套产品和单个元件需分别核实。

## 本地预览与验收

从项目根目录运行 `python -m http.server 18352 --bind 127.0.0.1 --directory site`，访问 <http://127.0.0.1:18352/>。功能测试可用安装了 Playwright、Chromium 与 WebKit 的 Python 执行 `python tools/check.py`。检查公网地址时把完整站点 URL 作为首个参数。测试数据只在浏览器本地生成。

使用相对地址，部署时保留目标子目录，不覆盖根站点。建议上线前先测试域名、文件响应、手机布局、目录下载、邮件草稿和联系方式。图片提示词见 [生成记录](docs/images.md)。Manrope 字体按 [SIL OFL 1.1](site/assets/Manrope-LICENSE.txt) 随站提供。

## 设计参考

- [BOWO](https://www.bowoelectric.com/) 按产品规格、场景与定制需求组织入口。
- [EWJ](https://ewjele.com/) 将产品选择、图纸和询价串联。
- [ROLEC](https://rolec-enclosures.co.uk/) 提供产品与应用两种查找方式。

本站采用自拟品牌、独立代码和新生成的演示图片。以上链接仅用于信息架构调研。
