(() => {
'use strict';
const C = window.VANTREL;
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const site = $('#site'), panel = $('#panel');
let zh = new URL(location.href).searchParams.get('lang') === 'zh';
const t = (en,cn) => zh ? cn : en;
const loc = pair => pair[zh ? 1 : 0];
const fmt = v => zh && v[2] ? v[2] : v[1];
let current = 0, lastTrigger, lastText = '';
const drafts = new Map();
let sharedContact = {};
const icons = {
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H4m6 6-6-6 6-6"/>',
  up:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.1" ry="9.5"/><path d="M2.5 12h19"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  plus:'<path d="M4 12h16m-8-8v16"/>',
  menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  copy:'<rect x="8" y="7" width="13" height="15" rx="1"/><path d="M16 7V2H3v15h5"/>',
  doc:'<path d="M13 2H5v20h14V8zm0 0v6h6M9 12h6M9 16h6"/>',
  checked:'<path d="m4 12 5 5L20 6"/>',
  factory:'<path d="M3 21V10l6-4v5l6-4v4h6v10zM17 11l1-9h2l1 9M7 16h1m3 0h1m3 0h1"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  town:'<path d="M3 21h18M5 21V4h9v17m0-12h5v12M8 8h3m-3 4h3m-3 4h3"/>',
  north:'<path d="M12 20V4m-7 7 7-7 7 7"/>'
};
const icon = (n,sz=20) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;
const page = location.pathname.split('/').pop().replace(/\.html$/,'') || 'index';
const allVariants = C.series.flatMap((p,i)=>p.variants.map(v=>({p,i,v})));
const family=C.series.find(p=>p.code.toLowerCase()===page);
const sku=allVariants.find(({v})=>v[0].toLowerCase()===page);
const requested = new URL(location.href).searchParams.get('model')?.toUpperCase() || '';
const validModel = allVariants.find(({v})=>v[0]===requested);
const quoteId=validModel || ['OEM','DOC'].includes(requested) ? requested : '';
const href=(name,model='')=>{
  const query=new URLSearchParams();
  if(zh)query.set('lang','zh');
  if(model)query.set('model',model);
  return name.toLowerCase()+'.html'+(query.size?'?'+query:'');
};
const crumbs=items=>`<nav class="wrap crumbs" aria-label="${t('Breadcrumb','页面路径')}"><a href="${href('index')}">${t('Home','首页')}</a>${items.map(([label,key])=>`<span aria-hidden="true">/</span>${key?`<a href="${href(key)}">${label}</a>`:`<strong aria-current="page">${label}</strong>`}`).join('')}</nav>`;
const logo = () => `<a href="${href('index')}" class="logo" aria-label="${loc(C.company)}"><img src="assets/mark.svg" width="45" height="38" alt=""><span>${C.brand.toUpperCase()}<small>ELECTRIC</small></span></a>`;
const caption = txt => `<p class="eyebrow">${txt}</p>`;
const series = p => p.code + t(' Series',' 系列');
const cat = (cls='') => `<a class="${cls}" href="${C.catalog}" download="Vantrel-Electric-Catalog.pdf">${icon('download',19)} ${t('Download catalog','下载英文目录')}</a>`;
const request = (txt=t('Request a quote','获取报价'), id='',cls='btn',item='') => `<a class="${cls}" data-quote="${id}" href="${href('quote',id)}${item?'&amp;item='+item:''}">${txt} ${icon('up',17)}</a>`;
const heading = (s,txt) => `<div>${caption(s)}<h2>${txt}</h2></div>`;
const chooseLang = () => `<div class="nav-wrap lang"><button class="nav-toggle" data-menu="lang" aria-controls="lang" aria-expanded="false" aria-label="${t('Change language','切换语言')}">${icon('globe',18)}${t('EN','中文')}${icon('down',13)}</button>
<div id="lang" class="drop" hidden><button lang="en" data-lang="en">English ${!zh?icon('checked',16):''}</button><button lang="zh-CN" data-lang="zh">简体中文 ${zh?icon('checked',16):''}</button></div></div>`;
function render(){
  document.documentElement.lang=t('en','zh-CN');
  const labels={
    products:t('Products','产品中心'),applications:t('Applications','应用领域'),
    customization:t('Customization','定制服务'),about:t('About us','关于我们'),
    resources:t('Resources','资料中心'),quote:quoteId==='DOC'?t('Request documentation','申请产品资料'):t('Request a quote','获取报价')
  };
  const title=family?loc(family.name):sku?sku.v[0]+' · '+loc(sku.p.name):labels[page];
  document.title=title?title+' | '+loc(C.company):loc(C.company)+t(' — Electrical Enclosures & Distribution Boards','｜电气箱体与配电箱');
  const section=family||sku?'products':page;
  const navLink=key=>`<a href="${href(key)}"${section===key?' aria-current="page"':''}>${labels[key]}</a>`;
  const links=['applications','customization','about','resources'].map(navLink).join('');
  const home=page==='index';
  const quoteLink=page==='quote'
    ?`<a href="#quote-box" class="btn">${labels.quote} ${icon('down',17)}</a>`
    :request(undefined,sku?.v[0]||'');
  document.body.dataset.page=page;
  const ctx={C,t,loc,icon,caption,series,cat,request,href,crumbs};
  const inner=home?'':page==='products'?productsPage():family?seriesPage(family):sku?detailPage(sku):page==='quote'?quotePage():window.VantrelSection(page,ctx);
  site.innerHTML=`
    <a class="skip" href="#home">${t('Skip to content','跳到正文')}</a>
    <header><div class="wrap head">
      ${logo()}
      <nav id="primary" aria-label="${t('Main navigation','主导航')}">
        <div class="nav-wrap">
          ${navLink('products')}
          <button class="nav-toggle" data-menu="p-menu" aria-controls="p-menu" aria-label="${t('Product series','产品系列')}" aria-expanded="false">${icon('down',14)}</button>
          <div id="p-menu" class="drop" hidden>
            ${C.series.map(p=>`<a href="${href(p.code)}"><span class="mono">${p.code}</span>${loc(p.name)} ${icon('up',14)}</a>`).join('')}
            <a data-find href="${href('products')}#models">${icon('search',17)}${t('Find a model','查找型号')} ${icon('arrow',16)}</a>
          </div>
        </div>
        ${links}
      </nav>
      <div class="utilities">
        ${chooseLang()}
        ${quoteLink}
        <button class="burger" data-menu="mobile" aria-label="${t('Menu','菜单')}" aria-expanded="false" aria-controls="mobile">${icon('menu',24)}</button>
      </div>
    </div>
    <nav id="mobile" hidden>${navLink('products')}${links}<a data-find href="${href('products')}#models">${t('Find a model','查找型号')} ${icon('search',18)}</a>${quoteLink}</nav>
    </header>
    <main id="home" tabindex="-1">${home?`
      <section class="hero" aria-label="${t('Featured products','重点产品')}" aria-roledescription="carousel">
        <div class="scenes" aria-hidden="true">
          ${C.series.map((p,i)=>`<img class="scene ${i===current?'active':''}" src="${p.hero}" fetchpriority="${i===current?'high':'low'}" alt="">`).join('')}
        </div>
        <div class="wrap hero-inner">
          <div id="hero-copy" aria-live="polite" aria-atomic="true"></div>
          <div class="hero-cta"><a href="${href('products')}" class="btn">${t('Explore products','浏览产品')} ${icon('arrow',19)}</a>${cat('link file-link')}</div>
          <div class="hero-controls">
            <div class="slide-nav">
              <button data-dir="-1" aria-label="${t('Previous slide','上一张')}">${icon('back',20)}</button><button data-dir="1" aria-label="${t('Next slide','下一张')}">${icon('arrow',20)}</button>
              <span class="count mono"><b id="idx">01</b><span class="track"><i></i></span>0${C.series.length}</span>
            </div>
            <a id="hero-model" class="hero-model"></a>
          </div>
        </div>
      </section>
      <section class="wrap products area" id="products">
        <div class="toprow">${heading(t('Product portfolio','产品中心'),t('Our product range','产品系列'))}
          <a data-find href="${href('products')}#models" class="link text-action">${icon('search',18)} ${t('Find a model','查找型号')} ${icon('arrow',18)}</a>
        </div>
        ${cards()}
      </section>
      <section class="area soft" id="applications">
        <div class="wrap">
          <div class="toprow">${heading(t('Applications','应用领域'),t('Start with the installation','按安装场景选型'))}<a class="link text-action" href="${href('applications')}">${t('Application guide','查看应用指南')} ${icon('arrow',18)}</a></div>
          <div class="app-grid">
          ${C.applications.map((a,i)=>`<div class="use">${icon(['factory','sun','town'][i],36)}<h3>${loc(a.name)}</h3><p>${loc(a.body)}</p><a href="${href(C.series[a.s].code)}" class="link">${t('Explore','查看')} ${series(C.series[a.s])} ${icon('arrow',16)}</a></div>`).join('')}
          </div>
        </div>
      </section>
      <section class="wrap area custom" id="custom">
        <div>
          ${heading(t('OEM customization','OEM 定制服务'),t('From drawing<br>to delivery','从图纸到交货'))}
          <p>${t('Specify door cutouts, mounting details, private labels and export packaging. We coordinate each revision with our manufacturing partners in China.','从门板开孔、安装细节到贴牌和出口包装，我们与国内合作工厂一起核对每一次修改。')}</p>
          <a class="btn dark" href="${href('customization')}">${t('Explore customization','了解定制服务')} ${icon('arrow',18)}</a>
        </div>
        <div class="steps">${C.steps.map(([name,desc],i)=>`<div class="step"><span class="mono">0${i+1}</span><div><h3>${loc(name)}</h3><p>${loc(desc)}</p></div></div>`).join('')}</div>
      </section>
      <section class="company" id="company">
        <img loading="lazy" src="${C.workshop}" alt="${t('Illustration of a partner sheet metal workshop','钣金合作车间示意图')}" width="960" height="750">
        <div class="bio">
          ${heading(t('About Vantrel','关于 Vantrel'),t('One contact for<br>your supply chain','从采购到交付，<br>由同一团队跟进'))}
          <p>${t('Vantrel Electric is an export and sourcing company based in China. We work with specialist factories to supply electrical enclosures and distribution boards for overseas distributors, panel builders and OEMs.','Vantrel 电气是一家位于中国的电气产品出口与采购服务企业。我们与专业工厂合作，为海外经销商、成套厂和设备制造商供应电气箱体与配电箱。')}</p>
          <p>${t('Our team brings drawings, supplier quotations, sample checks and shipping documents together in a single order file. When you reorder, we can start from the approved revision.','我们把图纸、工厂报价、样品验收和运输单据整理在同一份订单档案里。再次采购时，可以沿用已经确认的版本。')}</p>
          <a href="${href('about')}" class="link">${t('More about us','了解公司')} ${icon('arrow',17)}</a>
        </div>
      </section>
      <section class="wrap area resources" id="resources">
        <div>${heading(t('Resources','资料中心'),t('Buyer resources','采购资料'))}<a href="${href('resources')}" class="link text-action more-resources">${t('Visit resource center','进入资料中心')} ${icon('arrow',18)}</a></div>
        <div class="resource-list">
          <a class="resource" href="${C.catalog}" download="Vantrel-Electric-Catalog.pdf"><span>${icon('doc',23)} ${t('Product catalog','产品目录')}</span><small>PDF &nbsp; / &nbsp; EN</small>${icon('download',23)}</a>
          ${[
            [t('How do I choose the right size?','怎样选择合适的尺寸？'),t('Our empty enclosure sizes use height × width × depth in millimeters. Allow room for the mounting plate, bend radius, door hardware and ventilation. Confirm usable internal space on the approved drawing.','空箱尺寸按高 × 宽 × 深标注，单位为毫米。请为安装板、线缆弯曲半径、门锁及通风预留空间，实际可用空间以确认图纸为准。')],
            [t('Can I request test reports or certificates?','如何申请检测报告或证书？'),t('Include the model, destination and required standard in your inquiry. We check document availability against the exact build. A component certificate does not establish compliance of a complete distribution board.','请在询价中注明型号、目的国和要求的标准。我们会按具体配置核实可用文件。元件证书无法证明整台配电箱合规。')],
            [t('What should I include in an OEM inquiry?','定制询价要提供什么？'),t('Include the dimensions, material, quantity, installation environment and delivery city. For an assembled board, include the circuit schedule and preferred devices. Keep drawings ready to attach to your email.','请列出尺寸、材质、数量、使用环境和交货城市。成套箱还需要回路表及元件偏好。请准备好图纸以便在邮件中附上。')],
            [t('How are samples and shipping arranged?','如何安排样品和物流？'),t('Sample pricing and lead time depend on the drawing revision and finish. To compare freight options, specify the receiving port or postcode, requested delivery terms and whether you have a nominated forwarder.','打样费用和周期取决于图纸版本和表面处理。请注明收货港或邮编、交货条件，以及是否使用指定货代，方便比较运费。')]
          ].map(([n,desc],i)=>`<details><summary>${n}${icon('plus',22)}</summary><div><p>${desc}</p>${i===1?request(t('Request documents','申请资料'),'DOC','link'):''}</div></details>`).join('')}
        </div>
      </section>
      <section class="contact"><div class="wrap toprow"><h2>${t('Have a project in mind?','有采购需求？')}</h2>${request(t('Request a quote','获取报价'),'','btn dark')}</div></section>
    `:inner}</main>
    <footer>
      <div class="wrap">
        <div class="footer-main">${logo()}<div class="footlinks">${navLink('products')}${links}</div>
          <a href="#home" aria-label="${t('Back to top','返回顶部')}" class="to-top">${icon('north')}</a>
        </div>
        <div class="footbase"><span>© ${new Date().getFullYear()} ${loc(C.company)}</span>
          ${C.preview?`<span>${t('Concept preview. Product imagery and specifications are illustrative.','网站预览版，产品图片及规格均为示例。')}</span>`:''}
          <a href="https://github.com/chinaruochen/vantrel-electric" target="_blank" rel="noopener noreferrer">${t('Source on GitHub','GitHub 源码')}</a>
          <button data-privacy>${t('Privacy','隐私说明')}</button>
        </div>
      </div>
    </footer>`;
  if(home)showSlide(0);
  if(page==='products')bindFinder();
  if(page==='quote')quote(quoteId,Boolean(drafts.get(quoteId||'general')));
  if(sku)bindShare();
}
function showSlide(delta){
  current = (current + delta + C.series.length) % C.series.length;
  const p=C.series[current];
  $$('.scene').forEach((s,i)=>s.classList.toggle('active',i===current));
  $('#hero-copy').innerHTML=`<div class="slide-copy">${caption(t('Industrial power distribution','工业配电解决方案'))}<h1>${loc(p.headline)}<em>.</em></h1><p class="intro">${loc(p.lead)}</p></div>`;
  $('#hero-model').innerHTML=`<span><span class="model-code mono">${series(p)}</span><span class="model-name">${loc(p.name)}</span></span>${icon('up',20)}`;
  $('#hero-model').href=href(p.code);
  $('#idx').textContent=String(current+1).padStart(2,'0');
  $('.track i').style.transform='translateX('+100*current+'%)';
}

function dismissMenus(){
  $$('[data-menu]').forEach(b=>{b.setAttribute('aria-expanded','false');document.getElementById(b.dataset.menu).hidden=true;});
}
function openPanel(body,type=''){
  if(!panel.open) lastTrigger=document.activeElement;
  panel.className=type;
  panel.innerHTML=`<button class="close" aria-label="${t('Close','关闭')}" data-dismiss>${icon('close',23)}</button>${body}`;
  if(!panel.open)panel.showModal();
  document.documentElement.classList.add('locked');
  panel.scrollTop=0;
  $('.close',panel).focus({preventScroll:true});
}
function cards(){
  return `<div class="product-grid">
    ${C.series.map(p=>`<a class="card" href="${href(p.code)}">
      <span class="product-image"><img loading="lazy" src="${p.image}" alt="${loc(p.name)}" width="640" height="640"><span class="series mono">${series(p)}</span><span class="card-action">${icon('up',21)}</span></span>
      <span class="product-title">${loc(p.name)}</span>
      <span class="meta">${loc(p.material)} · ${loc(p.tag)}</span>
    </a>`).join('')}
  </div>`;
}
const productCrumb=()=>[t('Products','产品中心'),'products'];
const titleLine=txt=>`<h1 class="page-title">${txt}<em>.</em></h1>`;
function productsPage(){
  return `${crumbs([[t('Products','产品中心')]])}
    <section class="wrap listing">
      <div class="toprow"><div>${caption(t('Product portfolio','产品选型'))}${titleLine(t('Product range','产品中心'))}</div>
        <div class="catalog-links"><a class="btn dark" href="#models">${icon('search',17)} ${t('Find a model','查找型号')}</a>${cat('link')}</div>
      </div>${cards()}
    </section>
    <section class="wrap area selector" id="models">
      <div>${caption(t('Model index','选型表'))}<h2>${t('Find a model','查找型号')}</h2>
      <p>${t('Compare external dimensions for empty enclosures or module layouts for distribution boards. Open any model for its full specification.','空箱可按外形尺寸选择，模数化配电箱可按模位布局选择。点击对应型号查看完整参数。')}</p>
      <a class="link" href="${href('customization')}">${t('Need a custom size?','需要非标尺寸？')} ${icon('arrow',16)}</a></div>
      <div class="lookup"><div class="search"><label>${icon('search')}<input aria-label="${t('Search models','搜索型号')}" placeholder="${t('Model, size or material','输入型号、尺寸或材质')}" type="search" id="query"></label>
        <select id="series" aria-label="${t('Product series','产品系列')}"><option value="*">${t('All series','全部系列')}</option>${C.series.map(p=>`<option value="${p.code}">${series(p)}</option>`).join('')}</select></div>
        <div class="results-head"><span>${t('Model','型号')}</span><span>${t('Product','产品')}</span><span>${t('H × W × D / Layout','高 × 宽 × 深 / 配置')}</span></div>
        <div id="results" aria-live="polite"></div>
      </div>
    </section>`;
}
const specs=(p,v)=>`<dl class="specs">${[
  ...(v?[[p.code==='VD'?t('Layout','模位配置'):t('H × W × D','高 × 宽 × 深'),fmt(v)]]:[]),
  [t('Material','材质'),loc(p.material)],[t('Finish','表面处理'),loc(p.finish)],
  [t('Applications','用途'),loc(p.uses)],[t('Options','选配'),loc(p.options)]
].map(([l,val])=>`<div><dt>${l}</dt><dd>${val}</dd></div>`).join('')}</dl>`;
function seriesPage(p){
  return `${crumbs([productCrumb(),[series(p)]])}
    <section class="series-lead">
      <img src="${p.hero}" alt="${loc(p.name)}">
      <div class="wrap">${caption(series(p))}${titleLine(loc(p.name))}<p class="series-desc">${loc(p.intro)}</p>
        <a href="#models" class="btn">${t('Compare models','对比型号')} ${icon('down',18)}</a>
      </div>
    </section>
    <section class="wrap area series-models" id="models">
      <div>${heading(series(p),t('Available models','可选型号'))}<p>${loc(p.include)}</p><a href="${href('products')}#models" class="link">${icon('back',16)} ${t('All models','全部型号')}</a></div>
      <div><div class="results-head"><span>${t('Model','型号')}</span><span>${p.code==='VD'?t('Layout','配置'):t('Height × width × depth','高 × 宽 × 深')}</span><span></span></div>
      ${p.variants.map(v=>`<a class="result" href="${href(v[0])}"><b class="mono">${v[0]}</b><span>${fmt(v)}</span><span>${t('View model','查看型号')} ${icon('up',18)}</span></a>`).join('')}</div>
    </section>
    <section class="soft"><div class="wrap area series-overview">
      <div>${heading(t('Technical overview','技术资料'),t('Materials & options','材质与选配'))}${specs(p)}
        <div class="catalog-links">${request(t('Customize this series','定制该系列'),'OEM','btn dark',p.code)}${cat('link')}</div>
      </div><img loading="lazy" src="${p.image}" width="640" height="640" alt="${loc(p.name)}">
    </div></section>`;
}
// Reference drawings use only the public outer dimensions or module counts.
function outline(p,v){
  const [a,b,c]=v[1].match(/\d+/g).map(Number);
  const board=p.code==='VD';
  const width=board?246:210*b/a, x=board?137:194-width/2;
  const height=board?46+a*58:210, y=(316-height)/2;
  const rect=(xx,yy,w,h,extra='')=>`<rect x="${xx}" y="${yy}" width="${w}" height="${h}" ${extra}/>`;
  return `<svg class="outline" viewBox="0 0 520 322" role="img" aria-label="${fmt(v)}">
    <g stroke="currentColor" fill="none" stroke-width="1.6">
      ${rect(x,y,width,height,'rx="3"')}${rect(x+6,y+6,width-12,height-12,'rx="2"')}
      ${board?Array.from({length:a},(_,row)=>`<g transform="translate(158 ${y+34+58*row})">${rect(-3,-3,210,42)}${Array.from({length:b/a},(_,j)=>rect(17*j,0,17,36)+rect(17*j+4,11,9,10,'fill="#b8c4cc"')).join('')}</g>`).join(''):
        `${rect(x+width-26,134,10,48,'rx="2"')}${rect(340,y,210*c/a,height)}<path d="M348 ${y}v210"/>`}
      <g stroke="#e75d21" stroke-width="1.2">
        <path d="M${x} ${y-4}v-16m${width} 0v16M${x} ${y-12}h${width}"/>
        ${board?'':`<path d="M${x-5} 53h-19m0 210h19M${x-15} 53v210M340 49V33m${210*c/a} 0v16M340 41h${210*c/a}"/>`}
      </g>
    </g>
    <g fill="currentColor" text-anchor="middle" font-family="Consolas,monospace" font-size="16">
      <text x="${x+width/2}" y="${y-20}">${board?fmt(v):b+' mm'}</text>
      ${board?'':`<text transform="translate(${x-25} 158) rotate(-90)">${a} mm</text><text x="${340+105*c/a}" y="33">${c} mm</text>`}
    </g></svg>`;
}
function detailPage({p,v}){
  const models=p.variants.map(m=>m===v?`<strong aria-current="page">${m[0]}</strong>`:`<a href="${href(m[0])}">${m[0]}</a>`).join('');
  return `${crumbs([productCrumb(),[series(p),p.code],[v[0]]])}
    <section class="wrap model-focus">
      <div class="product-shot"><img src="${p.image}" width="800" height="800" alt="${loc(p.name)}">
        <span class="mono">${series(p)}</span></div>
      <div class="model-copy">${caption(loc(p.name))}${titleLine(v[0])}
        <p>${loc(p.intro)}</p>
        <nav class="model-tabs mono" aria-label="${t('Choose model','切换型号')}">${models}</nav>
        ${specs(p,v)}
        <div class="catalog-links">${request(t('Request a quote','询价'),v[0])}
          <button data-share class="link">${icon('copy',17)} <span aria-live="polite">${t('Copy link','复制链接')}</span></button>
        </div>
      </div>
    </section>
    <section class="soft"><div class="wrap area diagram-section">
      <div>${heading(t('Reference drawing','示意图'),p.code==='VD'?t('Module layout','模位布局'):t('Outer dimensions','外形尺寸'))}
      <p class="dim-text mono">${v[0]} &nbsp; / &nbsp; ${fmt(v)}</p><p>${loc(p.include)}</p>
      <p>${t('For selection only. Request a drawing for approval before preparing any installation or cutouts.','示意图仅供选型，请在安装或开孔前索取并核对正式图纸。')}</p>
      <div class="catalog-links">${request(t('Request drawings','申请图纸'),'DOC','link',v[0])}${cat('link')}</div>
      </div>${outline(p,v)}
    </div></section>
    <div class="wrap model-nav"><a class="link" href="${href(p.code)}#models">${icon('back',17)} ${t('Compare','对比')} ${series(p)}</a><a class="link" href="${href('products')}">${t('All products','全部产品')} ${icon('arrow',17)}</a></div>`;
}
function bindShare(){
  const share=$('[data-share]');
  share.onclick=async()=>{
    const link=new URL(href(page),location.protocol==='file:'?C.publicBase:location.href).href;
    try{await navigator.clipboard.writeText(link);$('span',share).textContent=t('Copied','链接已复制');}
    catch{window.prompt(t('Copy this product URL','复制以下产品链接'),link);}
  };
}
function quotePage(){
  const docs=quoteId==='DOC',oem=quoteId==='OEM';
  const head=docs?t('Request documents','申请产品资料'):oem?t('Custom inquiry','定制询价'):t('Request a quote','获取报价');
  return `${crumbs([[head]])}<section class="wrap rfq-layout">
    <div class="rfq-about">${caption(t('Project inquiry','采购联系'))}${titleLine(head)}
      <p>${docs?t('Identify the model and destination, then list the drawings, test reports or standards you need us to check.','请填写型号和目的地，并列出希望核实的图纸、测试报告或相关标准。'):oem?t('Include your target dimensions, cutouts, branding and packaging. Reference the latest drawing revision in your brief.','请注明目标尺寸、开孔、贴牌和包装要求，并提供最新的图纸版本号。'):t('Share your product, quantity and delivery destination. For an assembled board, include a circuit schedule and device preferences.','请提供产品、数量和交付目的地。成套配电箱请额外说明回路安排与元件偏好。')}</p>
      <div id="inquiry-selection" aria-live="polite"></div>
      <a class="link" href="${href('products')}#models">${icon('search',17)} ${t('Find a model','查找型号')}</a>
    </div>
    <div id="quote-box"></div>
  </section>`;
}
function updateSelection(code){
  const item=allVariants.find(({v})=>v[0]===code);
  $('#inquiry-selection').innerHTML=item?`<a class="picked" href="${href(code)}"><img src="${item.p.image}" alt="" width="98" height="98"><span><b>${code}</b><br>${fmt(item.v)}</span>${icon('up',17)}</a>`:'';
}

let lastFind='',lastSeries='*';
function bindFinder(){
  const draw=()=>{
    lastFind=$('#query').value;lastSeries=$('#series').value;
    const flat=s=>s.toLowerCase().replace(/[\s-]/g,'').replace(/(\d)[×x*](?=\d)/g,'$1×');
    const matches=allVariants.filter(({p,v})=>(lastSeries==='*'||lastSeries===p.code)&&[...v,...p.name,...p.material].some(field=>flat(field).includes(flat(lastFind))));
    $('#results').innerHTML=matches.map(({p,i,v})=>`<a class="result" href="${href(v[0])}" data-id="${v[0]}"><b class="mono">${v[0]}</b><span>${loc(p.label)}</span><span>${fmt(v)}</span>${icon('up',16)}</a>`).join('')||`<div class="empty"><p>${t('No matching models. Try another size or request a custom enclosure.','未找到匹配的型号。请更改尺寸或提交定制需求。')}</p>${request(t('Custom inquiry','定制询价'),'OEM')}</div>`;
  };
  $('#query').value=lastFind;$('#series').value=lastSeries;draw();
  $('#query').oninput=draw;$('#series').onchange=draw;

}
function quote(id,editing=false){
  const docs=id==='DOC';
  const draftKey=id||'general';
  const inquiry = {...drafts.get(draftKey), ...sharedContact};
  const pick=t('Help me choose','需要协助选型');
  const head=docs?t('Request documentation','申请产品资料'):t('Request a quote','获取报价');
  const contact=t('Your name','姓名'), mail=t('Work email','工作邮箱'), destination=t('Destination country','目的国家或地区');
  const needs=t('Project details','项目要求');
  const box=$('#quote-box');
  box.innerHTML=`<h2>${docs?t('Document requirements','文件需求'):t('Project details','采购需求')}</h2>
  <p class="note">${C.email?t('Prepare a summary, then open it in your email app to send.','填写后可在邮件客户端中打开询价摘要并发送。'):t('Preview mode. Create a brief to copy or download. No information will be sent.','预览模式，可复制或下载询价单，填写的信息不会发送。')}</p>
  <form id="rfq">
    <label>${contact}<input required name="person" maxlength="75" autocomplete="name" placeholder="${t('Full name','输入姓名')}" pattern=".*\\S.*"></label>
    <label>${mail}<input name="email" type="email" required maxlength="120" autocomplete="email" placeholder="name@company.com"></label>
    <label>${destination}<input required name="country" maxlength="80" autocomplete="country-name" placeholder="${t('Country or region','国家或地区')}" pattern=".*\\S.*"></label>
    <label>${t('Quantity (units)','数量（台）')}<input name="qty" type="number" min="1" max="99999999" step="1" ${docs?'':'required'} placeholder="${docs?t('Optional','选填'):t('e.g. 100','例如 100')}"></label>
    <label class="full">${t('Product / model','产品 / 型号')}<select name="model">
      <option value="">${pick}</option>
      ${C.series.map(p=>`<optgroup label="${loc(p.name)}">${p.variants.map(v=>`<option value="${v[0]}">${v[0]}　${fmt(v)}</option>`).join('')}</optgroup>`).join('')}
      <option value="OEM">${t('Custom / OEM','非标定制 / OEM')}</option>
    </select></label>
    <label class="full">${docs?t('Documents needed','所需文件'):needs}<textarea maxlength="1200" rows="3" name="detail" ${docs?'required':''} placeholder="${docs?t('Which test report or approval do you need?','希望获取哪些报告或批准文件？'):t('Dimensions, finish, cutouts, approval requirements or timeline…','尺寸、表面处理、开孔、认证要求或交期…')}"></textarea></label>
    <button class="btn full">${t('Prepare inquiry','生成询价单')}${icon('arrow',18)}</button>
  </form>`;
  const form=$('#rfq');
  for(const [key,value] of Object.entries(inquiry))if(form.elements[key])form.elements[key].value=value;
  const drawingLine=code=>t('Please provide a dimensional drawing for ','请提供以下型号的尺寸图 ')+code;
  if(!editing){
    const item = new URL(location.href).searchParams.get('item');
    const validItem=allVariants.some(({v})=>v[0]===item);
    form.elements.model.value=docs?(validItem?item:''):id;
    if(docs && validItem)form.elements.detail.value=drawingLine(item);
    if(id==='OEM' && C.series.some(p=>p.code===item))form.elements.detail.value=t('Reference series: ','参考系列 ')+item+'\n';
  }
  let selected=form.elements.model.value;
  updateSelection(selected);
  form.elements.model.addEventListener('change',()=>{
    const next=form.elements.model.value;
    if(docs && form.elements.detail.value===drawingLine(selected))
      form.elements.detail.value=next && next!=='OEM'?drawingLine(next):'';
    selected=next;
    updateSelection(next);
    remember();
  });
  function remember(){
    Object.assign(inquiry,Object.fromEntries(new FormData(form)));
    drafts.set(draftKey,inquiry);
    const {person,email,country}=inquiry;
    sharedContact={person,email,country};
  }
  form.addEventListener('input',remember);
  form.addEventListener('submit',e=>{
    e.preventDefault();remember();
    const a=inquiry;
    if(docs && !a.detail.trim()){form.elements.detail.value='';form.elements.detail.reportValidity();return;}
    const fields=[[contact,a.person],[mail,a.email],[destination,a.country],[t('Model','型号'),form.elements.model.selectedOptions[0].textContent],[t('Units','数量'),a.qty],[docs?t('Documents','文件'):needs,a.detail]];
    lastText=head+' — '+loc(C.company)+'\n\n'+fields.filter(k=>k[1].trim()).map(([l,v])=>l+': '+v.trim()).join('\n');
    box.innerHTML=`${caption(t('Review','确认信息'))}<h2>${t('Your inquiry brief','询价单预览')}</h2>
      <p class="note">${C.email?t('Attach drawings in your email app before sending.','需要发送图纸时，请在邮件中添加附件。'):t('Ready to share. Nothing has been sent.','询价单已生成，尚未向任何人发送。')}</p><textarea id="brief" aria-label="${t('Inquiry text','询价单内容')}" rows="10" readonly></textarea>
      <div class="dlg-actions">${C.email?`<a class="btn" href="mailto:${C.email}?subject=${encodeURIComponent(head)}&body=${encodeURIComponent(lastText)}">${t('Open email app','打开邮箱')}${icon('up',16)}</a>`:''}
      <button class="${C.email?'link':'btn'}" data-copy>${icon('copy',17)}${t('Copy brief','复制')}</button>
      <button class="link" data-save>${icon('download',17)}${t('Download .txt','下载 .txt')}</button><button class="link" data-edit>${t('Edit','修改')}</button></div>
      <p id="status" role="status"></p>`;
    box.scrollIntoView({block:'start',behavior:'instant'});
    $('#brief').focus({preventScroll:true});
    $('#brief').value=lastText;
    $('[data-edit]').onclick=()=>{quote(id,true);box.scrollIntoView({block:'start',behavior:'instant'});};
  });
}
panel.addEventListener('close',()=>{document.documentElement.classList.remove('locked');if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true})});
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    const opener=$('[data-menu][aria-expanded="true"]');
    dismissMenus();opener?.focus();
  }
  if(!panel.open&&!e.target.closest('input,textarea,select')&&$('.hero')?.getBoundingClientRect().bottom>200){
    if(e.key==='ArrowRight')showSlide(1);
    if(e.key==='ArrowLeft')showSlide(-1);
  }
});
document.addEventListener('click',async e=>{
  const el=e.target.closest('button, a');
  if(!el){if(!e.target.closest('.nav-wrap'))dismissMenus();return}
  const d=el.dataset;
  if('menu' in d){
    const box=document.getElementById(d.menu),willOpen=box.hidden;
    dismissMenus();box.hidden=!willOpen;el.setAttribute('aria-expanded',String(willOpen));return;
  }
  dismissMenus();
  if('lang' in d){
    const url=new URL(location.href);zh=d.lang==='zh';
    if(zh)url.searchParams.set('lang','zh');else url.searchParams.delete('lang');
    history.replaceState(history.state,'',url);
    const ref=$$('main section').find(sec=>sec.getBoundingClientRect().bottom>120);
    const offset=ref?.getBoundingClientRect().top;
    const reviewing=Boolean($('#brief'));
    render();
    if(reviewing)$('#rfq').requestSubmit();
    const restored=ref?.id&&document.getElementById(ref.id);
    if(restored)window.scrollBy({top:restored.getBoundingClientRect().top-offset,behavior:'instant'});
  }
  if('dir' in d)showSlide(+d.dir);
  if('dismiss' in d)panel.close();
  if('copy' in d){
    try{await navigator.clipboard.writeText(lastText);if($('#status'))$('#status').textContent=t('Copied to clipboard.','已复制到剪贴板。')}
    catch{if($('#brief')){$('#brief').select();$('#status').textContent=t('Text selected. Use your device’s Copy command.','文字已选中，请点击复制。')}}
  }
  if('save' in d){
    const url=URL.createObjectURL(new Blob(['\uFEFF',lastText],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.download='Vantrel-inquiry.txt';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2500);
  }
  if('privacy' in d)openPanel(`<h2 id="dlg-title">${t('Privacy','隐私说明')}</h2>
    <p>${t('Your inquiry is prepared in this browser tab. It is cleared when you reload the page. If you copy or download it, the clipboard or the saved file may retain your information.','询价内容仅在当前页面生成，刷新页面后清空。复制或下载后，剪贴板或本地文件可能保留相关信息。')}</p>
    <p>${t('No analytics or advertising cookies are used here. The hosting server may log routine page requests, including IP address and time.','本站未使用分析或广告 Cookie。服务器可能记录正常的访问日志，包括 IP 地址和时间。')}</p>`,'quote');
});
let x0=0,y0=0;
site.addEventListener('touchstart',e=>{if(e.touches.length===1&&e.target.closest('.hero')){x0=e.touches[0].clientX;y0=e.touches[0].clientY;}else x0=0},{passive:true});
site.addEventListener('touchend',e=>{const touch=e.changedTouches[0];if(!x0||!touch)return;const dx=x0-touch.clientX;if(Math.abs(dx)>58&&Math.abs(dx)>Math.abs(y0-touch.clientY)*1.8)showSlide(dx>0?1:-1);x0=0},{passive:true});
if(page==='index'&&validModel){
  location.replace(href(validModel.v[0]));
}else{
  render();
  if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}));
}
})();
