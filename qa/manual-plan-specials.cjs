/* 28 chapters of base rules (8) × 2, note expansions (11) × 2 and policies (9) × 2 real-game screenshots each. */
'use strict';
module.exports=[
// ===== 基础牌规 =====
{key:'base:plain',shots:[
 {file:'rule-base-plain-1.jpg',title:'纯净议事：手牌下方直接显示有效点数',
  caption:'第一轮你执红。纯净议事没有额外效果，四张手牌下方标出每张牌的有效颜色与点数：红桃、方块计红组，黑桃、梅花计黑组，与你最终把它打给哪一方无关。',
  notes:['双方议点与当前红黑身份；第一轮你执红，之后每轮互换。','条件串显示「纯净议事」，没有扩展与方针。','四张手牌的有效颜色和点数：红 9、黑 8、黑 1、红 4；已选 ♥9。','确认扣牌；随后对席暗扣，再一起翻开比较红黑均点。'],
  setup:(H)=>{const s=H.roundsClassic({}, {r:1});Object.assign(s,{r:1,red:0,score:[0,0],phase:'commit',turn:0,base:'plain',evt:{},sel:[H.C.h(9)],seen:[[],[]],queue:[],sp:'',lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(9),H.C.s(8),H.C.c(1),H.C.d(4)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.scores',label:'议点与红黑身份'},{sel:'.panel > div.hint',label:'规则：纯净议事'},{sel:'.hand',label:'四张牌的有效颜色与点数'},{sel:'.hand .pc.select',label:'已选 ♥9（红 9）'},{sel:'[data-a="ok"]',label:'扣牌确认'}]},
 {file:'rule-base-plain-2.jpg',title:'亮牌：红 3 对黑 7，奇数王翻转后红胜',
  caption:'你执红亮出 ♥5 与大王，对席亮出 ♠6、♣7。红组 (5+0)÷2 向上取整为 3，黑组 (6+7)÷2 为 7；全场恰有一张王（奇数），胜负翻转，红方反而拿下这一手。',
  notes:['双方亮出的全部牌合并分色，不按席位分开计算。','红 3、黑 7，红方点数本较低。','裁定栏显示「王牌翻转」：奇数王把黑胜翻成红胜；平局不会被翻。','胜方 +1 议点；平局则双方各 +1。','确认结算并补牌进入下一轮。'],
  setup:(H)=>{const s=H.roundsClassic({}, {r:2});Object.assign(s,{r:2,red:1,phase:'commit',turn:0,evt:{},base:'plain',score:[0,0],pile:deck().slice(0,28),bin:[],seen:[[],[]],h:[[H.C.h(4),H.C.c(10),H.C.d(3),H.C.c(2)],[H.C.s(7),H.C.h(3),H.C.s(5),H.C.c(3)]]});H.classicResult(s,[H.C.h(5),H.C.big],[H.C.s(6),H.C.c(7)],{red:0,score:[1,0]});H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'♥5 大王 ／ ♠6 ♣7 合并分色'},{sel:'.verdict',label:'红 3 · 黑 7 · 王牌翻转 → 红胜'},{sel:'.scores .score',idx:0,label:'胜方 +1 议点'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'base:court',shots:[
 {file:'rule-base-court-1.jpg',title:'除尊：J、Q、K 全部当作同色的 0 点王',
  caption:'第二轮你执黑，基础牌规为除尊。手里的 ♥K、♦Q、♠J 都不再算 11、12、13，而是保留原花色与原颜色的 0 点王；大小王也仍是 0 点王。',
  notes:['当前规则串：除尊 ＋ 纯净议事。','四张手牌的有效点数：♥K、♦Q 都是红 0 王，♠J 是黑 0 王，♣5 仍是黑 5。','花牌保留红黑归属，会拉低所在颜色的均点，同时计入王的总数。','确认扣牌；这些牌不会变成无色硬币。'],
  setup:(H)=>{const s=H.roundsClassic({base:'court'}, {r:2});Object.assign(s,{r:2,red:1,score:[0,0],phase:'commit',turn:0,base:'court',evt:{},sel:[H.C.h(13)],seen:[[],[]],queue:[],sp:'',lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(13),H.C.d(12),H.C.s(11),H.C.c(5)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.scores',label:'议点与红黑身份'},{sel:'.panel > div.hint',label:'规则：除尊'},{sel:'.hand',label:'花牌下方都标成 0 王'},{sel:'.hand .pc.select',label:'已选 ♥K：红 0 王'},{sel:'[data-a="ok"]',label:'扣牌确认'}]},
 {file:'rule-base-court-2.jpg',title:'除尊亮牌：♥K 算王，均点下降又触发翻转',
  caption:'你执红亮出 ♥K 与 ♦8，对席亮出 ♠5。♥K 现在既是 0 点红牌又是王：红均点 (0+8)÷2=4，黑均点 5；原本黑胜，但全场 1 张王是奇数，翻转为红胜。',
  notes:['♥K 计入红组张数并作 0 点，红组成为 4。','黑组 ♠5 单独成组，均点为 5。','均点比较黑方较高，但 ♥K 作为王使王数为奇数，裁定栏显示「王牌翻转」→ 红胜。','红方 +1 议点。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({base:'court'}, {r:1});Object.assign(s,{r:1,red:0,phase:'commit',turn:0,evt:{},base:'court',score:[0,0],pile:deck().slice(0,28),bin:[],seen:[[],[]],h:[[H.C.h(6),H.C.c(10),H.C.d(3),H.C.c(2)],[H.C.s(7),H.C.h(3),H.C.s(5),H.C.c(3)]]});H.classicResult(s,[H.C.h(13),H.C.d(8)],[H.C.s(5)],{red:0,score:[1,0]});H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'♥K ♦8 ／ ♠5'},{sel:'.verdict',label:'红 4 · 黑 5 · 王牌翻转 → 红胜'},{sel:'.scores .score',idx:0,label:'胜方 +1 议点'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'base:pass',shots:[
 {file:'rule-base-pass-1.jpg',title:'空覆：启用后不选手牌，直接确认',
  caption:'第一轮你执红，基础牌规为空覆。每席整局有 3 次额度：点「空 ×3」按钮后不需要也不能再选手牌，按钮亮起，确认按钮变成「空覆」，确认即消耗 1 次额度。',
  notes:['条件串显示「空覆」。','已启用空覆：「空 ×3」按钮高亮，本手不再选普通牌。','你的四张手牌原样保留，不会进入本次弃牌。','确认按钮变成「空覆」；确认后留给对席扣牌。'],
  setup:(H)=>{const s=H.roundsClassic({base:'pass'}, {r:1});Object.assign(s,{r:1,red:0,score:[0,0],phase:'commit',turn:0,base:'pass',evt:{},sel:[],sp:'pass',uses:[3,2],seen:[[],[]],queue:[],lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(9),H.C.s(8),H.C.c(1),H.C.d(4)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',label:'规则：空覆'},{sel:'[data-a="special"]',label:'「空 ×3」：已启用，本手用 1 次'},{sel:'.hand',label:'本手不选手牌，四张保留'},{sel:'[data-a="ok"]',label:'确认空覆'}]},
 {file:'rule-base-pass-2.jpg',title:'单方空覆：按对席的 ♥9 结算，红色仍胜',
  caption:'你执红并空覆，对席只亮出一张 ♥9。空覆不等于认输：所有亮牌只有红色的 ♥9，单色直接由红方胜出，你作为红席仍得 1 议点。',
  notes:['你这一手为空覆，没有牌进入红黑分组。','对席亮出的 ♥9 成为全场唯一一张牌。','红 9、黑无牌：单色先判红胜，没有王需要翻转。','你（红席）+1 议点；对席正常补牌，你的空覆额度少 1。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({base:'pass'}, {r:1});Object.assign(s,{r:1,red:0,phase:'commit',turn:0,evt:{},base:'pass',score:[0,0],uses:[2,3],pile:deck().slice(0,28),bin:[],seen:[[],[]],h:[[H.C.h(9),H.C.s(8),H.C.c(1),H.C.d(4)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.classicResult(s,[],[H.C.h(9)],{red:0,score:[1,0],lines:['摊牌　空覆 ／ ♥9　红 9 · 黑 0　你胜']});H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'你：空覆 ／ 对席：♥9'},{sel:'.verdict',label:'红 9 · 黑无牌 → 红胜'},{sel:'.scores .score',idx:0,label:'空覆的红席仍 +1 议点'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'base:snatch',shots:[
 {file:'rule-base-snatch-1.jpg',title:'同夺触发：♥3 与 ♥K 跨席同花色',
  caption:'第二轮你执黑，DeepSeek 执红。你亮出 ♥3，对席亮出 ♥K。两张牌点数不同，但同为红桃（红桃与方块都计入红组），跨席出现同花色，满足同夺条件：本轮结算后双方剩余手牌全部弃掉，再尝试补到 4 张。',
  notes:['你打出的 ♥3 与对席的 ♥K：分属两席、同为红桃，两张都计入红组。','红组 (3+13)÷2=8，黑组无牌：单色红胜，执红的 DeepSeek 拿下这一手。','同夺看的是跨席同花色或同有效点数；同一席自己出两张同花色不算。','确认后进入弃牌与补牌：若有人补不满 4 张，将交换议点并终局。'],
  setup:(H)=>{const s=H.roundsClassic({base:'snatch'}, {r:2});Object.assign(s,{r:2,red:1,phase:'commit',turn:0,evt:{},base:'snatch',score:[7,3],pile:deck().slice(0,2),bin:[],seen:[[],[]],h:[[H.C.h(3),H.C.s(8),H.C.d(6)],[H.C.h(13),H.C.c(10),H.C.c(7)]],queue:[]});H.classicResult(s,[H.C.h(3)],[H.C.h(13)],{red:1,score:[7,4],lines:['摊牌　♥3 ／ ♥K　红 8 · 黑 0　DeepSeek胜','DeepSeek · 胜出 +1']});s.snatch=true;H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'♥3 ／ ♥K：跨席同为红桃'},{sel:'.verdict',label:'全红：红 8 胜出，无翻王'},{sel:'.scores',label:'本手后议点 7 ∶ 4'},{sel:'[data-a="next"]',label:'确认后处理同夺弃牌与补牌'}]},
 {file:'rule-base-snatch-2.jpg',h:1000,title:'同夺未补足：交换累计议点后终局',
  caption:'同夺清空双方余牌后，牌堆已空，补不满每人 4 张。终局按规则交换累计议点：这一手 DeepSeek 以红 8 胜出后是 7 ∶ 4，交换后你 4、DeepSeek 7，DeepSeek 胜出。',
  notes:['终局原因写明「同夺未补足，互换议点」。','交换后的议点：你 4 ∶ 7，对席领先。','本手亮牌仍是 ♥3 对 ♥K：两张都是红牌，合为一组红 8；同夺看的是亮牌之间是否同花色或同点数。','终局按钮：同规则再来 / 换玩法 / 回大厅。'],
  setup:(H)=>{const s=H.roundsClassic({base:'snatch'}, {r:2});Object.assign(s,{r:2,red:1,phase:'commit',turn:0,evt:{},base:'snatch',pile:[],bin:[],seen:[[],[]],h:[[],[]],queue:[]});H.classicResult(s,[H.C.h(3)],[H.C.h(13)],{red:1,score:[4,7],phase:'done',lines:['摊牌　♥3 ／ ♥K　红 8 · 黑 0　DeepSeek胜','DeepSeek · 胜出 +1']});s.snatch=true;s.over={headline:'DeepSeek胜出',detail:'同夺未补足，互换议点　议点 4 ∶ 7'};H.show(s);return s.phase;},
  ann:[{sel:'.endcap',label:'终局：同夺未补足'},{sel:'.endcap p',label:'互换议点后 4 ∶ 7'},{sel:'.scores',label:'交换后的累计议点'},{sel:'.flipin .row',label:'♥3 ／ ♥K 触发同夺'}]}
]}
,
{key:'base:die',shots:[
 {file:'rule-base-die-1.jpg',title:'引骰：骰子占一个牌位，可与 1 张手牌同出',
  caption:'第一轮你执红，基础牌规为引骰。点「引 ×3」消耗 1 次额度后，本手最多再选 1 张普通牌：骰子本身占一个出牌位置，总数仍不超过两项。',
  notes:['条件串显示「引骰」。','「引 ×3」已启用；每席每局 3 次，本手最多引骰一次。','你选了 ♥9，连同骰子合计 2 个牌位；确认按钮显示「扣牌 · 2 张」。','骰子不从手牌拿走实体牌，只临时加入本轮均点。'],
  setup:(H)=>{const s=H.roundsClassic({base:'die'}, {r:1});Object.assign(s,{r:1,red:0,score:[0,0],phase:'commit',turn:0,base:'die',evt:{},sel:[H.C.h(9)],sp:'die',uses:[3,2],seen:[[],[]],queue:[],lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(9),H.C.s(8),H.C.c(1),H.C.d(4)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',label:'规则：引骰'},{sel:'[data-a="special"]',label:'「引 ×3」：已启用'},{sel:'.hand .pc.select',label:'已选 ♥9，还能再带这 1 张'},{sel:'[data-a="ok"]',label:'确认：骰子 + ♥9 共 2 项'}]},
 {file:'rule-base-die-2.jpg',title:'引骰亮牌：3·2·5 掷出红色 ♦ 10 点',
  caption:'你引骰掷出 3、2、5：第一掷奇数定红，第二掷偶数定方块，第三掷 5 乘 2 得 10 点，于是加入一枚红色 ♦10 的骰子；再配 ♥7，红均点 (10+7)÷2=9 胜黑 7。',
  notes:['你的亮牌区同时显示骰子与手牌：骰子不是实体牌，没有牌面。','骰子读作「骰 3·2·5 → ♦10」，按红色 10 点计入红组，且不是王。','红组 10、7 均点 9；黑组 ♠6、♣8 均点 7，红方胜。','胜方 +1 议点。','确认结算并补牌。'],
  setup:(H)=>{const s=H.roundsClassic({base:'die'}, {r:1});Object.assign(s,{r:1,red:0,phase:'commit',turn:0,evt:{},base:'die',score:[0,0],uses:[2,3],pile:deck().slice(0,28),bin:[],seen:[[],[]],h:[[H.C.s(3),H.C.d(2),H.C.c(4),H.C.c(9)],[H.C.h(7),H.C.h(4),H.C.d(5),H.C.c(3)]]});H.classicResult(s,[{side:0,pt:10,name:'骰 3·2·5 → ♦10'},H.C.h(7)],[H.C.s(6),H.C.c(8)],{red:0,score:[1,0],lines:['摊牌　骰 3·2·5 → ♦10 ♥7 ／ ♠6 ♣8　红 9 · 黑 7　你胜','你 · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'骰子 + ♥7 ／ ♠6 ♣8'},{sel:'.flipin .row > div:first-child',label:'骰子按红色 ♦10 计入均点'},{sel:'.verdict',label:'红 9 > 黑 7，红胜'},{sel:'.scores .score',idx:0,label:'胜方 +1 议点'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'base:coin',shots:[
 {file:'rule-base-coin-1.jpg',title:'转币：硬币占一个牌位，配 0 或 1 张手牌',
  caption:'第二轮你执黑，基础牌规为转币。点「转 ×3」启用后本手消耗 1 次额度，最多再选 1 张普通手牌：硬币占一个出牌位置，会数进王的总数，但不属于红黑任何一组。',
  notes:['条件串显示「转币」。','「转 ×3」已启用；每手最多一枚，每席每局 3 次。','你选了 ♥K，与硬币合计 2 项；确认按钮显示「扣牌 · 2 张」。','硬币不从手牌移走实体牌，只在本轮均点与翻王时生效。'],
  setup:(H)=>{const s=H.roundsClassic({base:'coin'}, {r:2});Object.assign(s,{r:2,red:1,score:[0,1],phase:'commit',turn:0,base:'coin',evt:{},sel:[H.C.h(13)],sp:'coin',uses:[3,2],seen:[[],[]],queue:[],lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(13),H.C.s(8),H.C.c(1),H.C.d(4)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',label:'规则：转币'},{sel:'[data-a="special"]',label:'「转 ×3」：已启用'},{sel:'.hand .pc.select',label:'已选 ♥K，与硬币合计 2 项'},{sel:'[data-a="ok"]',label:'确认：硬币 + ♥K'}]},
 {file:'rule-base-coin-2.jpg',title:'转币亮牌：不拉低均点，只把王数变成奇数',
  caption:'你执红亮出 ♥K、♥7 与一枚硬币，对席亮出 ♠5、♣3。红均点 (13+7)÷2=10、黑均点 (5+3)÷2=4；硬币不参与平均，但算 1 张王，于是全场奇数王翻转，黑方胜出。',
  notes:['硬币显示为「转币 · 无色王」，没有牌面花色。','红组 10、黑组 4，只看均点本应红胜。','硬币计入王牌数：1 张王是奇数，裁定栏显示「王牌翻转」→ 黑胜。','因此执黑的 DeepSeek 拿下这一手。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({base:'coin'}, {r:1});Object.assign(s,{r:1,red:0,phase:'commit',turn:0,evt:{},base:'coin',score:[0,0],uses:[2,3],pile:deck().slice(0,28),bin:[],seen:[[],[]],h:[[H.C.s(3),H.C.d(2),H.C.c(4),H.C.c(9)],[H.C.h(7),H.C.h(4),H.C.d(5),H.C.c(3)]]});H.classicResult(s,[H.C.h(13),H.C.h(7),{side:-1,pt:0,joker:true,name:'转币 · 无色王'}],[H.C.s(5),H.C.c(3)],{red:0,score:[0,1],lines:['摊牌　♥K ♥7 转币 · 无色王 ／ ♠5 ♣3　红 10 · 黑 4 · 翻王　DeepSeek胜','DeepSeek · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'你：♥K ♥7 转币 ／ 对席：♠5 ♣3'},{sel:'.flipin .row > div:first-child',label:'硬币算王，但不进红黑平均'},{sel:'.verdict',label:'红 10 · 黑 4 · 王牌翻转 → 黑胜'},{sel:'.scores .score',idx:1,label:'执黑的 DeepSeek +1'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'base:binary',shots:[
 {file:'rule-base-binary-1.jpg',title:'求同：所有牌只保留原点数除以 2 的余数',
  caption:'第二轮你执黑，基础牌规为求同。A、3、5、7、9、J、K 记 1，2、4、6、8、10、Q 与王记 0；花色、红黑归属和王身份都不变，手牌下方直接标出 0 或 1。',
  notes:['条件串显示「求同」。','四张手牌的原点数是 K、Q、8、A，求同后依次为 1、0、0、1；已选 ♥K。','K 虽变成 1 点，但仍不是王；大小王才是王。','确认扣牌；均点仍按红黑各自向上取整。'],
  setup:(H)=>{const s=H.roundsClassic({base:'binary'}, {r:2});Object.assign(s,{r:2,red:1,score:[0,0],phase:'commit',turn:0,base:'binary',evt:{},sel:[H.C.h(13)],seen:[[],[]],queue:[],sp:'',lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(13),H.C.s(12),H.C.d(8),H.C.c(1)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',label:'规则：求同'},{sel:'.hand',label:'每张牌只剩 0 或 1'},{sel:'.hand .pc.select',label:'已选 ♥K：求同后为红 1'},{sel:'[data-a="ok"]',label:'扣牌确认'}]},
 {file:'rule-base-binary-2.jpg',title:'求同亮牌：红组 1、0 均点向上取整为 1',
  caption:'你执红亮出 ♥K 与 ♦2，对席亮出 ♠Q。求同后红组是 1 和 0，平均 0.5 向上取整为 1；黑组只有 ♠Q 的 0，红方胜出。',
  notes:['你的两张红牌：♥K→1、♦2→0，均向上取整为 1。','对席的 ♠Q→0；普通 0 点牌不会变成王，也没有王翻转。','红 1 > 黑 0，红胜。','胜方 +1 议点。','确认结算并补牌。'],
  setup:(H)=>{const s=H.roundsClassic({base:'binary'}, {r:1});Object.assign(s,{r:1,red:0,phase:'commit',turn:0,evt:{},base:'binary',score:[0,0],pile:deck().slice(0,28),bin:[],seen:[[],[]],h:[[H.C.s(3),H.C.d(2),H.C.c(4),H.C.c(9)],[H.C.h(7),H.C.h(4),H.C.d(5),H.C.c(3)]]});H.classicResult(s,[H.C.h(13),H.C.d(2)],[H.C.s(12)],{red:0,score:[1,0]});H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'♥K、♦2 各变 1、0；♠Q 变 0'},{sel:'.verdict',label:'红 1 > 黑 0 → 红胜'},{sel:'.scores .score',idx:0,label:'胜方 +1 议点'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'base:tide',shots:[
 {file:'rule-base-tide-1.jpg',title:'积变第 2 轮：牌色反转，点数加 2 再取余',
  caption:'积变最多 16 轮。第 2 轮全场牌色反转、每张普通牌点数加轮数再对 13 取余：你手里的 ♥J 变成黑色 0 点（普通牌不变王），♦4 变成黑色 6 点，♠9、♣3 则变成红色。',
  notes:['顶栏显示第 2 / 16 轮；第二轮你执黑。','四张手牌下方的有效值与原始牌面不同：黑 0、黑 6、红 11、红 5。','♥J 原 11 点，加 2 得 13，对 13 取余为 0；反转后归入黑组。','♠9 反转为红 11，已选中它；确认后按这四张牌的有效值比较。'],
  setup:(H)=>{const s=H.roundsClassic({base:'tide'}, {r:2});Object.assign(s,{r:2,red:1,score:[1,0],phase:'commit',turn:0,base:'tide',evt:{},sel:[H.C.s(9)],seen:[[],[]],queue:[],sp:'',lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(11),H.C.d(4),H.C.s(9),H.C.c(3)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.table-top strong',label:'第 2 / 16 轮：偶数轮开始切换牌色'},{sel:'.scores',label:'本轮你执黑'},{sel:'.hand',label:'四张牌的有效颜色与点数'},{sel:'.hand .pc.select',label:'已选 ♠9：反转成红 11'},{sel:'[data-a="ok"]',label:'按有效值扣牌'}]},
 {file:'rule-base-tide-2.jpg',title:'积变第 3 轮：仍保持反色，红黑归属可能与牌面相反',
  caption:'第 3 轮牌色仍然反转（第 1、4、5、8…轮恢复原色）。点数加 3 再取余：你的 ♥K 变成黑 3，对席的 ♠2 变成红 5，于是红色均点 5 胜黑色 3，你虽执红却靠对席打出的 ♠2 得分。',
  notes:['你仍执红（第 3 轮），但牌面颜色先被积变反转。','♥K 原 13 点，加 3 得 16，对 13 取余为 3，并归入黑组。','♠2 原 2 点，加 3 得 5，归入红组。','红 5 > 黑 3，执红的你 +1 议点。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({base:'tide'}, {r:3});Object.assign(s,{r:3,red:0,phase:'commit',turn:0,evt:{},base:'tide',score:[1,0],pile:deck().slice(0,28),bin:[],seen:[[],[]],h:[[H.C.s(3),H.C.d(2),H.C.c(4),H.C.c(9)],[H.C.h(7),H.C.h(4),H.C.d(5),H.C.c(3)]]});H.classicResult(s,[H.C.h(13)],[H.C.s(2)],{red:0,score:[2,0],lines:['摊牌　♥K ／ ♠2　红 5 · 黑 3　你胜','你 · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.table-top strong',label:'第 3 轮：仍处反色周期'},{sel:'.flipin .row',label:'♥K ／ ♠2'},{sel:'.verdict',label:'红 5（来自 ♠2）> 黑 3（来自 ♥K）'},{sel:'.scores .score',idx:0,label:'执红的你 +1 议点'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]}
,
// ===== 笔记扩展 =====
{key:'extra:return',shots:[
 {file:'rule-extra-return-1.jpg',title:'回归：第 4 轮扣牌时，轮后才会把弃牌洗回',
  caption:'回归开局把目标议点设为 12。第 4 轮进行中时牌堆只剩 3 张、弃牌 12 张；回洗发生在本轮余牌处理完之后，而不是牌堆一空立刻洗，手里的牌也不会参与回洗。',
  notes:['第 4 / 16 轮；每 4、8、12…轮在轮后回洗弃牌。','条件串显示「回归」，并标出当前余牌仅 3 张。','你已 10 议点，离回归目标 12 还差 2 分。','四张手牌留在手中，不进入本次回洗。','确认本手扣牌；真正的回洗与目标检查在轮后。'],
  setup:(H)=>{const s=H.roundsClassic({return:true,target:12},{r:4});Object.assign(s,{r:4,red:1,score:[10,7],phase:'commit',turn:0,base:'plain',evt:{},sel:[],sp:'',seen:[[],[]],queue:[],lines:[],reveals:[],pile:deck().slice(0,3),bin:deck().slice(9,21),h:[[H.C.h(9),H.C.s(8),H.C.c(1),H.C.d(4)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.table-top strong',label:'第 4 轮：轮后回洗弃牌'},{sel:'.panel > div.hint',label:'规则：回归 · 余牌 3'},{sel:'.scores .score',idx:0,label:'你 10 议点（目标 12）'},{sel:'.hand',label:'手牌不参与回洗'},{sel:'[data-a="ok"]',label:'正常扣牌，回洗在轮后'}]},
 {file:'rule-extra-return-2.jpg',h:1000,title:'达到回归目标：轮后检查议点直接终局',
  caption:'第 8 轮你执黑，以 ♠9 对 ♥6 赢下这一手，议点从 11 升到 12，达到开局设定的目标 12。轮后完成回洗与检查时，按回归规则立即以议点终局：你 12、DeepSeek 8。',
  notes:['终局原因：达到回归目标。','议点 12 ∶ 8，你在达到目标的一刻胜出。','胜出的这一手：黑 9 胜红 6。','第 8 轮本应回洗弃牌，但达到目标后直接按议点结算，不再开下一轮。','终局按钮：同规则再来 / 换玩法 / 回大厅。'],
  setup:(H)=>{const s=H.roundsClassic({return:true,target:12},{r:8});Object.assign(s,{r:8,red:1,phase:'commit',turn:0,evt:{},base:'plain',pile:[],bin:[],seen:[[],[]],h:[[],[]],queue:[]});H.classicResult(s,[H.C.s(9)],[H.C.h(6)],{red:1,score:[12,8],phase:'done',lines:['摊牌　♠9 ／ ♥6　红 6 · 黑 9　你胜','你 · 胜出 +1']});s.over={headline:'你胜出',detail:'达到回归目标　议点 12 ∶ 8'};H.show(s);return s.phase;},
  ann:[{sel:'.endcap',label:'终局：达到回归目标'},{sel:'.endcap p',label:'议点 12 ∶ 8'},{sel:'.scores',label:'累计议点'},{sel:'.flipin .row',label:'♠9 胜 ♥6，拿到第 12 分'},{sel:'.flipin .verdict',label:'黑 9 > 红 6'}]}
]},
{key:'extra:ask',shots:[
 {file:'rule-extra-ask-1.jpg',title:'互问：轮到你先向对席提一个是非问题',
  caption:'互问安排在扣牌之前。每席每轮可提问一次，问题只能关于原始手牌：有没有花牌、王牌，恰有几张红或黑牌，或有没有某个点数。回答者只能说「是」或「否」，并且可以说谎。',
  notes:['条件串显示「互问」；此时双方尚未扣牌。','双方议点与红黑身份；对席的手牌目前不公开。','轮到你选择一句提问；问题只查原始手牌，不看扣牌。','也可以跳过提问，把机会留给对席。'],
  setup:(H)=>{const s=H.roundsClassic({ask:true},{r:1});Object.assign(s,{r:1,red:0,score:[0,0],phase:'ask',turn:0,base:'plain',evt:{},sel:[],sp:'',seen:[[],[]],queue:[['ask',1],['commit',0]],lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(9),H.C.s(8),H.C.c(1),H.C.d(4)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',label:'规则：互问（扣牌前）'},{sel:'.scores',label:'议点与红黑身份'},{sel:'.panel .hand',label:'你的手牌'},{sel:'.panel .row:has([data-a="ask"])',label:'选一句是非问题'},{sel:'[data-a="skip"]',label:'或跳过提问'}]},
 {file:'rule-extra-ask-2.jpg',title:'质疑成功：亮出双方手牌，提问者得 1 分',
  caption:'你问「你有王牌吗？」，DeepSeek 手里明明有小王却答「否」。你选择质疑，双方手牌全部公开，质疑成功，你得到 1 议点；随后直接进入扣牌：已公开的手牌回到各自手里，接下来照常暗扣 1–2 张。',
  notes:['你问「你有王牌吗？」，DeepSeek 答「否」。','质疑成功，双方四张手牌亮出：对席有小王，回答不实。','你因质疑成功 +1 议点；提问、裁定与得分也写进最近记录。','已亮出的牌仍在各自手里，接下来照常暗扣 1–2 张。','已选 ♥K，确认扣牌；互问结束后不再有第二次提问。'],
  setup:(H)=>{const s=H.roundsClassic({ask:true},{r:1});const h0=[H.C.h(13),H.C.s(9),H.C.d(4),H.C.c(2)],h1=[H.C.s(1),H.C.small,H.C.d(7),H.C.c(6)];Object.assign(s,{r:1,red:0,score:[1,0],phase:'commit',turn:0,base:'plain',evt:{},sel:[H.C.h(13)],sp:'',seen:[[],[]],queue:[],open:[h0.slice(),h1.slice()],lines:['你问「你有王牌吗？」DeepSeek答「否」','质疑成功 · ♥K ♠9 ♦4 ♣2 ／ ♠A 小王 ♦7 ♣6','你 · 互问 +1'],reveals:[],pile:deck().slice(0,28),bin:[],h:[h0,h1]});H.show(s);return s.phase;},
  ann:[{sel:'.panel small',label:'对席明置的手牌里有一张小王'},{sel:'.scores .score',idx:0,label:'质疑成功 +1 议点'},{sel:'.hand',label:'你的手牌同样公开，之后照常扣牌'},{sel:'.panel > div.hint',idx:1,label:'最近记录：提问、质疑成功、+1'},{sel:'[data-a="ok"]',label:'确认暗扣 ♥K'}]}
]},
{key:'extra:show',shots:[
 {file:'rule-extra-show-1.jpg',title:'明察：扣牌前至少公开一张本次入手后没展示过的牌',
  caption:'第二轮你执黑，扩展为明察。开局或补牌后，每个手牌下都标有「新牌」；轮到你时必须至少选中并公开一张新牌。也可以把整手全部公开，换取额外 1 议点。',
  notes:['条件串显示「明察」。','你这四张牌都还没在本次入手后明察过，因此都标「新牌」。','已选 ♥9：满足「至少一张新牌」的最低要求。','公开所选；若把四张全选，本次整手公开可额外 +1。'],
  setup:(H)=>{const s=H.roundsClassic({show:true},{r:2});Object.assign(s,{r:2,red:1,score:[0,1],phase:'show',turn:0,base:'plain',evt:{},sel:[H.C.h(9)],sp:'',seen:[[],[]],queue:[['show',1],['commit',0]],lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(9),H.C.s(8),H.C.c(1),H.C.d(4)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',label:'规则：明察'},{sel:'.scores',label:'议点：0 ∶ 1'},{sel:'.panel .hand',label:'四张都标「新牌」'},{sel:'.panel .hand .pc.select',label:'已选 ♥9（新牌）'},{sel:'[data-a="ok"]',label:'公开所选'}]},
 {file:'rule-extra-show-2.jpg',title:'整手公开：四张全亮，额外拿 1 议点后照常扣牌',
  caption:'你把 ♥7、♠9、♦4、♣2 四张手牌全部公开，覆盖了当前整手，触发「全部明察」+1 议点。公开只展示信息，牌一张都没有打出；对席也明察了一张 ♣5，双方都看到了彼此公开的牌，但都不知道对方接下来暗扣哪 1–2 张。',
  notes:['最近记录：你明察四张手牌，并因整手公开 +1。','议点从 0 ∶ 1 变成 1 ∶ 1。','对席已公开的 ♥5 来自对席的明察；你的四张牌全部公开。','四张牌仍完整留在手中，下方仍显示有效点数，可照常选择扣牌。','确认扣牌；对席尚未得知你的最终选择。'],
  setup:(H)=>{const s=H.roundsClassic({show:true},{r:2});const h0=[H.C.h(7),H.C.s(9),H.C.d(4),H.C.c(2)],h1=[H.C.s(6),H.C.c(5),H.C.d(9),H.C.c(1)];Object.assign(s,{r:2,red:1,score:[1,1],phase:'commit',turn:0,base:'plain',evt:{},sel:[],sp:'',seen:[h0.slice(),[]],open:[h0.slice(),[H.C.c(5)]],queue:[],lines:['DeepSeek明察 · ♣5','你明察 · ♥7 ♠9 ♦4 ♣2','你 · 全部明察 +1'],reveals:[],pile:deck().slice(0,28),bin:[],h:[h0,h1]});H.show(s);return s.phase;},
  ann:[{sel:'.panel small',label:'对席已公开的 ♣5（对席明察的那一张）'},{sel:'.panel > div.hint',idx:1,label:'最近记录：整手明察 +1'},{sel:'.scores .score',idx:0,label:'明察奖励 +1 议点'},{sel:'.hand',label:'公开不等于打出，四张仍在手'},{sel:'[data-a="ok"]',label:'照常暗扣 1–2 张'}]}
]},
{key:'extra:link',shots:[
 {file:'rule-extra-link-1.jpg',title:'共联：摊牌后由本轮红席决定是否翻牌堆顶牌',
  caption:'第一轮你执红赢下比牌后，扩展「共联 · 连接」让你可以选择消耗 1 次共联额度（每席整局 3 次，只有执红的一轮能发动），翻开牌堆顶牌；随后双方依次决定是否弃一张与顶牌同花色或同点数的余牌。',
  notes:['条件串显示「共联 · 连接」。','议点与红黑身份：本轮你执红。','你还有 4 张余牌；发动共联不要求先选牌。','最近记录：你刚赢下这一手，所以轮到红席（你）决定是否发动。','翻开牌堆顶牌并消耗 1 次额度，或略过直接进入补牌。'],
  setup:(H)=>{const s=H.roundsClassic({link:true},{r:1});const j=H.evalNow(s,[H.C.h(8),H.C.s(6)]);Object.assign(s,{r:1,red:0,score:[1,0],phase:'link',turn:0,base:'plain',evt:{},sel:[],sp:'',seen:[[],[]],queue:[],lines:['摊牌　♥8 ／ ♠6　红 8 · 黑 6　你胜','你 · 胜出 +1'],reveals:[{j,play:[[H.effective(s,H.C.h(8))],[H.effective(s,H.C.s(6))]],bets:[[],[]],w:0}],links:[3,2],pile:deck().slice(0,20),bin:[],h:[[H.C.h(4),H.C.d(3),H.C.c(7),H.C.s(2)],[H.C.c(9),H.C.h(6),H.C.d(5),H.C.s(3)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',idx:0,label:'规则：共联 · 连接'},{sel:'.scores',label:'本轮你执红（只有红席能发动）'},{sel:'.panel .hand',label:'你的 4 张余牌'},{sel:'.panel > div.hint',idx:1,label:'最近记录：你胜出 +1'},{sel:'.panel [data-a="link"]',label:'翻牌堆顶牌（余 3 次）'}]},
 {file:'rule-extra-link-2.jpg',title:'公开顶牌 ♣7：同花色或同点数才能弃，红席先选',
  caption:'你发动共联翻出顶牌 ♣7。你执红先选：可以弃掉同花色的 ♣K，也可以弃掉同点数的 ♥7；♦4 与 ♠2 既不同花色也不同点数，不能弃。随后轮到黑席，各自最多弃 1 张，也可以不弃。',
  notes:['牌堆顶牌 ♣7（已从牌堆翻出）。','你的四张余牌：♣K、♥7、♦4、♠2。','已选 ♣K：与 ♣7 同花色（梅花），符合条件。','♥7 与 ♣7 同为 7 点，也可以弃；♦4、♠2 不符合。','确认「弃掉所选」；若没选牌则按钮为「保留手牌」。翻出的 ♣7 最后也进弃牌堆。'],
  setup:(H)=>{const s=H.roundsClassic({link:true},{r:1});Object.assign(s,{r:1,red:0,score:[1,0],phase:'linkdrop',turn:0,base:'plain',evt:{},sel:[H.C.c(13)],sp:'',seen:[[],[]],queue:[],lines:['摊牌　♥8 ／ ♠6　红 8 · 黑 6　你胜','你 · 胜出 +1','共联 · ♣7'],reveals:[],links:[2,2],top:H.C.c(7),pile:deck().slice(0,19),bin:[],h:[[H.C.c(13),H.C.h(7),H.C.d(4),H.C.s(2)],[H.C.c(9),H.C.h(6),H.C.d(5),H.C.s(3)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel h2',label:'公开的顶牌 ♣7'},{sel:'.panel .hand',label:'你的 4 张余牌'},{sel:'.panel .hand .pc.select',label:'已选 ♣K：同花色可弃'},{sel:'.panel .hand .pc',idx:1,label:'♥7 同点数也可弃；♦4、♠2 不行'},{sel:'[data-a="ok"]',label:'弃掉所选（或保留手牌）'}]}
]}
,
{key:'extra:again',shots:[
 {file:'rule-extra-again-1.jpg',title:'连辩：第一手双方扣好后，红席可用余牌再比一手',
  caption:'第一轮你执红，双方都已扣好第一手且各剩 2 张余牌。扩展「连辩」让你可以消耗 1 次额度（每席整局各 3 次）发动追加手，用余牌再暗扣 1–2 张；追加手不能用空覆、引骰或转币等特殊行动。',
  notes:['条件串显示「连辩」。','议点与红黑身份：只有本轮红席（你）能决定是否追加。','双方各剩 2 张余牌，恰好够再扣一次。','发动将消耗你 1 次连辩额度；略过则直接摊牌第一手。','你的连辩额度余 3 次（显示在标题里）。'],
  setup:(H)=>{const s=H.roundsClassic({again:true},{r:1});Object.assign(s,{r:1,red:0,score:[0,0],phase:'again',turn:0,base:'plain',evt:{},sel:[],sp:'',seen:[[],[]],queue:[],lines:[],reveals:[],play:[[H.effective(s,H.C.h(8))],[H.effective(s,H.C.s(6))]],again:[3,2],firstPlay:null,bonus:false,pile:deck().slice(0,28),bin:[],h:[[H.C.h(7),H.C.c(2)],[H.C.d(9),H.C.c(4)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',label:'规则：连辩'},{sel:'.scores',label:'议点与红黑身份'},{sel:'.panel h2',label:'余 3 次连辩额度'},{sel:'.panel .hand',label:'你的 2 张余牌（对席也剩 2 张）'},{sel:'.panel [data-a="again"]',label:'发动连辩 / 略过'}]},
 {file:'rule-extra-again-2.jpg',h:1100,title:'两手分别结算：第一手你胜，第二手对席胜',
  caption:'第一手你以 ♥8 对 ♠6，红 8 胜黑 6，得 1 议点；第二手用余牌 ♥7 对 ♠9，黑 9 胜红 7，DeepSeek 也得 1 议点。两手是两次独立对议：均点、王、议点与战斗都各自结算，不能把四张牌合起来重算。',
  notes:['第一手：♥8 胜 ♠6，红 8 对黑 6。','第二手（标有「连辩」）：♥7 对 ♠9，黑 9 胜红 7。','两席各得 1 议点，当前 1 ∶ 1。','两手独立判定，第二手仍可能改变胜负。','两手结束后才统一进入轮后补牌。'],
  setup:(H)=>{const s=H.roundsClassic({again:true},{r:1});const a1=[H.C.h(8)],b1=[H.C.s(6)],a2=[H.C.h(7)],b2=[H.C.s(9)];const j1=H.evalNow(s,a1.concat(b1)),j2=H.evalNow(s,a2.concat(b2));const cvt=l=>l.map(c=>H.effective(s,c));Object.assign(s,{r:1,red:0,score:[1,1],phase:'result',turn:-1,base:'plain',evt:{},sel:[],sp:'',again:[2,3],j:j2,w:1,bets:[[],[]],lines:['摊牌　♥8 ／ ♠6　红 8 · 黑 6　你胜','你 · 胜出 +1','摊牌　♥7 ／ ♠9　红 7 · 黑 9　DeepSeek胜','DeepSeek · 胜出 +1'],reveals:[{j:j1,play:[cvt(a1),cvt(b1)],bets:[[],[]],w:0},{j:j2,play:[cvt(a2),cvt(b2)],bets:[[],[]],w:1}],pile:deck().slice(0,24),bin:[],h:[[H.C.c(2),H.C.d(4)],[H.C.c(4),H.C.h(10)]]});H.show(s);return s.phase;},
  ann:[{sel:'.flipin',idx:0,label:'第一手：红 8 胜黑 6，你 +1'},{sel:'.flipin',idx:1,label:'第二手「连辩」：黑 9 胜红 7，对席 +1'},{sel:'.scores',label:'各 1 议点'},{sel:'.panel > div.hint',idx:1,label:'最近记录：两手分别得分'},{sel:'[data-a="next"]',label:'两手结束，统一补牌'}]}
]},
{key:'extra:invert',shots:[
 {file:'rule-extra-invert-1.jpg',title:'反述：奇数轮里，原始奇数牌的有效点数取负',
  caption:'反述设为「奇数轮 + 奇数牌」。第 3 轮你执红：原始点数为奇数的 ♥9 变成 −9、♠7 变成 −7；偶数牌 ♦4、♣2 不变。牌的颜色不变，只是有效点数成为负数。',
  notes:['条件串显示「反述」。','第 3 轮是奇数轮，命中原始点数为奇数的牌。','手牌下方的有效值：♥9 → −9、♦4 → 4、♠7 → −7、♣2 → 2。','已选 ♥9；颜色仍按原牌红黑分组。','按反述后的点数确认扣牌。'],
  setup:(H)=>{const s=H.roundsClassic({invert:true,roundParity:1,cardParity:1},{r:3});Object.assign(s,{r:3,red:0,score:[0,0],phase:'commit',turn:0,base:'plain',evt:{},sel:[H.C.h(9)],seen:[[],[]],queue:[],sp:'',lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(9),H.C.d(4),H.C.s(7),H.C.c(2)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(3)]]});H.show(s);return s.phase;},
  ann:[{sel:'.table-top strong',label:'第 3 轮：奇数轮生效'},{sel:'.panel > div.hint',label:'规则：反述'},{sel:'.hand',label:'有效点数：−9、4、−7、2'},{sel:'.hand .pc.select',label:'已选 ♥9：有效点数 −9'},{sel:'[data-a="ok"]',label:'扣牌确认'}]},
 {file:'rule-extra-invert-2.jpg',title:'反述亮牌：红组 −9 与 4 平均后向上取整为 −2',
  caption:'你执红亮出 ♥9、♦4，对席亮出 ♠6。红组有效点是 -9 与 4：(-9+4)÷2=-2.5，向上取整为 -2；黑组 ♠6 是 6。高均点通常仍胜，于是黑方获胜。',
  notes:['♥9 变为 -9，♦4 仍是 4；黑组 ♠6 仍是 6。','裁定栏显示「⌈-5÷2⌉ = -2」：负数也向上取整，-2.5 → -2。','黑 6 > 红 -2，对席 +1。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({invert:true,roundParity:1,cardParity:1},{r:3});Object.assign(s,{r:3,red:0,phase:'commit',turn:0,evt:{},base:'plain',score:[0,0],pile:deck().slice(0,28),bin:[],seen:[[],[]],h:[[H.C.h(8),H.C.c(10),H.C.d(3),H.C.c(2)],[H.C.s(7),H.C.h(3),H.C.s(5),H.C.c(3)]]});H.classicResult(s,[H.C.h(9),H.C.d(4)],[H.C.s(6)],{red:0,score:[0,1]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',label:'规则：反述'},{sel:'.flipin .row',label:'♥9（-9）、♦4（4）／ ♠6'},{sel:'.verdict',label:'⌈-5÷2⌉ = -2；黑 6 胜'},{sel:'.scores .score',idx:1,label:'对席 +1 议点'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'extra:color',shots:[
 {file:'rule-extra-color-1.jpg',title:'调色：奇数轮里，牌面为偶数的牌红黑互换',
  caption:'第 3 轮是奇数轮，扩展「调色」把原始点数为偶数的牌换色：♥8 由红变黑、♣4 由黑变红；奇数牌 ♠9、♦3 颜色不变。只改用于议事的红黑归属，花色与点数都不变。',
  notes:['第 3 轮（奇数轮）：偶数牌需要调色。','四张牌的有效颜色：♥8 黑 8、♠9 黑 9、♦3 红 3、♣4 红 4。','已选 ♥8：原始红牌，本轮计入黑组。','确认扣牌；调色后的颜色决定它进哪一色均点。'],
  setup:(H)=>{const s=H.roundsClassic({color:true},{r:3});Object.assign(s,{r:3,red:0,score:[0,0],phase:'commit',turn:0,base:'plain',evt:{},sel:[H.C.h(8)],seen:[[],[]],queue:[],sp:'',lines:[],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(8),H.C.s(9),H.C.d(3),H.C.c(4)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.table-top strong',label:'第 3 轮：奇数轮'},{sel:'.panel > div.hint',label:'规则：调色'},{sel:'.hand',label:'有效颜色：♥8 计黑、♣4 计红'},{sel:'.hand .pc.select',label:'已选 ♥8：调色后为黑 8'},{sel:'[data-a="ok"]',label:'扣牌确认'}]},
 {file:'rule-extra-color-2.jpg',title:'调色亮牌：偶数轮换成奇数牌变色，原花色仍用于连接',
  caption:'第 4 轮是偶数轮，这回轮到原始奇数牌调色：你的 ♠9 由黑变红，对席的 ♦5 由红变黑；♥8、♣2 保持原色。红组 ♠9、♥8 均点 9，黑组 ♣2、♦5 均点 4，执红的 DeepSeek 得分。',
  notes:['你的 ♠9 原黑桃，本轮计入红组作 9 点。','对席的 ♦5 原本红色，本轮计入黑组作 5 点。','红组 9 > 黑组 4，红方胜。','调色不改原始花色与点数，连接等判定仍看牌面。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({color:true},{r:4});Object.assign(s,{r:4,red:1,phase:'commit',turn:0,evt:{},base:'plain',score:[2,2],pile:deck().slice(0,28),bin:[],seen:[[],[]],h:[[H.C.h(8),H.C.c(10),H.C.d(3),H.C.c(2)],[H.C.s(7),H.C.h(4),H.C.s(5),H.C.c(3)]]});H.classicResult(s,[H.C.s(9),H.C.c(2)],[H.C.h(8),H.C.d(5)],{red:1,score:[2,3],lines:['摊牌　♠9 ♣2 ／ ♥8 ♦5　红 9 · 黑 4　DeepSeek胜','DeepSeek · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.table-top strong',label:'第 4 轮：偶数轮'},{sel:'.flipin .row',label:'♠9 调成红 9，♦5 调成黑 5'},{sel:'.verdict',label:'红 9 > 黑 4 → 红胜'},{sel:'.scores .score',idx:1,label:'执红的 DeepSeek +1'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'extra:browse',shots:[
 {file:'rule-extra-browse-1.jpg',title:'共览：均点相同后公开牌堆，双方秘密挑补牌',
  caption:'第一轮双方 ♥7 对 ♠7，红 7 与黑 7 均点相同，各得 1 分并记下轮后共览。双方都只剩 3 张手牌、各缺 1 张，于是公开牌堆秘密选择：你从公开牌堆里点选了 ♥K。',
  notes:['议点 1 ∶ 1：平局各得 1 后触发共览。','规则串与当前标题：共览 · 秘密选取 1 张（缺口 1 张）。','公开的牌堆：双方都能看到这些牌，各自秘密挑选。','已选 ♥K；若对席也选同一张，它将被弃置且两席各 +1，再为剩余缺口重选。','确认选牌；补完后牌堆重新洗牌。'],
  setup:(H)=>{const s=H.roundsClassic({browse:true},{r:1});Object.assign(s,{r:1,red:0,score:[1,1],phase:'browse',turn:0,base:'plain',evt:{},sel:[H.C.h(13)],sp:'',seen:[[],[]],queue:[],want:[1],proposal:[[],[]],lines:['摊牌　♥7 ／ ♠7　红 7 · 黑 7　平局','你 · 平局 +1','DeepSeek · 平局 +1'],reveals:[],pile:[H.C.h(13),H.C.s(9),H.C.d(8),H.C.c(7),H.C.h(6),H.C.d(4),H.C.c(3),H.C.s(2)],bin:[],h:[[H.C.h(3),H.C.d(5),H.C.c(9)],[H.C.s(4),H.C.c(2),H.C.d(8)]]});H.show(s);return s.phase;},
  ann:[{sel:'.scores',label:'平局各得 1 后触发共览'},{sel:'.panel > div.hint',label:'规则：共览'},{sel:'.panel h2',label:'秘密选取 1 张（缺口 1 张）'},{sel:'.smallpool .pc.select',label:'已选 ♥K：公开牌堆中的 1 张'},{sel:'[data-a="ok"]',label:'确认选牌'}]},
 {file:'rule-extra-browse-2.jpg',title:'牌堆只剩 1 张：按缺口与现有牌数取较少者',
  caption:'第 5 轮再次触发共览时，双方都缺牌而公开牌堆只剩 1 张 ♥K。共览每次按当前缺牌张数秘密选择，牌堆不足时只能选现有的数量：这一轮双方都只能选这 1 张；同选后 ♥K 被弃置、两席各得 1 分（你 5 ∶ 4），牌堆耗尽，随即以议点终局，你胜出。',
  notes:['第 5 轮，你执红；当前议点 4 ∶ 3。','条件串显示「共览」。','标题按缺口与牌堆张数取较少者：只能秘密选取 1 张。','公开牌堆只剩 ♥K，已选中；两席都只能在这一张里选。','确认选牌；若同选则各得 1 分，牌堆耗尽后按议点终局（5 ∶ 4）。'],
  setup:(H)=>{const s=H.roundsClassic({browse:true},{r:5});Object.assign(s,{r:5,red:0,score:[4,3],phase:'browse',turn:0,base:'plain',evt:{},sel:[H.C.h(13)],sp:'',seen:[[],[]],queue:[],want:[1],proposal:[[],[]],lines:['摊牌　♥6 ／ ♠6　红 6 · 黑 6　平局','你 · 平局 +1','DeepSeek · 平局 +1'],reveals:[],pile:[H.C.h(13)],bin:deck().slice(8,30),h:[[H.C.h(3),H.C.d(5)],[H.C.s(4)]]});H.show(s);return s.phase;},
  ann:[{sel:'.table-top strong',label:'第 5 轮'},{sel:'.scores',label:'议点 4 ∶ 3'},{sel:'.panel h2',label:'只能选 1 张（缺口 2、牌堆 1）'},{sel:'.smallpool .pc.select',label:'牌堆仅剩的 ♥K'},{sel:'[data-a="ok"]',label:'确认选牌'}]}
]}
,
{key:'extra:gift',shots:[
 {file:'rule-extra-gift-1.jpg',title:'巧礼高分条件：己色均点不小于当前轮数，额外 +1',
  caption:'第 5 轮你执红，亮出 ♥8、♥6，红均点 (8+6)÷2=7。巧礼只看自己本轮颜色的均点：7 ≥ 当前轮数 5，满足条件，即使不看胜负也额外得 1 分；对席黑均点 3，既不 ≥ 5 也不 ≤ 剩余 2 张，没有巧礼。',
  notes:['红组 ♥8、♥6 均点 7；黑组 ♠3、♣2 均点 3。','红 7 > 黑 3，你先拿胜出的 1 分。','最近记录显示「你 · 巧礼 +1」：红均点 7 ≥ 第 5 轮。','你这一手共 +2 议点，从 3 涨到 5。','确认结算并补牌。'],
  setup:(H)=>{const s=H.roundsClassic({gift:true},{r:5});Object.assign(s,{r:5,red:0,phase:'commit',turn:0,evt:{},base:'plain',score:[3,2],pile:deck().slice(0,26),bin:[],seen:[[],[]],h:[[H.C.h(9),H.C.c(10),H.C.d(4),H.C.d(2)],[H.C.s(7),H.C.h(4),H.C.d(7),H.C.c(3)]]});H.classicResult(s,[H.C.h(8),H.C.h(6)],[H.C.s(3),H.C.c(2)],{red:0,score:[5,2],h:[[H.C.h(9),H.C.c(10)],[H.C.s(7),H.C.h(4)]],lines:['摊牌　♥8 ♥6 ／ ♠3 ♣2　红 7 · 黑 3　你胜','你 · 胜出 +1','你 · 巧礼 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'红组 ♥8、♥6 均点 7；黑组 3'},{sel:'.verdict',label:'红 7 > 黑 3，红胜'},{sel:'.scores .score',idx:0,label:'胜出 +1 与巧礼 +1，共 +2'},{sel:'.panel > div.hint',idx:1,label:'最近记录：你 · 巧礼 +1'},{sel:'[data-a="next"]',label:'结算并补牌'}]},
 {file:'rule-extra-gift-2.jpg',title:'巧礼低分条件：输了比牌，仍可靠低均点拿 1 分',
  caption:'第 6 轮你执黑，黑色均点 (2+1)÷2 向上取整为 2，虽然输给红均点 9，但 2 ≤ 你剩余的 2 张手牌，于是你仍得巧礼 +1。对席执红、红均点 9 ≥ 6，胜出 +1 之外也同时得到巧礼 +1：双方可以同时有巧礼。',
  notes:['黑组 ♠2、♣A 均点 2；红组 ♥9、♦8 均点 9。','红 9 > 黑 2，DeepSeek 胜出 +1。','最近记录：你 · 巧礼 +1（低均点 2 ≤ 剩余 2 张）；DeepSeek · 巧礼 +1（9 ≥ 6）。','结算后你 5 分、DeepSeek 7 分。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({gift:true},{r:6});Object.assign(s,{r:6,red:1,phase:'commit',turn:0,evt:{},base:'plain',score:[4,5],pile:deck().slice(0,24),bin:[],seen:[[],[]],h:[[H.C.c(2),H.C.d(4)],[H.C.s(7),H.C.h(3)]]});H.classicResult(s,[H.C.s(2),H.C.c(1)],[H.C.h(9),H.C.d(8)],{red:1,score:[5,7],h:[[H.C.c(2),H.C.d(4)],[H.C.s(7),H.C.h(3)]],lines:['摊牌　♠2 ♣A ／ ♥9 ♦8　红 9 · 黑 2　DeepSeek胜','你 · 巧礼 +1','DeepSeek · 胜出 +1','DeepSeek · 巧礼 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'黑组 ♠2、♣A；红组 ♥9、♦8'},{sel:'.verdict',label:'红 9 > 黑 2，DeepSeek 胜'},{sel:'.scores',label:'结算后 5 ∶ 7'},{sel:'.panel > div.hint',idx:1,label:'最近记录：双方各得巧礼 +1'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'extra:bet',shots:[
 {file:'rule-extra-bet-1.jpg',title:'牌注：扣牌后，再从余牌暗押 0–2 张',
  caption:'第一轮你执红，双方扣好第一手后进入牌注阶段。你可以从余下的 3 张手牌里选 0–2 张暗置为牌注（这里选了 ♣2）；牌注不参加均点和翻王，胜者只会按双方牌注的总张数额外得分。',
  notes:['条件串显示「牌注」。','标题：牌注 · 额外暗置 0–2 张；这是第一手之后的独立步骤。','余牌 3 张（第一手已扣出 1 张），最多可押 2 张、也可不押。','已选 ♣2 作为牌注；按下确认即压上 1 张。','确认后轮到对席决定加注；平局则双方都拿不到牌注分。'],
  setup:(H)=>{const s=H.roundsClassic({bet:true},{r:1});Object.assign(s,{r:1,red:0,score:[0,0],phase:'bet',turn:0,base:'plain',evt:{},sel:[H.C.c(2)],sp:'',seen:[[],[]],queue:[],lines:[],reveals:[],play:[[H.effective(s,H.C.h(8))],[H.effective(s,H.C.s(6))]],bets:[[],[]],pile:deck().slice(0,28),bin:[],h:[[H.C.c(2),H.C.d(4),H.C.s(3)],[H.C.d(9),H.C.c(3),H.C.h(4)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > div.hint',label:'规则：牌注'},{sel:'.panel h2',label:'牌注阶段：额外暗置 0–2 张'},{sel:'.panel .hand',label:'余牌 3 张（已扣出 1 张）'},{sel:'.panel .hand .pc.select',label:'已选 ♣2 作牌注'},{sel:'[data-a="ok"]',label:'压上 1 张（不选则为不加注）'}]},
 {file:'rule-extra-bet-2.jpg',title:'牌注结算：赢家多得双方牌注总张数的议点',
  caption:'你押了 ♣2、♦4 两张，对席押了 ♦9 一张。牌注不进入红黑分组：红 8 胜黑 6 后，你除了胜出的 1 分，还按双方牌注总数 2+1=3 多得 3 分；三张牌注牌全部弃置，对席的 ♦9 不参与任何均点。',
  notes:['你的亮牌下方列出牌注 ♣2 ♦4；对席下方列出牌注 ♦9。','均点只由 ♥8 对 ♠6 决定：红 8 > 黑 6。','你这一手共 +4：胜出 +1、牌注 +3（2+1 张）。','议点从 2 ∶ 1 变成 6 ∶ 1。','确认结算；牌注牌全部进弃牌堆。'],
  setup:(H)=>{const s=H.roundsClassic({bet:true},{r:1});Object.assign(s,{r:1,red:0,phase:'commit',turn:0,evt:{},base:'plain',score:[2,1],pile:deck().slice(0,24),bin:[],seen:[[],[]],h:[[H.C.s(3),H.C.d(5),H.C.c(8)],[H.C.h(5),H.C.c(7),H.C.d(10)]]});H.classicResult(s,[H.C.h(8)],[H.C.s(6)],{red:0,score:[6,1],bets:[[H.C.c(2),H.C.d(4)],[H.C.d(9)]],lines:['摊牌　♥8 ／ ♠6　红 8 · 黑 6　你胜','你 · 胜出 +1','你 · 牌注 +3']});H.show(s);return s.phase;},
  ann:[{sel:'.flipin .row',label:'亮牌与下方牌注小字'},{sel:'.flipin .row > div:first-child',label:'你的牌注 ♣2 ♦4 不计入均点'},{sel:'.verdict',label:'♥8 对 ♠6：红 8 胜黑 6'},{sel:'.scores .score',idx:0,label:'胜出 +1、牌注 +3，共 +4'},{sel:'[data-a="next"]',label:'牌注弃置并补牌'}]}
]},
{key:'extra:invest',shots:[
 {file:'rule-extra-invest-1.jpg',title:'增益投资：每一笔待得议点，都可收下或放弃换投资',
  caption:'你本轮胜出，按「增益投资」规则先得到一次二选一：这笔奖励是 1 分。选「收下议点」就把 1 分记入议点；选「放弃得分并投资」则不得分、投资次数 +1。你现在已投资 1 次，再投一次就达到 2 次的门槛。',
  notes:['你的议点牌显示「投资 1 次」。','本次待得奖励：胜出 · 可得 1 分。','投资增益说明：2 次起己色均点 +1，4 次起胜出 +1，6 次后可两度从弃牌补手，8 次起还要看总次数与轮数。','收下议点（+1 分）或放弃得分并投资（累计到 2 次）。'],
  setup:(H)=>{const s=H.roundsClassic({invest:true},{r:7});Object.assign(s,{r:7,red:0,score:[3,2],phase:'invest',turn:0,base:'plain',evt:{},sel:[],sp:'',seen:[[],[]],queue:[],lines:['摊牌　♥9 ／ ♠6　红 9 · 黑 6　你胜'],reveals:[],play:[[H.effective(s,H.C.h(9))],[H.effective(s,H.C.s(6))]],after:'advance',gains:[{i:0,pts:1,why:'胜出'}],inv:[1,0],rescue:[2,2],pile:deck().slice(0,26),bin:[],h:[[H.C.c(2),H.C.d(4),H.C.s(3)],[H.C.d(9),H.C.c(3),H.C.h(4)]]});H.show(s);return s.phase;},
  ann:[{sel:'.scores .score',idx:0,label:'已投资 1 次'},{sel:'.panel h2',label:'本次待得：胜出 · 1 分'},{sel:'.panel p.hint',label:'二四六八次投资门槛'},{sel:'.panel [data-a="invest"]',idx:[0,1],label:'收下议点 / 放弃并投资'}]},
 {file:'rule-extra-invest-2.jpg',title:'投资 4 次：己色均点 +1，胜出奖励也变 2 分',
  caption:'第 9 轮你执红，已投资 4 次，对席投资 1 次。累计 2 次起己色均点在取整后 +1，所以红组 7 变 8；累计 4 次起胜出奖励由 1 变 2。这手红 8 胜黑 7，收下全部奖励后你直接 +2 议点，从 5 ∶ 3 变成 7 ∶ 3。',
  notes:['双方投资次数：你 4 次，DeepSeek 1 次。','红组 (8+6)÷2=7，加投资增益 +1，成为 8。','黑组 (9+5)÷2=7，没有增益。','裁定栏显示「⌈14÷2⌉+1 = 8」：红 8 胜黑 7。','最近记录「你 · 胜出 +2」，议点从 5 涨到 7。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({invest:true},{r:9});Object.assign(s,{r:9,red:0,phase:'commit',turn:0,evt:{},base:'plain',inv:[4,1],score:[5,3],pile:deck().slice(0,22),bin:[],seen:[[],[]],h:[[],[]]});H.classicResult(s,[H.C.h(8),H.C.h(6)],[H.C.s(9),H.C.c(5)],{red:0,score:[7,3],h:[[H.C.c(2),H.C.d(4)],[H.C.d(9),H.C.c(3)]],lines:['摊牌　♥8 ♥6 ／ ♠9 ♣5　红 8 · 黑 7　你胜','你 · 胜出 +2']});H.show(s);return s.phase;},
  ann:[{sel:'.scores',label:'投资次数：你 4 次，对席 1 次'},{sel:'.verdict',label:'⌈14÷2⌉+1 = 8：己色均点 +1'},{sel:'.scores .score',idx:0,label:'投资 4 次：胜出 +2，议点 7'},{sel:'.panel > div.hint',idx:1,label:'最近记录：你 · 胜出 +2'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]}
,
// ===== 执行方针 =====
{key:'policy:0',shots:[
 {file:'rule-policy-0-1.jpg',title:'底牌交易：开轮先等量互换，再决定扣牌',
  caption:'第 3 轮你执红，方针抽到底牌交易。系统在明察、互问与扣牌之前先从双方手里随机各抽 2 张互换；现在看到的是交换完成后的 4 张手牌，必须按新组合重新考虑，而不是沿用上一轮记住的牌。',
  notes:['本轮方针公告：底牌交易 · 交换 2 张手牌。','条件串显示「底牌交易」。','交换已经完成后的四张手牌：牌面与有效值都照常显示。','确认扣牌；交换发生在出牌之前，不会交换已经扣出的牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:0},{r:3});Object.assign(s,{r:3,red:0,score:[1,1],phase:'commit',turn:0,base:'plain',evt:{id:0,text:'底牌交易　交换 2 张手牌'},sel:[],sp:'',seen:[[],[]],queue:[],lines:['底牌交易　交换 2 张手牌'],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.d(13),H.C.c(3),H.C.h(9),H.C.s(5)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'本轮公告：底牌交易 · 交换 2 张'},{sel:'.panel > div.hint',label:'基础牌规：纯净议事 · 余牌 30'},{sel:'.hand',label:'交换完成后的四张手牌'},{sel:'[data-a="ok"]',label:'按新组合扣牌'}]},
 {file:'rule-policy-0-2.jpg',title:'交换之后重新选牌：黑均点 7 胜红 6',
  caption:'第 4 轮你先与对席等量交换 3 张，然后才扣牌。你根据换过的手牌打出 ♠9、♣4，黑均点 (9+4)÷2 向上取整为 7；对席 ♥7、♦5 红均点 6。交换只改手牌位置，不直接得分。',
  notes:['本轮方针公告：底牌交易 · 交换 3 张手牌。','亮牌：你的 ♠9、♣4 对 ♥7、♦5。','黑 7 > 红 6，执黑的你胜出。','议点从 2 ∶ 3 变成 3 ∶ 3。','确认结算并补牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:0},{r:4});Object.assign(s,{r:4,red:1,phase:'commit',turn:0,base:'plain',score:[2,3],evt:{id:0,text:'底牌交易　交换 3 张手牌'},pile:deck().slice(0,26),bin:[],seen:[[],[]],h:[[H.C.h(8),H.C.c(10),H.C.d(3),H.C.c(2)],[H.C.s(7),H.C.h(4),H.C.s(5),H.C.c(3)]]});H.classicResult(s,[H.C.s(9),H.C.c(4)],[H.C.h(7),H.C.d(5)],{red:1,score:[3,3],lines:['底牌交易　交换 3 张手牌','摊牌　♠9 ♣4 ／ ♥7 ♦5　红 6 · 黑 7　你胜','你 · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'先交换手牌，再进入扣牌'},{sel:'.flipin .row',label:'交换后打出的 ♠9 ♣4 ／ ♥7 ♦5'},{sel:'.verdict',label:'黑 7 > 红 6 → 你胜'},{sel:'.scores',label:'议点变为 3 ∶ 3'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'policy:1',shots:[
 {file:'rule-policy-1-1.jpg',title:'临界宣告：双方公开一张最高牌，牌仍留在手里',
  caption:'第 2 轮你执黑，临界宣告抽到「公开最高牌」：你展示原始点数最高的 ♠K，DeepSeek 展示 ♥K。展示只给线索，不加分也不弃牌，两张牌仍在原持有人手中，本轮随时可能被打出，也可能被留下。',
  notes:['本轮公告：公开最高牌 · 你 ♠K · DeepSeek ♥K。','对席已公开的 ♥K；它仍在对席手里，不是已经打出的牌。','当前议点与你执黑的身份。','你的最高牌 ♠K 仍完整留在四张手牌中；已选它准备扣出。','确认扣牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:1},{r:2});Object.assign(s,{r:2,red:1,score:[1,0],phase:'commit',turn:0,base:'plain',evt:{id:1,text:'临界宣告　公开最高牌 · 你 ♠K · DeepSeek ♥K'},sel:[H.C.s(13)],sp:'',seen:[[],[]],queue:[],open:[[H.C.s(13)],[H.C.h(13)]],lines:['临界宣告　公开最高牌 · 你 ♠K · DeepSeek ♥K'],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.s(13),H.C.d(3),H.C.c(8),H.C.h(5)],[H.C.h(13),H.C.s(6),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'本轮公告：公开最高牌 · 你 ♠A · DeepSeek ♥K'},{sel:'.panel small',label:'对席已公开的 ♥K 仍在手中'},{sel:'.scores',label:'议点 1 ∶ 0，你执黑'},{sel:'.hand .pc.select',label:'已选你的最高牌 ♠A'},{sel:'[data-a="ok"]',label:'扣牌确认'}]},
 {file:'rule-policy-1-2.jpg',title:'被展示的牌不一定被打出：♣2 与 ♦A 都留在手里',
  caption:'第 3 轮临界宣告抽到「公开最低牌」，展示的是你的 ♣2 与对席的 ♦A。但这一手你打的是 ♥9、♠3，对席打的是 ♠6、♦4，被展示的两张牌都留在手里。宣告只是开轮时的一条线索，不能据此断定对方会出哪张。',
  notes:['本轮公告：公开最低牌 · 你 ♣2 · DeepSeek ♦A。','对席公开的 ♦A 并未打出，仍在余牌中。','亮牌 ♥9、♠3 对 ♠6、♦4：红 6 胜黑 5。','你的 ♣2 也还留在手里；最小牌不等于必出牌。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({policy:1},{r:3});Object.assign(s,{r:3,red:0,phase:'commit',turn:0,base:'plain',score:[1,1],evt:{id:1,text:'临界宣告　公开最低牌 · 你 ♣2 · DeepSeek ♦A'},open:[[H.C.c(2)],[H.C.d(1)]],pile:deck().slice(0,24),bin:[],seen:[[],[]],h:[[H.C.c(2),H.C.d(7)],[H.C.d(1),H.C.c(8)]]});H.classicResult(s,[H.C.h(9),H.C.s(3)],[H.C.s(6),H.C.d(4)],{red:0,score:[2,1],lines:['临界宣告　公开最低牌 · 你 ♣2 · DeepSeek ♦A','摊牌　♥9 ♠3 ／ ♠6 ♦4　红 6 · 黑 5　你胜','你 · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公告展示的是最低牌：你 ♣2 · DeepSeek ♦A'},{sel:'.flipin .row',label:'实际打出的是 ♥9 ♠3 ／ ♠6 ♦4：♣2 与 ♦A 都没出'},{sel:'.verdict',label:'红 6 > 黑 5，你胜'},{sel:'.scores',label:'你 +1，议点 2 ∶ 1'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'policy:2',shots:[
 {file:'rule-policy-2-1.jpg',title:'换位思考：公告 3 ⇄ 11，手牌有效点数随之互换',
  caption:'第 5 轮你执红，方针抽到「换位思考 3 ⇄ 11」。两个点数在计算时互换：你的 ♥3 按红色 11 点计算，♠J 按黑色 3 点计算；♦8 与 ♣5 不受影响。颜色和王身份都保持原样。',
  notes:['本轮公告：换位思考 · 3 ⇄ 11。','你执红；议点 2 ∶ 1。','四张手牌下方的有效点数：♥3→11、♠J→3、♦8→8、♣5→5。','已选 ♥3：原始 3 点，本轮按 11 点进入红组。','按互换后的点数扣牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:2},{r:5});Object.assign(s,{r:5,red:0,score:[2,1],phase:'commit',turn:0,base:'plain',evt:{id:2,change:[3,11],text:'换位思考　3 ⇄ 11'},sel:[H.C.h(3)],sp:'',seen:[[],[]],queue:[],lines:['换位思考　3 ⇄ 11'],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(3),H.C.s(11),H.C.d(8),H.C.c(5)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'本轮公告：3 ⇄ 11'},{sel:'.scores',label:'议点 2 ∶ 1，你执红'},{sel:'.hand',label:'有效点数：11、3、8、5'},{sel:'.hand .pc.select',label:'已选 ♥3：本轮按 11 点计算'},{sel:'[data-a="ok"]',label:'按互换后的点数扣牌'}]},
 {file:'rule-policy-2-2.jpg',title:'2 ⇄ 12：♥2 变 12 点，♠Q 变 2 点',
  caption:'第 5 轮另一局抽到 2 ⇄ 12：你的 ♥2 变成红色 12 点、♦K 仍是 13 点；对席 ♠Q 变成黑色 2 点、♣9 仍是 9 点。红组 (12+13)÷2 向上取整为 13，黑组 (2+9)÷2 为 6，你（红席）得分。',
  notes:['公告：换位思考 · 2 ⇄ 12。','亮牌 ♥2、♦K 对 ♠Q、♣9。','♥2 下方显示有效值「红 12」；♠Q 显示「黑 2」。','红 13 > 黑 6，你胜。','议点从 2 ∶ 1 变成 3 ∶ 1。','确认结算并补牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:2},{r:5});Object.assign(s,{r:5,red:0,phase:'commit',turn:0,base:'plain',score:[2,1],evt:{id:2,change:[2,12],text:'换位思考　2 ⇄ 12'},pile:deck().slice(0,24),bin:[],seen:[[],[]],h:[[H.C.c(2),H.C.d(7)],[H.C.s(8),H.C.c(8)]]});H.classicResult(s,[H.C.h(2),H.C.d(13)],[H.C.s(12),H.C.c(9)],{red:0,score:[3,1],lines:['换位思考　2 ⇄ 12','摊牌　♥2 ♦K ／ ♠Q ♣9　红 13 · 黑 6　你胜','你 · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公告：2 ⇄ 12'},{sel:'.flipin .row',label:'♥2 按 12 点、♠Q 按 2 点计算'},{sel:'.verdict',label:'红 13 > 黑 6，你胜'},{sel:'.scores .score',idx:0,label:'议点 3 ∶ 1'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]}
,
{key:'policy:3',shots:[
 {file:'rule-policy-3-1.jpg',title:'物极必反：全场只有一种颜色时，红胜再翻成黑胜',
  caption:'第 3 轮你执红，方针抽到「物极必反」。双方只亮出 ♥8 与 ♦6，全是红色、没有王：按通常规则单色直接判红胜，但本方针在单色且已有胜负时再翻转一次，于是结果变成黑胜，执黑的 DeepSeek 拿下这一手。',
  notes:['本轮公告：全场牌仅一种颜色时再翻转一次胜负。','亮牌 ♥8、♦6：全部是红牌，黑组无牌。','裁定先按单色给红胜；「物极必反」的额外翻转把它改成黑胜。','黑席 DeepSeek +1，议点 1 ∶ 1。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({policy:3},{r:3});Object.assign(s,{r:3,red:0,phase:'commit',turn:0,base:'plain',score:[1,0],evt:{id:3,mono:true,text:'物极必反　全场牌仅一种颜色时再翻转一次胜负'},pile:deck().slice(0,24),bin:[],seen:[[],[]],h:[[H.C.c(2),H.C.d(4)],[H.C.s(6),H.C.c(3)]]});H.classicResult(s,[H.C.h(8)],[H.C.d(6)],{red:0,score:[1,1],lines:['物极必反　全场牌仅一种颜色时再翻转一次胜负','摊牌　♥8 ／ ♦6　红 7 · 黑 0　DeepSeek胜','DeepSeek · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'本轮公告：单色再翻转一次'},{sel:'.flipin .row',label:'♥8、♦6：只有红色，没有王'},{sel:'.verdict',label:'单色红胜 → 物极必反再翻 → 黑胜'},{sel:'.scores .score',idx:1,label:'执黑的 DeepSeek +1'},{sel:'[data-a="next"]',label:'结算并补牌'}]},
 {file:'rule-policy-3-2.jpg',title:'两次翻转抵消：王牌翻转与物极必反各翻一次，红方仍胜',
  caption:'第 5 轮你执红并选了空覆基础，对席空覆；你独自亮出大王与 ♥9。全场只有红色牌、没有黑牌，且恰有 1 张王（奇数）：王牌翻转先把红胜翻成黑胜，单色的「物极必反」再翻一次，两次抵消，最终仍是红 5 胜黑 0，你得分。',
  notes:['公告：物极必反；基础牌规为空覆。','你亮出大王与 ♥9，对席为「空覆」。','红组 (0+9)÷2 向上取整为 5；大王既是红牌又是王，奇数王触发翻转。','裁定栏同时标出「王牌翻转」与「物极必反」：红→黑→红，最终红胜。','你 +1 议点，比分 3 ∶ 1。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({base:'pass',policy:3},{r:5});Object.assign(s,{r:5,red:0,phase:'commit',turn:0,base:'pass',score:[2,1],uses:[2,3],evt:{id:3,mono:true,text:'物极必反　全场牌仅一种颜色时再翻转一次胜负'},pile:deck().slice(0,22),bin:[],seen:[[],[]],h:[[H.C.c(2),H.C.d(4)],[H.C.s(6),H.C.c(3)]]});H.classicResult(s,[H.C.big,H.C.h(9)],[],{red:0,score:[3,1],lines:['物极必反　全场牌仅一种颜色时再翻转一次胜负','摊牌　大王 ♥9 ／ 空覆　红 5 · 黑 0 · 翻王　你胜','你 · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公告：物极必反'},{sel:'.flipin .row',label:'你：大王 ♥9 ／ 对席：空覆'},{sel:'.verdict',label:'王牌翻转 + 物极必反，两次抵消 → 红胜'},{sel:'.scores .score',idx:0,label:'你 +1，议点 3 ∶ 1'},{sel:'[data-a="next"]',label:'结算并继续'}]}
]},
{key:'policy:4',shots:[
 {file:'rule-policy-4-1.jpg',title:'局部微操：偶数 +1、奇数 −1，王始终为 0',
  caption:'第 3 轮你执红，方针抽到「局部微操」的偶数 +1、奇数 −1 分支。按原始牌点奇偶逐张加减：♥8→9、♠9→8、♦2→3、♣K→12，颜色与王身份不变。手牌下方直接显示改后的有效点数。',
  notes:['本轮公告：偶数 +1，奇数 −1。','议点 1 ∶ 1，你执红。','四张牌的有效点数：♥8→红 9、♠9→黑 8、♦2→红 3、♣K→黑 12。','已选 ♥8：本轮按 9 点计入红组。','按调整后的点数扣牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:4},{r:3});Object.assign(s,{r:3,red:0,score:[1,1],phase:'commit',turn:0,base:'plain',evt:{id:4,delta:1,text:'局部微操　偶数 +1，奇数 −1'},sel:[H.C.h(8)],sp:'',seen:[[],[]],queue:[],lines:['局部微操　偶数 +1，奇数 −1'],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(8),H.C.s(9),H.C.d(2),H.C.c(13)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公告：偶数 +1，奇数 −1'},{sel:'.scores',label:'议点 1 ∶ 1，你执红'},{sel:'.hand',label:'有效值：9、8、3、12'},{sel:'.hand .pc.select',label:'已选 ♥8：本轮为 9 点'},{sel:'[data-a="ok"]',label:'扣牌确认'}]},
 {file:'rule-policy-4-2.jpg',title:'偶数 −1、奇数 +1：黑组 7、8 均点 8 胜红组 7',
  caption:'第 4 轮你执黑，公告为偶数 −1、奇数 +1。你的 ♠8 从 8 变 7、♣7 从 7 变 8，黑均点 (7+8)÷2 向上取整为 8；对席 ♥10 变 9、♦6 变 5，红均点 7。你以黑 8 胜红 7。',
  notes:['公告：偶数 −1，奇数 +1。','亮牌 ♠8、♣7 对 ♥10、♦6；下方小字是改后的有效点数。','黑组 7 与 8 均点 8.5→8；红组 9 与 5 均点 7。','黑 8 > 红 7，你 +1 议点。','议点从 1 ∶ 2 变成 2 ∶ 2。','确认结算并补牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:4},{r:4});Object.assign(s,{r:4,red:1,phase:'commit',turn:0,base:'plain',score:[1,2],evt:{id:4,delta:-1,text:'局部微操　偶数 −1，奇数 +1'},pile:deck().slice(0,24),bin:[],seen:[[],[]],h:[[H.C.h(8),H.C.c(10)],[H.C.s(7),H.C.h(4)]]});H.classicResult(s,[H.C.s(8),H.C.c(7)],[H.C.h(10),H.C.d(6)],{red:1,score:[2,2],lines:['局部微操　偶数 −1，奇数 +1','摊牌　♠8 ♣7 ／ ♥10 ♦6　红 7 · 黑 8　你胜','你 · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公告：偶数 −1，奇数 +1'},{sel:'.flipin .row',label:'♠8→7、♣7→8 ／ ♥10→9、♦6→5'},{sel:'.verdict',label:'黑 8 > 红 7，你胜'},{sel:'.scores',label:'议点 2 ∶ 2'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'policy:5',shots:[
 {file:'rule-policy-5-1.jpg',title:'定向调节：指定「花牌」，原手牌里的花牌被替换一次',
  caption:'第 2 轮你执黑，公告「更换所有花牌」：你开轮时手里的花牌已弃置，并从牌堆等量补回。现在看到的是更换后的手牌——新摸到的 ♣K 虽然也是花牌，但本轮不会再次被递归替换；♥9、♦7 与小王原样保留。',
  notes:['本轮公告：更换所有花牌。','议点 0 ∶ 1，你执黑。','更换后的四张手牌；新补到的 ♣K 留用，不再二次替换。','♥9、♦7、小王保留了原牌；现在重新决定扣哪 1–2 张。','确认扣牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:5},{r:2});Object.assign(s,{r:2,red:1,score:[0,1],phase:'commit',turn:0,base:'plain',evt:{id:5,text:'定向调节　更换所有花牌'},sel:[],sp:'',seen:[[],[]],queue:[],lines:['定向调节　更换所有花牌'],reveals:[],pile:deck().slice(0,30),bin:deck().slice(30,34),h:[[H.C.c(12),H.C.h(9),H.C.d(7),H.C.small],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公告：更换所有花牌'},{sel:'.scores',label:'议点 0 ∶ 1，你执黑'},{sel:'.hand',label:'更换后的手牌：♣K、♥9、♦7、小王'},{sel:'[data-a="ok"]',label:'按新牌扣牌'}]},
 {file:'rule-policy-5-2.jpg',title:'指定「数字牌」：补进花牌 ♥K、♦Q 后直接打出',
  caption:'第 3 轮你执红，公告「更换所有数字牌」：手牌里的数字牌已各补 1 张。这轮你补进并打出 ♥K、♦Q，红均点 (13+12)÷2=12.5 向上取整为 13；对席 ♠J、♣3 黑均点 7，你（红席）得分。分类依据始终是原始牌面。',
  notes:['公告：更换所有数字牌。','亮牌：你的 ♥K、♦Q 对 ♠J、♣3。','红组 12.5→13；黑组 (11+3)÷2=7。','红 13 > 黑 7，你 +1 议点，议点 2 ∶ 1。','确认结算并补牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:5},{r:3});Object.assign(s,{r:3,red:0,phase:'commit',turn:0,base:'plain',score:[1,1],evt:{id:5,text:'定向调节　更换所有数字牌'},pile:deck().slice(0,24),bin:[],seen:[[],[]],h:[[H.C.c(2),H.C.d(4)],[H.C.s(7),H.C.h(4)]]});H.classicResult(s,[H.C.h(13),H.C.d(12)],[H.C.s(11),H.C.c(3)],{red:0,score:[2,1],lines:['定向调节　更换所有数字牌','摊牌　♥K ♦Q ／ ♠J ♣3　红 13 · 黑 7　你胜','你 · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公告：更换所有数字牌'},{sel:'.flipin .row',label:'补进的花牌 ♥K、♦Q 已打出'},{sel:'.verdict',label:'红 13 > 黑 7，你胜'},{sel:'.scores .score',idx:0,label:'议点 2 ∶ 1'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]}
,
{key:'policy:6',shots:[
 {file:'rule-policy-6-1.jpg',title:'互通有无：只公开「红 / 黑牌」张数，不翻开任何牌',
  caption:'第 1 轮你执红，互通有无抽到公开「红 / 黑牌张数」：公告写着你有 3 红 1 黑，DeepSeek 有 2 红 2 黑。它只给出数量，不翻开任何一张牌：你知道对席有两张红牌，却不知道它们的点数，也不知道对席这轮会出哪张。',
  notes:['本轮公告：红 / 黑牌 · 你 3/1 · DeepSeek 2/2。','你的手牌：♥9、♦4、♠6、♥2，确实是 3 红 1 黑，对席的手牌没有翻开。','统计描述的是开轮时的原手牌；出牌后持有情况会改变。','确认扣牌；不要因为「对席有两张红牌」就断定他一定打红牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:6},{r:1});Object.assign(s,{r:1,red:0,score:[0,0],phase:'commit',turn:0,base:'plain',evt:{id:6,text:'互通有无　红 / 黑牌 · 你 3/1 · DeepSeek 2/2'},sel:[],sp:'',seen:[[],[]],queue:[],lines:['互通有无　红 / 黑牌 · 你 3/1 · DeepSeek 2/2'],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(9),H.C.d(4),H.C.s(6),H.C.h(2)],[H.C.c(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公开统计：你 3 红 1 黑，对席 2 红 2 黑'},{sel:'.hand',label:'你的手牌吻合统计；对席牌面没有公开'},{sel:'[data-a="ok"]',label:'按自己的牌决定扣牌'}]},
 {file:'rule-policy-6-2.jpg',title:'换成「花牌 / 王牌」张数：每轮只抽一种指标',
  caption:'第 2 轮你执黑，这轮公开的是「花牌 / 王牌张数」：你有 2 张花牌、0 张王；DeepSeek 有 1 张花牌、1 张王。不同轮次会抽到不同指标（总点数、奇偶数、红黑数、花牌王数、大小张数或最大极差），而且每轮只公开其中一种。',
  notes:['本轮公告：花牌 / 王牌 · 你 2/0 · DeepSeek 1/1。','议点 1 ∶ 1，你执黑。','你的手牌 ♥Q、♠K、♦5、♣7：两张花牌（Q、K）、没有王。','已选 ♠K（花牌）；统计只描述开轮手牌。','确认扣牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:6},{r:2});Object.assign(s,{r:2,red:1,score:[1,1],phase:'commit',turn:0,base:'plain',evt:{id:6,text:'互通有无　花牌 / 王牌 · 你 2/0 · DeepSeek 1/1'},sel:[H.C.s(13)],sp:'',seen:[[],[]],queue:[],lines:['互通有无　花牌 / 王牌 · 你 2/0 · DeepSeek 1/1'],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(12),H.C.s(13),H.C.d(5),H.C.c(7)],[H.C.s(6),H.C.small,H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'本轮只公开：花牌 / 王牌张数'},{sel:'.scores',label:'议点 1 ∶ 1，你执黑'},{sel:'.hand',label:'你有 2 张花牌、0 张王'},{sel:'.hand .pc.select',label:'已选 ♠K：其中一张花牌'},{sel:'[data-a="ok"]',label:'扣牌确认'}]}
]},
{key:'policy:7',shots:[
 {file:'rule-policy-7-1.jpg',title:'低位妥协 · 向下取整分支：7.5 变 7，红黑打平',
  caption:'第 3 轮你执红，低位妥协这次抽到「均点向下取整」：红组 ♥7、♦8 平均 7.5，向下取整为 7；黑组 ♠7 也是 7，于是本来红胜的牌变成平局，双方各得 1 议点。负平均点同样向负无穷取整（如 −3.5 → −4）。',
  notes:['本轮公告：均点向下取整。','亮牌 ♥7、♦8 对 ♠7。','裁定栏显示 ⌊15÷2⌋ = 7：向下取整符号，与通常的 ⌈⌉ 向上取整不同。','红 7 = 黑 7，平局，两席各 +1：议点 2 ∶ 1 变 3 ∶ 2。','确认结算并继续。'],
  setup:(H)=>{const s=H.roundsClassic({policy:7},{r:3});Object.assign(s,{r:3,red:0,phase:'commit',turn:0,base:'plain',score:[2,1],evt:{id:7,floor:true,text:'低位妥协　均点向下取整'},pile:deck().slice(0,24),bin:[],seen:[[],[]],h:[[H.C.c(2),H.C.d(4)],[H.C.s(6),H.C.c(3)]]});H.classicResult(s,[H.C.h(7),H.C.d(8)],[H.C.s(7)],{red:0,score:[3,2],lines:['低位妥协　均点向下取整','摊牌　♥7 ♦8 ／ ♠7　红 7 · 黑 7　平局','你 · 平局 +1','DeepSeek · 平局 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'本轮公告：均点向下取整'},{sel:'.flipin .row',label:'♥7、♦8 对 ♠7'},{sel:'.verdict',label:'⌊15÷2⌋ = 7，与黑 7 打平'},{sel:'.scores',label:'平局各 +1：你 3 ∶ 2'},{sel:'[data-a="next"]',label:'结算并补牌'}]},
 {file:'rule-policy-7-2.jpg',title:'低位妥协 · 较小均点胜分支：红 5 反而赢黑 9',
  caption:'第 5 轮你执红，公告改为「较小的均点胜」。两色都有牌时不再比谁更大：红组 ♥4、♦5 均点 (4+5)÷2=4.5 向上取整为 5，黑组 ♠9、♣8 均点 8.5 向上取整为 9；较低的红方（你）反而胜出。单色先胜与王翻转仍照常处理。',
  notes:['本轮公告：较小的均点胜。','亮牌 ♥4、♦5 对 ♠9、♣8。','均点仍按向上取整：红 5、黑 9。','两色都有牌时较小均点胜，所以红 5 胜黑 9，你 +1，议点 2 ∶ 2。','确认结算并补牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:7},{r:5});Object.assign(s,{r:5,red:0,phase:'commit',turn:0,base:'plain',score:[1,2],evt:{id:7,low:true,text:'低位妥协　较小的均点胜'},pile:deck().slice(0,24),bin:[],seen:[[],[]],h:[[H.C.c(2),H.C.d(4)],[H.C.s(6),H.C.c(3)]]});H.classicResult(s,[H.C.h(4),H.C.d(5)],[H.C.s(9),H.C.c(8)],{red:0,score:[2,2],lines:['低位妥协　较小的均点胜','摊牌　♥4 ♦5 ／ ♠9 ♣8　红 5 · 黑 9　你胜','你 · 胜出 +1']});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'本轮公告：较小的均点胜'},{sel:'.flipin .row',label:'♥4、♦5 对 ♠9、♣8'},{sel:'.verdict',label:'红 5 < 黑 9，较低的红方胜出'},{sel:'.scores',label:'你 +1，议点 2 ∶ 2'},{sel:'[data-a="next"]',label:'结算并补牌'}]}
]},
{key:'policy:8',shots:[
 {file:'rule-policy-8-1.jpg',title:'风云突变 · 本轮交换阵营：只变身份，不变手牌',
  caption:'第 3 轮按自然轮换本该轮到你执红，但「风云突变」抽到「本轮交换阵营」：计分牌上变成你执黑、DeepSeek 执红——只在本轮生效。交换的只是红黑身份，手牌与牌面颜色完全没变；下一轮按自然轮换恢复，不累计这次交换。',
  notes:['本轮公告：本轮交换阵营。','计分牌上你标为黑、DeepSeek 标为红（原本这轮该你执红）。','手牌与有效值没有改变：仍是 ♥8、♠9、♦4、♣5 按牌面颜色分组。','交换阵营只影响谁的阵营颜色算作「己色」，例如均点归属与战斗行动强度。','确认扣牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:8},{r:3});Object.assign(s,{r:3,red:1,score:[1,1],phase:'commit',turn:0,base:'plain',evt:{id:8,text:'风云突变　本轮交换阵营'},sel:[],sp:'',seen:[[],[]],queue:[],lines:['风云突变　本轮交换阵营'],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(8),H.C.s(9),H.C.d(4),H.C.c(5)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公告：本轮交换阵营'},{sel:'.scores',label:'本轮临时变为你执黑、对席执红'},{sel:'.hand',label:'手牌与颜色完全没变'},{sel:'[data-a="ok"]',label:'按临时身份扣牌'}]},
 {file:'rule-policy-8-2.jpg',title:'风云突变 · 混合重发：位置全变，只在本轮生效',
  caption:'第 4 轮抽到「混合重发」：双方 8 张手牌混在一起重新各发 4 张，张数不变但位置全部改变。公告只发生这一支变化，没有同时交换阵营或加入临时扩展；你需要按重发后的牌重新安排扣牌。',
  notes:['本轮公告：混合重发。','红黑身份保持自然轮换（第 4 轮你执黑）。','混洗重发后的四张手牌 ♥2、♠K、♦7、♣Q；已选 ♥2。','最近记录也写入了本轮方针公告。','确认扣牌。'],
  setup:(H)=>{const s=H.roundsClassic({policy:8},{r:4});Object.assign(s,{r:4,red:1,score:[2,1],phase:'commit',turn:0,base:'plain',evt:{id:8,text:'风云突变　混合重发'},sel:[H.C.h(2)],sp:'',seen:[[],[]],queue:[],lines:['风云突变　混合重发'],reveals:[],pile:deck().slice(0,30),bin:[],h:[[H.C.h(2),H.C.s(13),H.C.d(7),H.C.c(12)],[H.C.s(6),H.C.h(5),H.C.d(9),H.C.c(2)]]});H.show(s);return s.phase;},
  ann:[{sel:'.panel > .gold.event-line',label:'公告：本轮混合重发'},{sel:'.scores',label:'第 4 轮红黑身份照常轮换'},{sel:'.hand',label:'混洗重发后的手牌'},{sel:'.panel > div.hint',idx:1,label:'最近记录：风云突变 · 混合重发'},{sel:'[data-a="ok"]',label:'按重发后的牌扣牌'}]}
]}
//__END__
];
