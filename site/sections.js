// Inner pages share the product data, locale and link helpers with the catalog.
'use strict';
window.VantrelSection = (page, {C,t,loc,icon,caption,series,cat,request,href,crumbs}) => {
  const trail = label => crumbs([[label]]);
  const link = (key, label) => `<a class="link" href="${href(key)}">${label} ${icon('arrow',18)}</a>`;
  const title = text => `<h1>${text}<em>.</em></h1>`;
  const twoDigits = n => String(n+1).padStart(2,'0');
  const checklist = rows => `<ul class="vi-list">${rows.map(val=>`<li>${icon('checked',17)}${val}</li>`).join('')}</ul>`;
  const columns = rows => `<div class="vi-columns">${rows.map(([heading,description],i)=>`
    <div><span class="mono">${twoDigits(i)}</span><h3>${heading}</h3><p>${description}</p></div>`).join('')}</div>`;

  function applications() {
    const name=t('Applications','应用领域');
    const active=document.querySelector('.vi-radio:checked')?.id || 'vi-install-0';
    const siteData=[
      [t('Machine control panels','设备控制柜'),[
        t('Clearance behind door-mounted switches','门板开关背后的可用空间'),
        t('Mounting plate dimensions and fixing points','安装板尺寸和固定位置'),
        t('Cable entry side and gland sizes','进线方向及电缆接头尺寸')]],
      [t('Pumps and process equipment','泵站及工艺设备'),[
        t('Exposure to rain, salt or cleaning agents','现场雨淋、盐雾及清洗剂接触情况'),
        t('Canopy, door seals and cable entry layout','顶盖、门封和进线孔布局'),
        t('Required tests for the finished enclosure','箱体加工后需满足的测试要求')]],
      [t('Lighting and local distribution','照明及末端配电'),[
        t('Single-line diagram and circuit schedule','单线图与回路表'),
        t('Device widths and spare module positions','元件宽度及预留模位'),
        t('Assembly scope and labelling language','装配范围和标签语言')]]
    ];
    const deck=C.applications.map((app,i)=>{
      const product=C.series[app.s];
      const [heading,facts]=siteData[app.s];
      return `<input class="vi-radio" type="radio" name="installation" id="vi-install-${i}" aria-controls="vi-case-${i}" ${active==='vi-install-'+i?'checked':''}>
        <label for="vi-install-${i}">${icon(['factory','sun','town'][app.s],23)}${loc(app.name)}</label>
        <article id="vi-case-${i}" aria-labelledby="vi-head-${i}">
          <div class="vi-case">
            <img src="${product.hero}" alt="${loc(product.name)}">
            <div>
              ${caption(series(product))}<h2 id="vi-head-${i}">${heading}</h2>
              <p>${loc(app.body)}</p>
              <a class="btn" href="${href(product.code.toLowerCase())}">${t('Explore','查看')} ${series(product)} ${icon('arrow',18)}</a>
            </div>
          </div>
          <div class="vi-case-info">
            <div>${caption(t('Project checklist','项目清单'))}<h3>${t('What to include','选型前请准备')}</h3></div>
            ${checklist(facts)}
          </div>
        </article>`;
    }).join('');
    return `${trail(name)}
      <div class="vi vi-applications">
        <div class="wrap">
          <div class="vi-heading">${title(name)}<p>${t('Choose an installation to see a suitable product family and the details to bring to a design review.','选择安装场景，查看适配的产品系列和设计评审前需要准备的资料。')}</p></div>
          <div class="vi-deck" role="radiogroup" aria-label="${t('Installation type','安装场景')}">${deck}</div>
        </div>
        <div class="soft">
          <div class="wrap vi-end">
            <div><h2>${t('A different installation?','有其他安装要求？')}</h2><p>${t('Describe the space, equipment and site conditions so we can review a custom layout.','介绍安装空间、设备及现场环境，方便我们评估定制方案。')}</p></div>
            <a class="btn dark" href="${href('customization')}">${t('OEM customization','了解 OEM 定制')} ${icon('arrow',19)}</a>
          </div>
        </div>
      </div>`;
  }

  // An illustrative three-quarter view. The numbered leaders match the scope list.
  function drawing() {
    return `<figure class="vi-drawing">
      <svg role="img" aria-label="${t('Concept drawing with enclosure, door controls and cable entries marked','箱体、门板操作件和进线孔位置示意图')}" viewBox="0 0 560 400" fill="none" stroke-linejoin="round">
        <g stroke="#7e929e" stroke-width="1" opacity=".7" stroke-dasharray="4 4">
          <path d="M141 94 63 78M141 326 62 310M141 326v38m203-75v37m80-98v46M424 63V30M344 126V93"/>
          <path d="M91 84v232M141 352l203-37 80-58" stroke-dasharray="none"/>
        </g>
        <g stroke="#c9d6de" stroke-width="1.4">
          <path d="m141 94 80-46 203 15-80 63Z" fill="#394b56"/>
          <path d="m344 126 80-63v188l-80 61Z" fill="#192831"/>
          <path d="m141 94 203 32v186l-203 14Z" fill="#293942"/>
          <path d="m150 104 184 28v173l-184 12Z" fill="#1e2c35"/>
          <path d="m157 112 171 26v161l-171 11Z" stroke="#667b88" stroke-dasharray="4 4"/>
          <path d="M145 124v31l8 1v-31Zm0 144v30h8v-30Z" fill="#607380"/>
          <path d="m308 194 10 1v39h-10Z" fill="#10202b"/>
          <path d="M315 202v22" stroke="#6f8c9e"/>
          <path d="m194 152 80 9v43l-80-4Z" fill="#15242e"/>
          <path d="m199 158 70 8v32l-70-3Z" stroke="#7e929e"/>
          ${[203,233,263].map((x,i)=>`<ellipse cx="${x}" cy="${227+i}" rx="7" ry="8"/>`).join('')}
          ${[363,381,399].map((x,i)=>`<ellipse cx="${x}" cy="${266-i*14}" rx="5" ry="8" transform="rotate(16 ${x} ${266-i*14})"/>`).join('')}
        </g>
        <g stroke="#ff7a3d" stroke-width="1.5">
          <path d="M380 132l48-45h47M194 177l-52-32H78M401 238l43 42h33"/>
          <g fill="#ff7a3d">${[[380,132],[194,177],[401,238]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>
        </g>
        <g fill="#ff874e" font-family="monospace" font-weight="600" font-size="18">
          <text x="483" y="93">01</text><text x="48" y="151">02</text><text x="485" y="286">03</text>
        </g>
      </svg>
      <figcaption class="mono"><span>${t('Concept drawing','结构示意图')}</span><span>${t('Not to scale','非等比例')}</span></figcaption>
    </figure>`;
  }

  function customization() {
    const name=t('Customization','定制服务');
    const scope=[
      [t('Housing & finish','箱体及表面'),t('Mark the outside dimensions, steel grade, sheet thickness and finish. Include a color reference or a sample if the enclosure must match existing equipment.','标明外形尺寸、钢材牌号、板厚和表面工艺。需要与现有设备同色时，请提供色号或样板。')],
      [t('Door layout','门板布局'),t('Send the cutout drawing for the display, buttons and lock. Show the hinge side and the location of any private label or rating plate.','提供显示屏、按钮和锁具的开孔图，标明合页方向、品牌标识和铭牌位置。')],
      [t('Cable entries','电缆进线'),t('Specify hole sizes and center positions from a common edge. Indicate whether you need a removable gland plate, plugs or cable glands.','从同一基准边标注孔径与孔中心位置，并注明是否需要可拆进线板、堵头和电缆接头。')]
    ];
    return `${trail(name)}
      <div class="vi vi-oem">
        <div class="wrap vi-draft">
          <div>${caption(t('OEM customization','OEM 定制服务'))}
            ${title(t('Built to your<br>drawing','按图定制'))}
            <p>${t('Start with a standard enclosure or send a sketch. We review fabrication details with the factory and agree on a sample before production.','从标准箱体开始改型，也可以提供草图。我们与工厂逐项核对加工细节，在量产前与你确认样品。')}</p>
            ${request(t('Start an OEM inquiry','发起定制询价'),'OEM','btn')}
          </div>
          ${drawing()}
        </div>
        <section class="wrap vi-scope"><h2>${t('What can be customized?','哪些部分可以定制？')}</h2>${columns(scope)}</section>
        <div class="soft"><section class="wrap vi-process">
          <div>${caption(t('Production process','生产流程'))}<h2>${t('From sample to shipment','从打样到出货')}</h2>
            <p>${t('For assembled boards, include a single-line diagram and device list. Note which components you will supply and which the factory should source.','成套箱还需要单线图及元件清单。请注明哪些器件由你提供，哪些需要工厂采购。')}</p>
            ${link('resources',t('View the buying guide','查看采购指南'))}
          </div>
          <div>${C.steps.map(([name,desc],i)=>`<div class="step"><span class="mono">${twoDigits(i)}</span><div><h3>${loc(name)}</h3><p>${loc(desc)}</p></div></div>`).join('')}</div>
        </section></div>
      </div>`;
  }

  function about() {
    const name=t('About us','关于我们');
    const roles=[
      [t('Distributors','电气经销商'),t('Compare sizes across product families and agree on carton labels, packing quantities and reorder codes for your stock list.','比对不同系列的尺寸，按备货清单确认外箱标签、装箱数量和复购编码。')],
      [t('Panel builders','成套厂'),t('Review enclosure depth, fixing points and cable entries against your panel layout before requesting a sample.','打样前，结合柜内布局图核对箱体深度、固定位置和电缆进线方案。')],
      [t('Equipment manufacturers','设备制造商'),t('Keep cutouts, hardware, color and branding tied to a drawing revision so repeat orders match your equipment.','把开孔、五金、颜色和品牌标识记录在同一版图纸上，让后续交付与设备保持一致。')]
    ];
    const records=[
      [t('Specification','规格确认'),t('Model, material, drawing revision and the scope of assembly.','型号、材质、图纸版本和装配范围。')],
      [t('Sample review','样品评审'),t('Inspection points, photographs and changes agreed before the next run.','检验要点、实拍照片和下次生产前需要落实的改动。')],
      [t('Delivery records','交货记录'),t('Packing list, carton marks and shipping documents for the agreed destination.','根据交货地点核对装箱单、外箱唛头及运输文件。')]
    ];
    return `${trail(name)}
      <div class="vi vi-about">
        <section class="vi-studio">
          <div class="wrap">
            <div>${caption(name)}
              ${title(loc(C.company))}
              <p>${t('We are a China-based export and sourcing team for electrical enclosures and distribution boards. We bring buyers and specialist factories together, from the first drawing to the next order.','我们是一支位于中国的电气箱体和配电箱出口采购团队。从最初的图纸沟通到后续补单，我们负责协调海外采购方与专业工厂。')}</p>
              ${link('products',t('Explore the range','浏览产品系列'))}
            </div>
            <figure><img src="${C.workshop}" width="900" height="600" alt="${t('Electrical enclosures in a sheet metal workshop','钣金车间内的电气箱体')}">
              ${C.preview?`<figcaption>${t('Workshop illustration','车间示意图')}</figcaption>`:''}
            </figure>
          </div>
        </section>
        <section class="wrap vi-scope"><h2>${t('Who we work with','我们服务的客户')}</h2>${columns(roles)}</section>
        <section class="soft"><div class="wrap vi-process">
          <div>${caption(t('Order coordination','订单管理'))}<h2>${t('One file for each order','一单一档')}</h2>
            <p>${t('When you reorder, we can start with the approved specification and review only what has changed.','再次采购时，可沿用已确认的规格，重点复核有变化的部分。')}</p>
            ${link('customization',t('See our OEM process','了解定制流程'))}
          </div>
          <div>${records.map(([key,val])=>`<div class="step">${icon('doc',20)}<div><h3>${key}</h3><p>${val}</p></div></div>`).join('')}</div>
        </div></section>
      </div>`;
  }

  function resources() {
    const name=t('Resources','资料中心');
    const previous=document.querySelectorAll('.vi-faq details');
    const faqs=[
      [t('Which dimensions should I compare?','空箱尺寸应该怎么比较？'),t('The catalog gives external height × width × depth in millimeters. On the drawing, check the usable space between the mounting plate and door hardware, plus room for cables and ventilation.','目录按高 × 宽 × 深列出外形尺寸，单位为毫米。请在图纸上核对安装板与门内五金之间的可用空间，并为走线和通风留出余量。'),'products',t('Compare models','比较型号')],
      [t('What is included with a distribution board?','配电箱包含哪些元件？'),t('The module count describes available space. The device list and approved drawing define which components are fitted and wired. Share your circuit schedule and any spare ways you need.','模位数表示可用的安装空间。实际安装和接线的元件以清单及确认图纸为准，请提供回路表和需要的预留位。'),C.series[2].code.toLowerCase(),t('View distribution boards','查看模数化配电箱')],
      [t('How can I request a drawing or a report?','如何申请图纸或检测报告？'),t('Include the exact model, destination, required standard and intended use. We review which documents cover that configuration. A device certificate alone cannot establish conformity of the complete board.','请注明准确型号、目的地、所需标准和用途。我们会核对文件覆盖的具体配置，单凭元件证书无法证明整箱符合要求。'),'DOC',t('Request documents','申请产品资料')],
      [t('What should I prepare for a custom order?','定制订单需要准备哪些资料？'),t('Have a sketch ready with dimensions, material, finish and cutout positions. Include quantity, delivery city, inspection requirements and the drawing revision everyone should use.','准备标有尺寸、材质、表面处理及开孔位置的草图，注明数量、交货城市、验收要求和本次使用的图纸版本。'),'customization',t('Review customization options','查看定制选项')],
      [t('How can I compare sample and freight costs?','如何比较样品和运费？'),t('Use one drawing revision and the same quantities for each quote. Ask for sample, tooling and transport costs separately. Give the receiving postcode or port, delivery terms and any nominated forwarder.','各次报价使用同一图纸版本和数量。请分别列出样品、工装和运输费用，注明收货邮编或目的港、交货条款及指定货代。'),'quote',t('Request a quote','获取报价')]
    ];
    return `${trail(name)}
      <div class="vi vi-resources">
        <div class="wrap vi-shelf">
          <div>${caption(t('Downloads & support','下载与支持'))}
            ${title(t('Buyer resources','采购资料中心'))}
            <p>${t('Compare enclosure sizes, materials and distribution board layouts in our English catalog. Each series includes a model table and notes for your quotation.','英文目录收录箱体尺寸、材质和模数化配电箱布局。每个系列均附型号对照表和询价说明。')}</p>
            <div class="vi-actions">${cat('btn')}<a class="link" href="${C.catalog}">${t('View PDF','在线查看 PDF')} ${icon('up',17)}</a></div>
          </div>
          <a href="${C.catalog}" class="vi-book" aria-label="${t('Open the English catalog','打开英文目录')}">
            <span class="vi-cover" aria-hidden="true">
              <span><img src="assets/mark.svg" alt=""> ${C.brand.toUpperCase()} <small>ELECTRIC</small></span>
              <strong>Electrical enclosures<br>&amp; distribution boards</strong>
              <img src="${C.series[0].hero}" alt="">
              ${C.series.map((p,i)=>`<span><b>${p.code} Series</b>${p.name[0]}<b>${twoDigits(i+1)}</b></span>`).join('')}
            </span>
            <span class="mono">PDF &nbsp;/&nbsp; EN</span>${icon('up',23)}
          </a>
        </div>
        <section class="wrap vi-process vi-faq">
          <div>${caption(t('Buying guide','采购指南'))}<h2>${t('Before you order','下单前须知')}</h2>
            <p>${t('Need a specific drawing, test report or approval document? Include the model and your destination market.','需要特定图纸、测试报告或批准文件时，请注明型号和目标市场。')}</p>
            ${request(t('Request documents','申请产品资料'),'DOC','btn dark')}
          </div>
          <div class="resource-list">${faqs.map(([q,a,dest,label],i)=>`<details ${(previous[i]?.open ?? i===0)?'open':''}><summary>${q}${icon('plus',23)}</summary><div><p>${a}</p>${dest==='DOC'?request(label,dest,'link'):link(dest,label)}</div></details>`).join('')}</div>
        </section>
      </div>`;
  }
  return ({applications,customization,about,resources})[page]();
};
