// Public information only. Never put a password or mail-service credential here.
// [English, 简体中文]. Dimensions are H × W × D in mm.
window.VANTREL = {
  brand: 'Vantrel',
  company: ['Vantrel Electric', 'Vantrel 电气'],
  email: '', // Add the verified sales mailbox to enable mailto. No data is submitted to a server.
  preview: true,
  publicBase: 'https://webgl-demo.click/vantrel/', // Used when sharing from a local file.
  catalog: 'downloads/vantrel-catalog.pdf',
  workshop: 'assets/plant.webp',
  series: [
    {
      code:'VE', image:'assets/steel.webp', hero:'assets/hero.webp',
      name:['Wall-mounted steel enclosures','壁挂式钢制配电箱'],
      label:['Steel enclosures','钢制配电箱'],
      headline:['Electrical<br>Enclosures','工业电气箱体'],
      lead:['Steel enclosures and distribution boards for panel builders, equipment manufacturers and electrical distributors.','为成套厂、设备制造商和电气经销商供应钢制箱体与配电箱，支持按图定制。'],
      tag:['Wall mount','壁挂式'], material:['Powder-coated mild steel','冷轧钢板，表面喷粉'],
      finish:['Light gray, RAL 7035','浅灰色 RAL 7035'],
      intro:['A powder-coated steel housing for machine controls and building services. Choose a reference size, then specify door cutouts and cable entries to match your drawings.','适用于设备控制和楼宇配电项目的钢制空箱。选定外形尺寸后，可按图纸确认门板开孔和进线位置。'],
      uses:['Machine controls, building services','设备控制、楼宇配电'],
      options:['Mounting plate, gland plate, door cutouts and custom colors','安装板、进线板、门板开孔和定制颜色'],
      include:['Empty enclosure. Electrical components are specified separately.','空箱供货。内部电气元件需另行确认。'],
      variants:[['VE-43','400 × 300 × 200 mm'],['VE-64','600 × 400 × 250 mm'],['VE-86','800 × 600 × 300 mm']]
    },
    {
      code:'VX',image:'assets/inox.webp',hero:'assets/steel-hero.webp',
      name:['Stainless steel enclosures','不锈钢配电箱'],
      label:['Stainless steel','不锈钢箱体'],
      headline:['Stainless Steel<br>Enclosures','不锈钢电气箱体'],
      lead:['Choose a brushed steel grade, door layout and mounting arrangement for your installation environment.','根据现场环境选择拉丝不锈钢材质、门板布局和安装方式。'],
      tag:['Brushed finish','拉丝表面'],material:['Stainless steel 304 or 316L','304 或 316L 不锈钢'],
      finish:['Brushed stainless steel','不锈钢拉丝'],
      intro:['Specify the enclosure by installation site. We review the steel grade, surface finish, roof and entry points with your team before drawing approval.','按安装环境选型，在图纸确认前核对钢材牌号、表面处理、顶盖和进线位置。'],
      uses:['Process equipment, outdoor installations','工艺设备、户外安装'],
      options:['Sloped roof, locking hardware, mounting brackets and cable entries','斜顶、防护锁具、安装支架和电缆进线孔'],
      include:['Empty enclosure. Confirm exposure and sealing requirements for each location.','空箱供货。请按使用环境确认密封和耐腐蚀要求。'],
      variants:[['VX-33','300 × 300 × 150 mm'],['VX-54','500 × 400 × 200 mm'],['VX-65','600 × 500 × 250 mm']]
    },
    {
      code:'VD',image:'assets/board.webp',hero:'assets/board-hero.webp',
      name:['Modular distribution boards','模数化配电箱'],
      label:['Distribution boards','配电箱总成'],
      headline:['Distribution<br>Boards','模数化配电箱'],
      lead:['Surface-mounted boards with modular layouts. Specify the number of circuits, preferred components and spares.','明装配电箱支持模块化布局，按回路数量、元件选型及预留位配置。'],
      tag:['12–36 modules','12–36 模位'],material:['Coated steel with a smoked cover','喷涂钢板及烟色透明面盖'],
      finish:['White, surface-mounted','白色明装'],
      intro:['Plan a distribution board around your circuit schedule. Select the module count and share a single-line diagram so component ratings and the assembly scope can be reviewed.','根据回路清单规划配电箱。请选择模位数并提供单线图，便于核对元件额定参数和装配范围。'],
      uses:['Commercial fit-outs, local power distribution','商业装修、末端配电'],
      options:['Circuit labels, spare ways, device selection and wiring to drawing','回路标签、预留位、元件选型和按图接线'],
      include:['Components shown are illustrative. The approved bill of materials defines the final assembly.','所示元件仅供参考，实际配置以确认的物料清单为准。'],
      variants:[['VD-12','1 row / 12 modules','1 排 / 12 模位'],['VD-24','2 rows / 24 modules','2 排 / 24 模位'],['VD-36','3 rows / 36 modules','3 排 / 36 模位']]
    }
  ],
  applications:[
    {s:0, name:['Industrial automation','工业自动化'],body:['For a machine control panel, begin with the mounting plate and deepest component. Share the terminal layout, door controls and cable entry side so that internal clearances can be reviewed.','为设备控制面板选箱时，先确认安装板和最深元件，再核对端子排布局、门板操作件与进线侧，留足内部空间。']},
    {s:1, name:['Outdoor & process equipment','户外及工艺设备'],body:['For pump stations or exposed service areas, identify rain, salt, cleaning agents and the mounting surface. Review the steel grade, canopy and seals against those conditions.','泵站或露天设施要说明雨水、盐雾、清洁剂和安装面情况，再核对钢材牌号、遮雨顶盖和密封方案。']},
    {s:2, name:['Commercial buildings','商业建筑'],body:['For lighting and local distribution, send the circuit schedule, incoming supply, spare capacity and preferred devices. Check the final board layout against the project specification.','照明和末端配电项目请提供回路表、进线条件、备用容量和元件偏好，并按项目规范核对整箱布置。']}
  ],
  steps:[
    [['Review the brief','核对需求'],['Start with a sketch, quantity and destination. We flag missing dimensions and any required approval documents.','从草图、数量和目的地开始，确认待补的尺寸与合规文件。']],
    [['Approve the drawing','确认图纸'],['Check mounting points, cutouts, hardware, finish and branding on one revision before ordering a sample.','在打样前，统一图纸版本，确认安装点、开孔、五金、表面处理和标识。']],
    [['Confirm the sample','样品验收'],['Agree on inspection points, sample changes and packaging before releasing the production order.','双方确认样品修改、检验项目和包装方案后再安排量产。']],
    [['Prepare for dispatch','安排出货'],['Review inspection records, carton marks and shipment documents against the approved order.','对照已确认的订单核对检验记录、外箱唛头和运输文件。']]
  ]
};
