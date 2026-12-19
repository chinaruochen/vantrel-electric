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
const logo = () => `<a href="#home" class="logo" aria-label="${loc(C.company)}"><img src="assets/mark.svg" width="45" height="38" alt=""><span>${C.brand.toUpperCase()}<small>ELECTRIC</small></span></a>`;
const caption = txt => `<p class="eyebrow">${txt}</p>`;
const series = p => p.code + t(' Series',' 系列');
const cat = (cls='') => `<a class="${cls}" href="${C.catalog}" download="Vantrel-Electric-Catalog.pdf">${icon('download',19)} ${t('Download catalog','下载英文目录')}</a>`;
const request = (txt=t('Request a quote','获取报价'), id='',cls='btn') => `<button class="${cls}" data-quote="${id}">${txt} ${icon('up',17)}</button>`;
const heading = (s,txt) => `<div>${caption(s)}<h2>${txt}</h2></div>`;
const chooseLang = () => `<div class="nav-wrap lang"><button class="nav-toggle" data-menu="lang" aria-controls="lang" aria-expanded="false" aria-label="${t('Change language','切换语言')}">${icon('globe',18)}${t('EN','中文')}${icon('down',13)}</button>
<div id="lang" class="drop" hidden><button lang="en" data-lang="en">English ${!zh?icon('checked',16):''}</button><button lang="zh-CN" data-lang="zh">简体中文 ${zh?icon('checked',16):''}</button></div></div>`;
function render(){
  document.documentElement.lang=t('en','zh-CN');
  document.title=loc(C.company)+t(' — Electrical Enclosures & Distribution Boards','｜电气箱体与配电箱');
  const links=`<a href="#applications">${t('Applications','应用领域')}</a><a href="#custom">${t('Customization','定制服务')}</a><a href="#company">${t('About us','关于我们')}</a><a href="#resources">${t('Resources','资料中心')}</a>`;
  site.innerHTML=`
    <a class="skip" href="#products">${t('Skip to products','跳到产品')}</a>
    <header><div class="wrap head">
      ${logo()}
      <nav id="primary" aria-label="${t('Main navigation','主导航')}">
        <div class="nav-wrap">
          <button class="nav-toggle" data-menu="p-menu" aria-controls="p-menu" aria-expanded="false">${t('Products','产品中心')} ${icon('down',14)}</button>
          <div id="p-menu" class="drop" hidden>
            ${C.series.map((p,i)=>`<button data-product="${i}"><span class="mono">${p.code}</span>${loc(p.name)} ${icon('up',14)}</button>`).join('')}
            <button data-find>${icon('search',17)}${t('Find a model','查找型号')} ${icon('arrow',16)}</button>
          </div>
        </div>
        ${links}
      </nav>
      <div class="utilities">
        ${chooseLang()}
        ${request()}
        <button class="burger" data-menu="mobile" aria-label="${t('Menu','菜单')}" aria-expanded="false" aria-controls="mobile">${icon('menu',24)}</button>
      </div>
    </div>
    <nav id="mobile" hidden><a href="#products">${t('Products','产品中心')}</a>${links}<button data-find>${t('Find a model','查找型号')} ${icon('search',18)}</button>${request()}</nav>
    </header>
    <main id="home">
      <section class="hero" aria-label="${t('Featured products','重点产品')}" aria-roledescription="carousel">
        <div class="scenes" aria-hidden="true">
          ${C.series.map((p,i)=>`<img class="scene ${i===current?'active':''}" src="${p.hero}" fetchpriority="${i===current?'high':'low'}" alt="">`).join('')}
        </div>
        <div class="wrap hero-inner">
          <div id="hero-copy" aria-live="polite" aria-atomic="true"></div>
          <div class="hero-cta"><a href="#products" class="btn">${t('Explore products','浏览产品')} ${icon('arrow',19)}</a>${cat('link file-link')}</div>
          <div class="hero-controls">
            <div class="slide-nav">
              <button data-dir="-1" aria-label="${t('Previous slide','上一张')}">${icon('back',20)}</button><button data-dir="1" aria-label="${t('Next slide','下一张')}">${icon('arrow',20)}</button>
              <span class="count mono"><b id="idx">01</b><span class="track"><i></i></span>0${C.series.length}</span>
            </div>
            <button id="hero-model" class="hero-model"></button>
          </div>
        </div>
      </section>
      <section class="wrap products area" id="products">
        <div class="toprow">${heading(t('Product portfolio','产品中心'),t('Our product range','产品系列'))}
          <button data-find class="link text-action">${icon('search',18)} ${t('Find a model','查找型号')} ${icon('arrow',18)}</button>
        </div>
        <div class="product-grid">
          ${C.series.map((p,i)=>`<button class="card" data-product="${i}">
            <span class="product-image"><img loading="lazy" src="${p.image}" alt="${loc(p.name)}" width="640" height="640"><span class="series mono">${series(p)}</span><span class="card-action">${icon('up',21)}</span></span>
            <span class="product-title">${loc(p.name)}</span>
            <span class="meta">${loc(p.material)} · ${loc(p.tag)}</span>
          </button>`).join('')}
        </div>
      </section>
      <section class="area soft" id="applications">
        <div class="wrap">
          ${heading(t('Applications','应用领域'),t('Start with the installation','按安装场景选型'))}
          <div class="app-grid">
          ${C.applications.map((a,i)=>`<div class="use">${icon(['factory','sun','town'][i],36)}<h3>${loc(a.name)}</h3><p>${loc(a.body)}</p><button data-product="${a.s}" class="link">${t('Explore','查看')} ${series(C.series[a.s])} ${icon('arrow',16)}</button></div>`).join('')}
          </div>
        </div>
      </section>
      <section class="wrap area custom" id="custom">
        <div>
          ${heading(t('OEM customization','OEM 定制服务'),t('From drawing<br>to delivery','从图纸到交货'))}
          <p>${t('Specify door cutouts, mounting details, private labels and export packaging. We coordinate each revision with our manufacturing partners in China.','从门板开孔、安装细节到贴牌和出口包装，我们与国内合作工厂一起核对每一次修改。')}</p>
          ${request(t('Discuss a project','洽谈定制项目'),'OEM','btn dark')}
        </div>
        <div class="steps">${C.steps.map(([name,desc],i)=>`<div class="step"><span class="mono">0${i+1}</span><div><h3>${loc(name)}</h3><p>${loc(desc)}</p></div></div>`).join('')}</div>
      </section>
      <section class="company" id="company">
        <img loading="lazy" src="${C.workshop}" alt="${t('Illustration of a partner sheet metal workshop','钣金合作车间示意图')}" width="960" height="750">
        <div class="bio">
          ${heading(t('About Vantrel','关于 Vantrel'),t('One contact for<br>your supply chain','从采购到交付，<br>由同一团队跟进'))}
          <p>${t('Vantrel Electric is an export and sourcing company based in China. We work with specialist factories to supply electrical enclosures and distribution boards for overseas distributors, panel builders and OEMs.','Vantrel 电气是一家位于中国的电气产品出口与采购服务企业。我们与专业工厂合作，为海外经销商、成套厂和设备制造商供应电气箱体与配电箱。')}</p>
          <p>${t('Our team brings drawings, supplier quotations, sample checks and shipping documents together in a single order file. When you reorder, we can start from the approved revision.','我们把图纸、工厂报价、样品验收和运输单据整理在同一份订单档案里。再次采购时，可以沿用已经确认的版本。')}</p>
          <a href="#resources" class="link">${t('Explore our resources','查看资料中心')} ${icon('arrow',17)}</a>
        </div>
      </section>
      <section class="wrap area resources" id="resources">
        ${heading(t('Resources','资料中心'),t('Buyer resources','采购资料'))}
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
    </main>
    <footer>
      <div class="wrap">
        <div class="footer-main">${logo()}<div class="footlinks"><a href="#products">${t('Products','产品中心')}</a>${links}</div>
          <a href="#home" aria-label="${t('Back to top','返回顶部')}" class="to-top">${icon('north')}</a>
        </div>
        <div class="footbase"><span>© ${new Date().getFullYear()} ${loc(C.company)}</span>
          ${C.preview?`<span>${t('Concept preview. Product imagery and specifications are illustrative.','网站预览版，产品图片及规格均为示例。')}</span>`:''}
          <button data-privacy>${t('Privacy','隐私说明')}</button>
        </div>
      </div>
    </footer>`;
  showSlide(0);
}
function showSlide(delta){
  current = (current + delta + C.series.length) % C.series.length;
  const p=C.series[current];
  $$('.scene').forEach((s,i)=>s.classList.toggle('active',i===current));
  $('#hero-copy').innerHTML=`<div class="slide-copy">${caption(t('Industrial power distribution','工业配电解决方案'))}<h1>${loc(p.headline)}<em>.</em></h1><p class="intro">${loc(p.lead)}</p></div>`;
  $('#hero-model').innerHTML=`<span><span class="model-code mono">${series(p)}</span><span class="model-name">${loc(p.name)}</span></span>${icon('up',20)}`;
  $('#hero-model').dataset.product=String(current);
  $('#idx').textContent=String(current+1).padStart(2,'0');
  $('.track i').style.transform='translateX('+100*current+'%)';
}

const allVariants = C.series.flatMap((p,i)=>p.variants.map(v=>({p,i,v})));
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
function product(i,selected='',fromFind=false){
  const p=C.series[i];
  selected=selected||p.variants[0][0];
  const rows=[[t('Material','材质'),loc(p.material)],[t('Finish','外观'),loc(p.finish)],[t('Application','应用'),loc(p.uses)],[t('Options','选配'),loc(p.options)]];
  openPanel(`<div class="detail-img"><img src="${p.image}" alt="${loc(p.name)}"></div>
    <div class="detail-text">
      ${caption(series(p))}<h2 id="dlg-title">${loc(p.name)}</h2>
      <p>${loc(p.intro)}</p>
      <dl>${rows.map(([l,v])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="model-row"><label class="model-lbl" for="model">${t('Model','产品型号')} &nbsp;/&nbsp; ${i===2?t('Layout','配置'):t('H × W × D','高 × 宽 × 深')}</label><button data-share class="link">${icon('copy',14)}<span aria-live="polite">${t('Copy link','复制链接')}</span></button></div>
      <select id="model">${p.variants.map(v=>`<option value="${v[0]}" ${v[0]===selected?'selected':''}>${v[0]}　 ${fmt(v)}</option>`).join('')}</select>
      <p class="small">${loc(p.include)}</p>
      <div class="dlg-actions">${request(t('Request a quote','询价'),selected)}
      ${fromFind?`<button data-find class="link">${icon('back',16)} ${t('All models','全部型号')}</button>`:cat('link')}</div>
    </div>`,'wide');
  const linkLabel=$('[data-share] span',panel);
  const shortLink=()=>{
    const url=new URL(location.href);
    url.search='';url.hash='';
    if(zh)url.searchParams.set('lang','zh');
    url.searchParams.set('model',$('#model').value);
    return url.href;
  };
  $('#model').onchange=e=>{
    $('[data-quote]',panel).dataset.quote=e.target.value;
    linkLabel.textContent=t('Copy link','复制链接');
  };
  $('[data-share]',panel).onclick=async()=>{
    const url=shortLink();
    try{await navigator.clipboard.writeText(url);linkLabel.textContent=t('Copied','链接已复制');}
    catch{window.prompt(t('Copy this product URL','复制以下产品链接'),url);}
  };
}
let lastFind='',lastSeries='*';
function finder(){
  openPanel(`${caption(t('Product selector','产品选型'))}<h2 id="dlg-title">${t('Find a model','查找型号')}</h2>
    <div class="search"><label>${icon('search')}<input aria-label="${t('Search models','搜索型号')}" placeholder="${t('Model, size or material','输入型号、尺寸或材质')}" type="search" id="query"></label>
    <select id="series" aria-label="${t('Product series','产品系列')}"><option value="*">${t('All series','全部系列')}</option>${C.series.map(p=>`<option value="${p.code}">${series(p)}</option>`).join('')}</select></div>
    <div class="results-head"><span>${t('Model','型号')}</span><span>${t('Product','产品')}</span><span>${t('H × W × D / Layout','高 × 宽 × 深 / 配置')}</span></div>
    <div id="results" aria-live="polite"></div>`,'finder');
  const draw=()=>{
    lastFind=$('#query').value;lastSeries=$('#series').value;
    const flat=s=>s.toLowerCase().replace(/[\s-]/g,'').replace(/(\d)[×x*](?=\d)/g,'$1×');
    const matches=allVariants.filter(({p,v})=>(lastSeries==='*'||lastSeries===p.code)&&[...v,...p.name,...p.material].some(field=>flat(field).includes(flat(lastFind))));
    $('#results').innerHTML=matches.map(({p,i,v})=>`<button class="result" data-product="${i}" data-id="${v[0]}"><b class="mono">${v[0]}</b><span>${loc(p.label)}</span><span>${fmt(v)}</span>${icon('up',16)}</button>`).join('')||`<div class="empty"><p>${t('No matching models. Try another size or request a custom enclosure.','未找到匹配的型号。请更改尺寸或提交定制需求。')}</p>${request(t('Custom inquiry','定制询价'),'OEM')}</div>`;
  };
  $('#query').value=lastFind;$('#series').value=lastSeries;draw();
  $('#query').oninput=draw;$('#series').onchange=draw;
  if(matchMedia('(min-width:800px)').matches)$('#query').focus({preventScroll:true});
}
function quote(id,editing=false){
  const docs=id==='DOC';
  const draftKey=id||'general';
  const inquiry = {...drafts.get(draftKey), ...sharedContact};
  const pick=t('Help me choose','需要协助选型');
  const head=docs?t('Request documentation','申请产品资料'):t('Request a quote','获取报价');
  const contact=t('Your name','姓名'), mail=t('Work email','工作邮箱'), destination=t('Destination country','目的国家或地区');
  const needs=t('Project details','项目要求');
  openPanel(`${caption(t('Project inquiry','采购需求'))}<h2 id="dlg-title">${head}</h2>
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
  </form>`,'quote');
  const form=$('#rfq');
  for(const [key,value] of Object.entries(inquiry))if(form.elements[key])form.elements[key].value=value;
  if(!editing && (!inquiry.model || (id && !docs)))form.elements.model.value=docs?'':id;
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
    openPanel(`${caption(t('Review','确认信息'))}<h2 id="dlg-title">${t('Your inquiry brief','询价单预览')}</h2>
      <p class="note">${C.email?t('Attach drawings in your email app before sending.','需要发送图纸时，请在邮件中添加附件。'):t('Ready to share. Nothing has been sent.','询价单已生成，尚未向任何人发送。')}</p><textarea id="brief" aria-label="${t('Inquiry text','询价单内容')}" rows="10" readonly></textarea>
      <div class="dlg-actions">${C.email?`<a class="btn" href="mailto:${C.email}?subject=${encodeURIComponent(head)}&body=${encodeURIComponent(lastText)}">${t('Open email app','打开邮箱')}${icon('up',16)}</a>`:''}
      <button class="${C.email?'link':'btn'}" data-copy>${icon('copy',17)}${t('Copy brief','复制')}</button>
      <button class="link" data-save>${icon('download',17)}${t('Download .txt','下载 .txt')}</button><button class="link" data-edit>${t('Edit','修改')}</button></div>
      <p id="status" role="status"></p>`,'quote');
    $('#brief').value=lastText;
    $('[data-edit]').onclick=()=>quote(id,true);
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
  if(!panel.open&&!e.target.closest('input,textarea,select')&&$('.hero').getBoundingClientRect().bottom>200){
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
    history.replaceState({},'',url);
    const ref=$$('main section').find(sec=>sec.getBoundingClientRect().bottom>120);
    const offset=ref?.getBoundingClientRect().top;
    render();
    if(ref?.id)window.scrollBy({top:document.getElementById(ref.id).getBoundingClientRect().top-offset,behavior:'instant'});
  }
  if('dir' in d)showSlide(+d.dir);
  if('product' in d)product(+d.product,d.id,Boolean(d.id));
  if('find' in d)finder();
  if('quote' in d)quote(d.quote);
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
render();
const route = new URL(location.href);
const match=allVariants.find(({v})=>v[0]===route.searchParams.get('model')?.toUpperCase());
if(match){
  current=match.i;showSlide(0);
  product(match.i,match.v[0]);
  panel.addEventListener('close',()=>{
    route.searchParams.delete('model');history.replaceState({},'',route);
  },{once:true});
}
if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}));
})();
