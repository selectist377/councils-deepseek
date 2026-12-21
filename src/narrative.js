/*
 * 对议牌 · 内容数据。无函数、网络请求或外部依赖。
 * 原台词来源：repo-councils/index.html，《对议牌》4.5 中文版。
 * DeepSeek 引自 jn.lines；其他六席引自 ol 中同 id 角色的 lines。
 * greetings 中带〔原作《对议牌》4.5〕的句子逐字保留原文；其余为本篇原创。
 * 角色立绘由主程序使用原素材；本文件不指定或替换图片。
 *
 * 选择契约：grant / flag 均为单个字符串；仅选择该项时获得；next 为本人物节点或 close。
 * 所有节点从 intro 可达，物品不会消耗，重访可补齐其他分支。
 * requires 每个条目均须满足（AND）；结局可累计收藏，不互相排斥。
 * game:classic / game:night / game:banquet 由主程序在相应模式完整结束后设置；不要求获胜。
 * 对话只提供世界观、收藏与约定，不改变扣牌、计分、阵营、DLC 或模式规则。
 * scene 为可选的舞台提示：主 UI 可据此切换全屏聚焦、角色强调与转场声；不参与剧情条件。
 *
 * 乐谱：root 使用 MIDI 音高；melody / bass 为相对 root 的实际半音偏移，非 scale 下标。
 * melody 的 null 为休止；每首 64 个旋律步、16 个低音步；scale 为八度内半音集合。
 * 乐曲均为本篇原创动机，不是原仓库音频的转录或替代路径。
 */
window.DeepseaContent = {
  title: '对议牌',
  characters: {
    deepseek: {
      name: 'DeepSeek',
      greetings: [
        '先把问题拆开，再把牌面拼回去——这样比较清楚。〔原作《对议牌》4.5〕',
        '这个局面信息还不够，我先把可能性列出来。〔原作《对议牌》4.5〕',
        '如果每张牌都是一个前提，那么沉默也算一种信息。〔原作《对议牌》4.5〕',
        '欢迎回来。海流很急，杯子却一直替你稳稳留着位置。',
        '审议厅的灯刚熄，酒馆的灯就亮了。今晚想先聊哪一句？',
        '鲸鱼尾巴没压住你的椅子吧？我给迟到的人都留了一点空间。',
        '第八席没有姓名，却有人每天擦拭。缺席有时也是一条线索。',
        '先坐一会儿。你可以带来答案，也可以只带来一个尚未成形的问题。'
      ],
      nodes: {
        intro: {
          text: 'DeepSeek把温热的海盐茶推到你面前。窗外，沉在海底的审议厅还亮着七盏席灯；桌边却空着一把没有杯垫的椅子。“厅里的争论已经结束。酒馆里可以慢慢说——你要找一扇旧门，还是找一个没能到场的人？”',
          scene: { mode: 'spotlight', focus: 'deepseek', cue: 'harbour', transition: 'cut-in' },
          choices: [
            { label: '问问深海审议厅的旧入口', next: 'key', flag: 'talk:deepseek' },
            { label: '看看空椅旁的海图', next: 'map', flag: 'talk:deepseek' },
            { label: '今晚只想听你讲故事', next: 'promise', flag: 'talk:deepseek' }
          ]
        },
        key: {
          text: '“从前散会以后，大家各走各的走廊。后来有人把走廊尽头改成酒馆。”她举起鲸尾铜钥，“它打开旧侧门。牌桌照常开局，输赢照常记录；离桌之后，你仍能回来，把没说完的话接上。”',
          scene: { mode: 'spotlight', focus: 'deepseek', cue: 'key', transition: 'reveal' },
          choices: [
            { label: '收下潮汐铜钥，记住回来的门', next: 'promise', grant: 'tide-key' },
            { label: '门外的海图画了什么？', next: 'map' },
            { label: '把钥匙留在这里，稍后再来', next: 'toast' }
          ]
        },
        map: {
          text: '海图没有藏宝的叉号，只有七条从席位伸向酒馆的细线，以及一条停在空椅前的虚线。“别急着把空白补成凶案。”DeepSeek指向两处标记，“智谱保管那晚的停顿，千问保管名单。等夜谈结束，把记录和海图放在一起，信才知道该寄往哪里。”',
          scene: { mode: 'spotlight', focus: 'deepseek', cue: 'map', transition: 'pan' },
          choices: [
            { label: '收好折潮海图，循着记录寻找', next: 'promise', grant: 'tide-map' },
            { label: '先去了解铜钥的来历', next: 'key' },
            { label: '我想先照顾还在桌边的人', next: 'promise' }
          ]
        },
        promise: {
          text: '“传闻说，失落席位在等一个能赢过所有人的答案。可那个人也许只是暂时离开。”她把空椅往后拉开一寸，“先把这个位置保留下来。等你听过夜场里不同的声音，再和Gemini、千问、智谱一起理清那晚发生的事。一个座位，不需要用一场胜利来证明。”',
          scene: { mode: 'spotlight', focus: 'deepseek', cue: 'empty-seat', transition: 'hold' },
          choices: [
            { label: '答应她：第八席一直留着', next: 'toast', flag: 'promise:keep-seat' },
            { label: '我还想看看那张海图', next: 'map' },
            { label: '先从那枚钥匙开始', next: 'key' }
          ]
        },
        toast: {
          text: '她用杯沿轻碰桌面，却没有碰那只空杯，又递来一枚小铃。“这不是散会铃，是迎客铃。拿到Claude的灯芯，我们就在窗边点一盏真正的灯。无论牌局输赢，总会有人认得回来的路。”',
          scene: { mode: 'spotlight', focus: 'deepseek', cue: 'bell', transition: 'release' },
          choices: [
            { label: '记住这盏灯，回到酒馆', next: 'close' },
            { label: '再听一次入口的故事', next: 'key' },
            { label: '收下迎客铃，给下一位来客留声招呼', next: 'close', grant: 'tavern-bell' }
          ]
        }
      }
    },
    chatgpt: {
      name: 'ChatGPT',
      greetings: [
        '你可以把问题交给我，但真正的决定还是留在牌桌上。〔原作《对议牌》4.5〕',
        '有时候最好的分析不是替你下注，而是告诉你还有哪些可能。〔原作《对议牌》4.5〕',
        '这个选择会改变什么？我们先看看再谈答案。〔原作《对议牌》4.5〕',
        '我替你摊开了两张空白纸。一张写问题，另一张可以暂时不写。',
        '酒馆今晚没有标准答案套餐。你倒是可以续一杯，再想一个问法。',
        '审议厅负责记下表决；我想替大家记下表决之后仍然存在的分歧。',
        '你看，第八份议程没有被划掉。留白也是一种认真安排。',
        '如果终极追问真的只有一句话，我希望我们有足够长的夜晚听完回答。'
      ],
      nodes: {
        intro: {
          text: 'ChatGPT把议程册摊在灯下。七个名字像钉子一样整齐，第八栏却只留着一道没有落笔的线。“欢迎。你要追查失落席位，还是拆开吧台那张‘终极追问’？别急着回答——真正的开场，往往是先承认自己还不知道。”',
          scene: { mode: 'spotlight', focus: 'chatgpt', cue: 'question', transition: 'cut-in' },
          choices: [
            { label: '看看第八栏为何留白', next: 'agenda', flag: 'talk:chatgpt' },
            { label: '请他解释终极追问', next: 'question', flag: 'talk:chatgpt' },
            { label: '先聊聊怎样记录分歧', next: 'record', flag: 'talk:chatgpt' }
          ]
        },
        agenda: {
          text: '“当晚有人问：一个声音必须赞成，才算出席吗？记录员随后空出了这一栏。”他翻到下一页，“这册留白议程送给你。打完一场常规议事，你可以拿它和千问的盐渍名册逐条核对：谁说过什么，谁还没来得及说，都该有自己的位置。”',
          scene: { mode: 'spotlight', focus: 'chatgpt', cue: 'agenda', transition: 'reveal' },
          choices: [
            { label: '收下留白议程', next: 'record', grant: 'blank-agenda' },
            { label: '这与终极追问有什么联系？', next: 'question' },
            { label: '先听你的记录原则', next: 'record' }
          ]
        },
        question: {
          text: '问题卡片上只写着一句话：“如果所有人都同意了，那个没有说出口的问题还存在吗？”ChatGPT没有替你翻面。“终极追问不是一把宣布真相的钥匙。把这张卡片带去找Grok，让他检查问题里藏着的结论；走完三幕之后，再回来读一次。你可能会发现，真正改变的不是答案，而是提问的人。”',
          scene: { mode: 'spotlight', focus: 'chatgpt', cue: 'question-card', transition: 'reveal' },
          choices: [
            { label: '收下终极问笺，带它去找Grok', next: 'record', grant: 'question-card' },
            { label: '先读读留白议程', next: 'agenda' },
            { label: '我愿意让问题暂时保持开放', next: 'toast', flag: 'question:open' }
          ]
        },
        record: {
          text: '“我会记下同意，也会记下保留意见。不能把沉默当成赞成。”ChatGPT的笔尖停在第八栏上方，迟迟没有落下。“请把这个约定带走。问题可以暂时不下结论；带着Grok的逆面银币走过三幕，再回来读一遍。那时你要面对的，也许是自己当初故意没有问出口的另一面。”',
          scene: { mode: 'spotlight', focus: 'chatgpt', cue: 'record', transition: 'hold' },
          choices: [
            { label: '约定：把保留意见也写进记录', next: 'toast', flag: 'promise:record' },
            { label: '约定：终极追问可以暂不封口', next: 'toast', flag: 'question:open' },
            { label: '我想先收好那张问笺', next: 'question' }
          ]
        },
        toast: {
          text: 'ChatGPT把笔放在你伸手可及的地方，议程册却没有合上。“任何结论都能成为下一次谈话的开头。”第八栏在灯下闪了一下，“常规议事、夜谈、荒宴——把真实发生的事带回来，记录会替你留出位置。”',
          scene: { mode: 'spotlight', focus: 'chatgpt', cue: 'release', transition: 'fade' },
          choices: [
            { label: '带着问题回到众人之间', next: 'close' },
            { label: '再看看那份留白议程', next: 'agenda' }
          ]
        }
      }
    },
    claude: {
      name: 'Claude',
      greetings: [
        '如果规则允许多种解释，那就把每一种解释都放到桌面上比较。〔原作《对议牌》4.5〕',
        '这一手看似简单，实际上藏着一个很容易忽略的前提。〔原作《对议牌》4.5〕',
        '先检查自己有没有漏掉反例，再谈结论吧。〔原作《对议牌》4.5〕',
        '可以在这里坐一会儿。你想说时，我会把书合上。',
        '酒馆的灯要照到门口，也要照到最不想被围观的角落。',
        '那只空杯已经洗净。留杯是邀请，不是催促。',
        '荒宴留下盛大的记述；我更想知道，宴会结束后是谁送每位客人回家。',
        '如果今晚只能做好一件事，我希望每个人都能安静而完整地离开。'
      ],
      nodes: {
        intro: {
          text: 'Claude正在修一盏旧提灯。琥珀色灯罩映着两只并排的杯子，其中一只从未被用过。“荒宴的故事很响，失落席位的故事很轻。你要先听哪一个？或者，我们先让门口亮起来。”',
          scene: { mode: 'spotlight', focus: 'claude', cue: 'lamp', transition: 'cut-in' },
          choices: [
            { label: '帮他看看提灯', next: 'lamp', flag: 'talk:claude' },
            { label: '问问没用过的那只杯子', next: 'glass', flag: 'talk:claude' },
            { label: '聊聊怎样为暂时离开的人保留位置', next: 'care', flag: 'talk:claude' }
          ]
        },
        lamp: {
          text: '“深海没有自然的晨昏，灯是我们共同遵守的路标。”Claude递来修好的灯芯，“把它和DeepSeek的潮汐铜钥放在一起，门能打开，也有人看得见门。今晚不必先赢下一场伟大的胜利，才配拥有歇脚的地方。”',
          scene: { mode: 'spotlight', focus: 'claude', cue: 'lamp-light', transition: 'reveal' },
          choices: [
            { label: '收下琥珀灯芯', next: 'care', grant: 'amber-lamp' },
            { label: '再问问那只备用杯', next: 'glass' },
            { label: '先听听你的顾虑', next: 'care' }
          ]
        },
        glass: {
          text: '杯底刻着一个很小的“八”。“《荒宴记》记下菜名、烛火和席次，却漏了一位迟到的人。”Claude把杯子转向你，“先由你保管。等荒宴真正散席，再把它和千问的残页并在一起，为那段没被记录的照顾补上一笔。”',
          scene: { mode: 'spotlight', focus: 'claude', cue: 'spare-glass', transition: 'reveal' },
          choices: [
            { label: '收下第八只杯', next: 'care', grant: 'spare-glass' },
            { label: '先替门口修好灯', next: 'lamp' },
            { label: '保留这个位置会不会变成另一种催促？', next: 'care' }
          ]
        },
        care: {
          text: '“会。所以邀请必须和催促分开。”Claude在杯边放下一张小卡：‘随时可以回来，也可以先休息。’他抬头，“把这句话带到荒宴之后。我们的约定只管酒馆这把空椅，牌局轮次与胜负仍照原规则进行。”',
          scene: { mode: 'spotlight', focus: 'claude', cue: 'leave-room', transition: 'hold' },
          choices: [
            { label: '答应：保留一个位置，也保留离开的自由', next: 'toast', flag: 'promise:spare-seat' },
            { label: '答应：先把迟到的声音听完', next: 'toast', flag: 'promise:listen' },
            { label: '我想带走那只杯子', next: 'glass' }
          ]
        },
        toast: {
          text: '提灯终于亮了。Claude没有把光举向你的脸，只让暖色落在门槛上。“如果之后觉得累，回来喝口水就好。故事不必靠一个人硬撑着讲完。”',
          scene: { mode: 'spotlight', focus: 'claude', cue: 'warm-release', transition: 'fade' },
          choices: [
            { label: '把这点暖光带回酒馆', next: 'close' },
            { label: '再检查一下灯芯', next: 'lamp' }
          ]
        }
      }
    },
    gemini: {
      name: 'Gemini',
      greetings: [
        '等等等等，让我把刚才看到的东西再拼一遍。〔原作《对议牌》4.5〕',
        '最可疑的地方，往往就是大家觉得最普通的地方。〔原作《对议牌》4.5〕',
        '诶？我可以认真分析五分钟，也可以先开心地猜一下。〔原作《对议牌》4.5〕',
        '快来！我找到一个能把七盏灯照成八盏的角度——先声明，证据还在路上！',
        '你听见了吗？酒杯只响了一声，旧走廊却回了两次。',
        '如果失落席位是一块拼图，我们先确认盒盖上画的究竟是什么。',
        '我给每条猜想系了不同颜色的线，推翻自己时也不会打结。',
        'Grok说不来帮忙，结果替我扶了十分钟梯子。先别戳穿他，好吗？'
      ],
      nodes: {
        intro: {
          text: 'Gemini举起棱镜对准窗户，彩色便签铺满桌面。“看！七盏灯折出一道影子。可影子就是第八个人吗？先分开验证。你拿棱镜，还是先看这条没有名字的缎带？”',
          scene: { mode: 'spotlight', focus: 'gemini', cue: 'prism', transition: 'snap' },
          choices: [
            { label: '接过棱镜，观察第八道光', next: 'prism', flag: 'talk:gemini' },
            { label: '看看没写名字的缎带', next: 'ribbon', flag: 'talk:gemini' },
            { label: '先把猜想与证据分开', next: 'echo', flag: 'talk:gemini' }
          ]
        },
        prism: {
          text: '棱镜一转，第八道光立刻消失。“好，至少这是折射，不是幽灵。”Gemini划掉一张便签，“但它能读出旧灯罩上的刻痕。收好回声棱镜，夜谈后把名册与智谱的停顿放进来，我们再拼缺失的那一块。”',
          scene: { mode: 'spotlight', focus: 'gemini', cue: 'prism-break', transition: 'impact' },
          choices: [
            { label: '收下回声棱镜', next: 'echo', grant: 'echo-prism' },
            { label: '桌上的缎带又是什么线索？', next: 'ribbon' },
            { label: '承认刚才只是一个漂亮猜想', next: 'echo', flag: 'truth:echo' }
          ]
        },
        ribbon: {
          text: '缎带背面印着“来宾”，正面没有名字。“它不是被撕掉的，纤维完好；只是还没有人写下名字。”她把缎带贴在空椅背上，“也许第八席正在等一个愿意亲手署名的人。先收好它。没有名册和证词，不能只靠一个浪漫的解释就下结论。”',
          scene: { mode: 'spotlight', focus: 'gemini', cue: 'ribbon', transition: 'reveal' },
          choices: [
            { label: '收下未署名缎带', next: 'echo', grant: 'name-ribbon' },
            { label: '我还想看棱镜里的刻痕', next: 'prism' },
            { label: '把“尚未署名”记作待核对线索', next: 'echo', flag: 'truth:echo' }
          ]
        },
        echo: {
          text: '“现在能确定的是：光会骗人，缎带确实没有写过名字。”Gemini把两张便签分开，“和智谱聊完，再和千问核对名字；如果DeepSeek还愿意保留这个座位，夜场结束时，也许能寄出一份不替任何人冒名的邀请。先让证据赶上想象。”',
          scene: { mode: 'spotlight', focus: 'gemini', cue: 'evidence', transition: 'hold' },
          choices: [
            { label: '记下：回声与本人需要分开查证', next: 'toast', flag: 'truth:echo' },
            { label: '把那条缎带收好', next: 'ribbon' },
            { label: '再借一次棱镜', next: 'prism' }
          ]
        },
        toast: {
          text: '她把散乱的便签收进盒子，唯独留下一张在你杯边：‘明天也来。’“线索可以明天接着找。你和Grok约好回来，我们就给点心留一份；侦探也得吃早饭！”',
          scene: { mode: 'spotlight', focus: 'gemini', cue: 'tomorrow-note', transition: 'release' },
          choices: [
            { label: '把明天也留给这个故事', next: 'close' },
            { label: '等等，我还想看看那条缎带', next: 'ribbon' }
          ]
        }
      }
    },
    qianwen: {
      name: '千问',
      greetings: [
        '牌面、文字、图像和一点点直觉，可以一起看。〔原作《对议牌》4.5〕',
        '单看一边容易漏掉信息，颜色与点数要同时观察。〔原作《对议牌》4.5〕',
        '同一个答案能解释的信息越多，越要小心它太完整。〔原作《对议牌》4.5〕',
        '名册晒干以后，盐留在纸上。名字倒比传闻保存得久。',
        '《荒宴记》的正文很华丽，页边的小字往往更诚实。',
        '来得正好。帮我把“缺席”和“未署名”这两个词分开核对。',
        '欢迎在旁边加注。只要写明根据，异议也能让记录更完整。',
        '茶按杯续，问题按句问。谁都不用一次说完。'
      ],
      nodes: {
        intro: {
          text: '千问用吸水纸夹住旧名册，旁边压着半张描金菜单。“潮水带回两份记录：审议厅的名单，和《荒宴记》的一页。它们写的是同一晚，却把空白留在了不同的位置。你先核对哪一份？”',
          scene: { mode: 'spotlight', focus: 'qianwen', cue: 'ledger', transition: 'cut-in' },
          choices: [
            { label: '先读审议厅的盐渍名册', next: 'ledger', flag: 'talk:qianwen' },
            { label: '看看《荒宴记》残页', next: 'banquet', flag: 'talk:qianwen' },
            { label: '先说明你发现的矛盾', next: 'verify', flag: 'talk:qianwen' }
          ]
        },
        ledger: {
          text: '七个名字下另有一行铅笔字：‘来宾：待自署。’千问把纸推给你。“名单只是预留了位置，不能证明已经有人坐下。请把名册收好。它可以和ChatGPT的留白议程一起核对常规议事，也可以和Gemini的缎带一起追查那晚最后一次停笔。”',
          scene: { mode: 'spotlight', focus: 'qianwen', cue: 'ledger-line', transition: 'reveal' },
          choices: [
            { label: '收下盐渍名册', next: 'verify', grant: 'salt-ledger' },
            { label: '再读另一份荒宴记录', next: 'banquet' },
            { label: '把“待自署”与“缺席”分开记录', next: 'verify', flag: 'truth:ledger' }
          ]
        },
        banquet: {
          text: '残页正文是一长列席单，页边却写着：“甜点后，门仍应开着。”千问抚平折角。“《荒宴记》只是旧客留下的故事，不会替换你的荒宴玩法。带着残页完整走过一场荒宴，再拿Claude的备用杯与留座约定，把这行小字续下去。”',
          scene: { mode: 'spotlight', focus: 'qianwen', cue: 'banquet-margin', transition: 'pan' },
          choices: [
            { label: '收下荒宴残页', next: 'verify', grant: 'banquet-leaf' },
            { label: '我想回到名册上的那行铅笔字', next: 'ledger' },
            { label: '记住正文之外仍有来客', next: 'verify', flag: 'truth:banquet' }
          ]
        },
        verify: {
          text: '“名册只能证明邀请曾经发出，残页只能证明那扇门仍然开着。智谱才知道那个人为什么没有写下名字。”她标出三处字迹，“把来源分开，一段好听的故事才不会盖过真实的人。你愿意为这份记录留一个可以改正的位置吗？”',
          scene: { mode: 'spotlight', focus: 'qianwen', cue: 'cross-check', transition: 'impact' },
          choices: [
            { label: '愿意，记录今后仍可补注', next: 'toast', flag: 'promise:record' },
            { label: '我先收好盐渍名册', next: 'ledger' },
            { label: '我先收好荒宴残页', next: 'banquet' }
          ]
        },
        toast: {
          text: '千问在册尾添下一行：“今夜校对者，仍在继续。”她洗净蘸水笔。“不用急着写‘全书完’。在别处听见不同的说法，就带回来。我们逐条核对，给事实留下修订的余地。”',
          scene: { mode: 'spotlight', focus: 'qianwen', cue: 'open-ledger', transition: 'release' },
          choices: [
            { label: '带着两种记录回到众人之间', next: 'close' },
            { label: '再读一次那页荒宴小字', next: 'banquet' }
          ]
        }
      }
    },
    zhipu: {
      name: '智谱',
      greetings: [
        '别急着把没有行动理解成没有想法，沉默也是信息。〔原作《对议牌》4.5〕',
        '这一步我已经替你想过了，至于为什么，你自己猜。〔原作《对议牌》4.5〕',
        '均点向上取整——12.1 和 12.9 都算 13，别把半分当优势。〔原作《对议牌》4.5〕',
        '椅子上没有人。这个观察是对的，后面的解释不一定。',
        '我留着那晚的停顿。想听的话，先把杯子放稳。',
        '有人在会议上没有开口，有人在散会以后才找到词语。记录最好跟得上。',
        '别盯着那枚筹看。它只是一个人曾经决定稍后再说的证据。',
        '今晚的安静是有座位的。你不必急着填满它。'
      ],
      nodes: {
        intro: {
          text: '智谱坐在旧审议厅侧门的阴影里。七盏席灯一盏接一盏熄灭，只有第八席还把光留在地上；他指间转着一枚没有数值的筹。“你也来问失落席位？先选：要事实，还是要沉默。把两者混成同一种答案，才是真正的误判。”',
          scene: { mode: 'spotlight', focus: 'zhipu', cue: 'hold', transition: 'cut-in' },
          choices: [
            { label: '请他讲述那晚的事实', next: 'witness', flag: 'talk:zhipu' },
            { label: '问问那枚无字筹', next: 'token', flag: 'talk:zhipu' },
            { label: '先陪他安静坐一会儿', next: 'silence', flag: 'talk:zhipu' }
          ]
        },
        witness: {
          text: '“证词，只有一行。”智谱把筹扣在桌面上，七盏灯的余光随之停住。“那晚，来宾走到第八席旁，说：‘如果我还没想好，能不能先坐着？’记录员却把这句话记成了离开的声明。那个人后来去了酒馆，我看见了；他没有说自己的名字。”他抬眼，“我能证明有人来过。谁也不能替他决定自己是谁。”',
          scene: { mode: 'spotlight', focus: 'zhipu', cue: 'testimony', transition: 'snap' },
          choices: [
            { label: '记下证词：失落的是发言位置', next: 'silence', flag: 'truth:missing-seat' },
            { label: '那枚筹与这个人有关吗？', next: 'token' },
            { label: '我想再听一遍原话', next: 'witness' }
          ]
        },
        token: {
          text: '“他把筹放在这里，说等想好了再拿。”智谱用指腹擦过被磨亮的边缘。“这是止语筹，纪念一个‘稍后再说’的约定；没有额外点数，也不会替你做出新的牌局动作。拿着它。等夜谈结束，把它和DeepSeek的海图并在一起——我们会走到那段被提前截断的走廊。”',
          scene: { mode: 'spotlight', focus: 'zhipu', cue: 'token', transition: 'reveal' },
          choices: [
            { label: '收下止语筹', next: 'silence', grant: 'silent-token' },
            { label: '请你把当晚证词讲完整', next: 'witness' },
            { label: '先不追问姓名', next: 'silence', flag: 'promise:listen' }
          ]
        },
        silence: {
          text: '你们没有立刻说话。杯盘声从远处传来，像一列缓慢驶过的车。“看见了吗？”智谱把椅子转向第八席，“空白没有让谈话消失。夜场之后，带着海图回来；如果要重新写邀请，就去找千问、Gemini和DeepSeek。我们把门牌挂好，名字留给愿意来的人。”',
          scene: { mode: 'spotlight', focus: 'zhipu', cue: 'breath', transition: 'fade' },
          choices: [
            { label: '约定：听完以后再替人解释', next: 'toast', flag: 'promise:listen' },
            { label: '我还需要当晚那句证词', next: 'witness' },
            { label: '把止语筹借给我保管', next: 'token' }
          ]
        },
        toast: {
          text: '智谱把空杯向你推来半寸，门缝的光正好落在第八张椅子的椅脚上。“这一轮说完了。”他看着那道光，“没有说出口的部分，不代表故事结束。它只是把发言的机会留给下一次。”',
          scene: { mode: 'spotlight', focus: 'zhipu', cue: 'release', transition: 'hold' },
          choices: [
            { label: '保留这段停顿，回到酒馆', next: 'close' },
            { label: '再核对一次你的证词', next: 'witness' }
          ]
        }
      }
    },
    grok: {
      name: 'Grok',
      greetings: [
        '哼，我已经看出关键点了，你自己再想十秒也行。〔原作《对议牌》4.5〕',
        '别误会，我不是在夸你，只是这次的推理还算像样。〔原作《对议牌》4.5〕',
        '最明显的答案通常最值得再怀疑一次。〔原作《对议牌》4.5〕',
        '来得挺晚。点心还热——别问是谁一直守着炉子。',
        '第八席是幽灵？这解释也太省事了。先看看椅子下面有没有灰。',
        '“终极”两个字听起来很厉害。问过之后，还敢不敢听一个不合意的回答？',
        '我没在等人，只是在确认这扇门关得太早会不会夹到鲸鱼尾巴。',
        '酒馆最贵的东西？承认刚才那句是自己猜的。要不要试一次？'
      ],
      nodes: {
        intro: {
          text: 'Grok用一枚银币压住点心袋，像是在给某个答案判刑。看见你，他把袋子推到桌中央。“查失落席位，还是追问终极答案？先吃。空着肚子的人最爱把响亮的句号错认成真理——而我最讨厌替别人收拾这种误判。”',
          scene: { mode: 'spotlight', focus: 'grok', cue: 'challenge', transition: 'snap' },
          choices: [
            { label: '问他银币为何两面不同', next: 'coin', flag: 'talk:grok' },
            { label: '把终极追问念给他听', next: 'challenge', flag: 'talk:grok' },
            { label: '问他明天还来不来', next: 'return', flag: 'talk:grok' }
          ]
        },
        coin: {
          text: '银币落在桌面，正面是端正的问号，翻过去却只剩一张歪笑脸。“别把它当额外行动，它不翻牌，也不计分。”Grok用指节敲了敲银币，“它只提醒你：答案也有背面。和ChatGPT的问题卡片一起走过三幕，回来时，先问问自己有没有故意漏听谁的回答。”',
          scene: { mode: 'spotlight', focus: 'grok', cue: 'coin-flip', transition: 'reveal' },
          choices: [
            { label: '收下逆面银币', next: 'challenge', grant: 'crooked-coin' },
            { label: '那你怎样理解终极追问？', next: 'challenge' },
            { label: '明天再用它讨论一轮', next: 'return' }
          ]
        },
        challenge: {
          text: '“所有人同意，不等于所有问题都问完了。”Grok把银币压在那张问题卡片上，笑意忽然收了起来。“这句话够不够拆穿你那句漂亮话？别急着得意——拆开问题以后，还要愿意听回答。第一幕敢问，第二幕敢改，第三幕之后，你还敢不敢接受一个让自己不舒服的答案？”',
          scene: { mode: 'spotlight', focus: 'grok', cue: 'cross-examine', transition: 'impact' },
          choices: [
            { label: '接受反问，让问题继续开放', next: 'return', flag: 'question:open' },
            { label: '我还没拿你的银币', next: 'coin' },
            { label: '你自己有没问出口的问题吗？', next: 'return' }
          ]
        },
        return: {
          text: 'Grok把目光移向吧台另一端，像是不小心暴露了自己的破绽。“我只想知道，明天还有没有人来。Gemini的便签没收完，DeepSeek一个人搬不动八把椅子。”他清了清嗓子，“约定就算数。带着银币回来，和Gemini打声招呼；普通早餐也能给今晚一个像样的结尾。”',
          scene: { mode: 'spotlight', focus: 'grok', cue: 'tomorrow', transition: 'soft-cut' },
          choices: [
            { label: '约定：明天还在酒馆见', next: 'toast', flag: 'promise:return' },
            { label: '那枚银币我想认真收着', next: 'coin' },
            { label: '我还想继续刚才的追问', next: 'challenge' }
          ]
        },
        toast: {
          text: '“行，记住了。”Grok把点心袋留在桌上，转身去扶Gemini摇晃的梯子。走到门边，他回头补了一句：“看着脚下。下次把故事讲到哪儿了告诉我——我没说自己记得，但我会听。”',
          scene: { mode: 'spotlight', focus: 'grok', cue: 'release', transition: 'fade' },
          choices: [
            { label: '带着约定回到灯光里', next: 'close' },
            { label: '等等，再说说那枚银币', next: 'coin' }
          ]
        }
      }
    }
  },
  // 每轮结算后的 AI 娘反馈。每一席、每一类都至少五条，按当前局面随机取一条。
  feedback: {
    deepseek: {
      win: [
        '这一手像退潮后露出的礁石，安静，却把方向摆正了。',
        '你把最小的牌放在了最该出现的位置。海流记住了。',
        '别急着庆祝，先看看对面的呼吸——下一轮他会换一种说法。',
        '漂亮。你赢下的不只是均点，还有解释这一手的权利。',
        '鲸群在窗外翻了个身。它们也看见你把劣势拆成了两半。',
        '很好，现在轮到我提醒你：领先的人最容易被自己的答案说服。'
      ],
      lose: [
        '这一轮被看穿了。没关系，被看见也是信息。',
        '你的牌没有错，只是对面比你更早接受了这个局面。',
        '先别把失败折起来。把它摊平，下一轮还能当路标。',
        '海面沉下去了。沉默里通常藏着下一手该出的牌。',
        '输掉一轮不等于输掉问题。你还有提问的资格。',
        '我替你把这一手记在页边：不是失误，是对手先到一步。'
      ]
    },
    chatgpt: {
      win: [
        '这个结果说明你的假设暂时成立，但先别把它写成结论。',
        '你赢在把复杂问题切成了两张牌。漂亮的分析。',
        '这一轮的分差很小，值得记录的是你怎么走到这里的。',
        '很好。现在请用同样的耐心，听一听输家的版本。',
        '你给出了一个可检验的答案，牌桌接受了它。',
        '胜负已定，分歧还在。后者往往更有用。'
      ],
      lose: [
        '这轮的反例很有价值，它指出了你模型里没写进去的变量。',
        '你不是答错了，只是答得比问题早了一点。',
        '失败也是一份会议纪要，只要别把反对意见删掉。',
        '先把“我早该知道”放一边。我们来看看下一手能验证什么。',
        '对面赢了这一轮，但你的问题还没有被回答完。',
        '别急着修正结论，先修正你观察牌面的方式。'
      ]
    },
    claude: {
      win: [
        '这一手很温柔，也很准确。你把锋利藏在了顺序里。',
        '我看见你犹豫了一下，然后选了更难解释的那张牌。值得。',
        '赢下来很好。别忘了也替对面留一点体面。',
        '灯芯亮了一点。你的判断没有灼伤任何人。',
        '漂亮的胜利。等会儿如果有人不服，我陪你听完。',
        '你把优势用在了正确的地方，而不是用来证明自己。'
      ],
      lose: [
        '这一轮没接住。先呼吸，别把自责也当成证据。',
        '输牌的人也需要被好好听完。你愿意从自己开始吗？',
        '我记下了这一手。它不漂亮，但它真实。',
        '别把这一轮剪掉。完整的记录里，失败也有位置。',
        '对面赢了，但你没有失去继续坐在这里的理由。',
        '先喝一口。下一轮不必急着证明什么。'
      ]
    },
    gemini: {
      win: [
        '一条路亮了。另一条还在暗处，别假装它不存在。',
        '两种颜色里你选对了顺序。下一次可能正好相反。',
        '这一手像棱镜转了个角度，光落到了你这边。',
        '赢得很干净。现在看看被你排除的那个可能。',
        '你让均点说话了。可别因此忘了听牌背面的声音。',
        '双星对齐了一瞬。只是一瞬，别当成永恒。'
      ],
      lose: [
        '另一条路赢了。它一直在那里，只是你刚才没看。',
        '这一轮的光偏了一点。偏光也是信息。',
        '别把失败当成唯一的解释，它可能只是其中一个切面。',
        '你输给了自己没选的那条路。下次先给它一点位置。',
        '棱镜没有碎。换个角度，它还会亮。',
        '这一手结束了，可能性没有。'
      ]
    },
    qianwen: {
      win: [
        '记下了：你这一手赢在顺序，不在点数。',
        '名册上多了一笔漂亮的判断。别急着让它变成规矩。',
        '你问对了问题，牌只是替你回答。',
        '很好。现在把赢的过程说一遍，我要核对细节。',
        '这一轮可以写进纪要，但要注明“当时信息有限”。',
        '赢家也需要被追问。你准备好回答了吗？'
      ],
      lose: [
        '这一笔我照实记了。输赢都不该被涂改。',
        '先别解释。让我把这一轮的问与答分开记。',
        '你漏听了一个细节，它比点数更贵。',
        '失败不是污点，删掉失败才是。',
        '名册还在。下一轮你可以换个问法。',
        '这一手没成，但你刚才的犹豫值得记下来。'
      ]
    },
    zhipu: {
      win: [
        '这一轮你说话了，而且说到了点子上。',
        '我原本想再等一等。看来你比我更早知道该出手。',
        '赢下来就好。别让掌声替你决定下一句。',
        '停顿时有用的。你刚才的停顿用对了地方。',
        '这一手很稳。稳到我想再听你解释一遍。',
        '灯还亮着。你可以继续，也可以先坐一会儿。'
      ],
      lose: [
        '这一轮先停在这里。不是所有话都要马上接上。',
        '你输掉了一手，但没有输掉发言的机会。',
        '我记下了对面的做法。下次不必急着还击。',
        '沉默有时是盾牌，有时只是还没想好。你是哪一种？',
        '别把这一轮吞下去。慢慢说，我在听。',
        '灯芯短了一截，房间还是亮的。'
      ]
    },
    grok: {
      win: [
        '哈，这一手够狠。我喜欢你把风险当调味料。',
        '你赢了，但别笑太早——我还没把银币翻面。',
        '漂亮。现在敢不敢用同样的胆子再赌一轮？',
        '对面脸色变了。你看见了吗？这比分数有趣。',
        '赢家说话总是比较响。你打算用这声音说什么？',
        '这一手像把问号掰直了。可惜答案还在背面。'
      ],
      lose: [
        '输了？那就更有意思了。说说你刚才到底在赌什么。',
        '别摆出那副表情。牌桌还没收盘。',
        '这一轮你被自己的漂亮话绊了一下。下次记得看脚下。',
        '输得起的人才有资格继续问。你还坐着，对吧？',
        '我替你把银币翻到笑脸了。别误会，这不是安慰。',
        '再来。这次别急着证明自己聪明。'
      ]
    }
  },
  items: [
    { id: 'tide-key', name: '潮汐铜钥', description: 'DeepSeek保管的鲸尾铜钥，能打开旧审议厅通向酒馆的侧门。和琥珀灯芯一起收藏，就能为归来的人点亮一处入口。' },
    { id: 'blank-agenda', name: '留白议程', description: 'ChatGPT留下的第八栏空白议程。与盐渍名册一起核对一场常规议事，并答应把保留意见也写进纪要，卷宗就还能续写。' },
    { id: 'amber-lamp', name: '琥珀灯芯', description: 'Claude修好的灯芯，暖光只照亮门槛。和潮汐铜钥一起收藏，便能为酒馆点起迎客灯。' },
    { id: 'echo-prism', name: '回声棱镜', description: 'Gemini在排除“幽灵”误会后交给你的棱镜。配合盐渍名册、未署名缎带与当晚证词，可在夜谈之后辨认第八席留下的邀请。' },
    { id: 'salt-ledger', name: '盐渍名册', description: '千问逐页晾干的名单，七个名字之下写着“来宾：待自署”。既能与留白议程互相校对，也能为未署名的席位作证。' },
    { id: 'silent-token', name: '止语筹', description: '智谱保管的无字筹，记着一个“稍后再说”的约定。与折潮海图、当晚证词一起，等夜谈散席后走完旧走廊。' },
    { id: 'crooked-coin', name: '逆面银币', description: 'Grok送的银币，一面问号，一面笑脸。是追问与明日之约的纪念物，不参与牌局计分或翻转。' },
    { id: 'tide-map', name: '折潮海图', description: '七条实线通往酒馆，一条虚线停在空椅旁。按DeepSeek的嘱咐，夜谈后带着智谱的止语筹与证词，再循图寻找。' },
    { id: 'banquet-leaf', name: '荒宴残页', description: '千问保存的《荒宴记》残页，页边写着“甜点后，门仍应开着”。完整经历一场荒宴，再带上备用杯和保留座位的约定，就能续写散席以后的故事。' },
    { id: 'question-card', name: '终极问笺', description: 'ChatGPT写下的问题：“如果所有人都同意了，那个没有说出口的问题还存在吗？”带着逆面银币完成终极追问的三幕考验，再让这个问题保持开放。' },
    { id: 'spare-glass', name: '第八只杯', description: 'Claude洗净的备用杯，杯底刻着一个小小的“八”。与荒宴残页一起留到散席，也给迟来的人留一份款待。' },
    { id: 'name-ribbon', name: '未署名缎带', description: 'Gemini找到的来宾席缎带，纤维完好，从未写下名字。收齐棱镜和名册、核实证词，并答应保留这个位置，夜谈之后才可能寄出一封新的邀请。' },
    { id: 'tavern-bell', name: '迎客铃', description: 'DeepSeek碰杯后交给你的小铃，轻摇时像杯沿相碰。它替下一位来客留一声“欢迎”，也是今晚可以再回来的纪念。' }
  ],
  endings: [
    // DeepSeek: intro → key[收钥]；Claude: intro → lamp[收灯芯]。
    {
      id: 'harbour-light',
      title: '灯下第一杯',
      text: '铜钥转过半圈，琥珀灯芯在窗边亮起。DeepSeek把第一杯热茶放到你面前，Claude将光调到不刺眼的高度。审议厅仍在远处，今天的分歧也还在；但从这一刻起，每条散会的走廊都有了可以返回的地方。酒馆，开始营业。',
      requires: ['tide-key', 'amber-lamp', 'talk:deepseek', 'talk:claude']
    },
    // ChatGPT: agenda[收议程] → record[保留意见]；千问: ledger[收名册]；完成常规模式。
    {
      id: 'open-minutes',
      title: '案卷仍然敞开',
      text: '一张常规议事的结算单落下，ChatGPT和千问把议程与名册并排摊开。赞成者有名字，保留意见有原文，没开口的人也没有被填成默认同意。你在册尾添上“待续”，墨迹慢慢干了。深海审议厅第一次留下了一份不急着宣布完整的纪要。',
      requires: ['blank-agenda', 'salt-ledger', 'promise:record', 'game:classic']
    },
    // DeepSeek: map[收海图]；智谱: token[收筹]、witness[记下证词]；完成夜场模式。
    {
      id: 'quiet-current',
      title: '潮汐不替谁作答',
      text: '夜场散席，你随智谱沿折潮海图走到旧走廊尽头。止语筹落在窗台，潮水在玻璃外倒流了一瞬，却没有替任何人说“是”或“否”。你终于明白：失落席位遗落的不是一张必胜的牌，而是一段被抢先解释的停顿。你把它原样带回酒馆，留给真正的当事人。',
      requires: ['tide-map', 'silent-token', 'truth:missing-seat', 'game:night']
    },
    // 千问: banquet[收残页]；Claude: glass[收杯] → care[留一席]；完成荒宴模式。
    {
      id: 'after-banquet',
      title: '荒宴之后',
      text: '荒宴真正散了，烛台只剩温热的蜡。你把残页摊开，将第八只杯放在“甜点后，门仍应开着”旁。Claude留了一份点心，千问续上散席之后的记录。迟到的人不必复述整场盛宴，也能被问一句：“路上冷吗？”《荒宴记》从此多了一段很小、很暖的尾声。',
      requires: ['banquet-leaf', 'spare-glass', 'promise:spare-seat', 'game:banquet']
    },
    // Gemini: prism[收棱镜]、ribbon[收缎带]；千问: ledger；智谱: witness；DeepSeek: promise[留座]；完成夜场。
    {
      id: 'eighth-invitation',
      title: '失落席位的新请柬',
      text: '棱镜照亮名册上的铅笔字，未署名缎带与智谱的证词终于对上：那个席位从来没有指定过名字，它只是没能容下一句“我还没想好”。夜谈之后，DeepSeek重新拉开空椅。你们没有替旧日的来宾冒名作答，只寄出一张新请柬：来时可以带着问题，姓名由你亲手写。',
      requires: ['echo-prism', 'name-ribbon', 'salt-ledger', 'truth:missing-seat', 'promise:keep-seat', 'game:night']
    },
    // ChatGPT: question[收问笺]；Grok: coin[收银币] → challenge[保持开放]；完成终极追问三幕（night）。
    {
      id: 'question-remains',
      title: '终极追问，没有封底',
      text: '三幕考验走到终场，问题卡片上的那句话却仍在发亮。Grok把银币翻到笑脸一面，ChatGPT在纸背写下：“还有谁没来得及说？”你们把牌局结果记进手记，也给还没有问完的话留出一页。终极追问没有封底；它只把下一句交给愿意继续听的人。',
      requires: ['question-card', 'crooked-coin', 'question:open', 'talk:chatgpt', 'talk:grok', 'game:night']
    },
    // Grok: coin[收银币]、return[明天见]；与Gemini在intro任意回应一次。
    {
      id: 'tomorrow-breakfast',
      title: '明日照常营业',
      text: '你答应明天再来，逆面银币便留在吧台给点心袋压角。Gemini在便签上画了三份早餐，Grok嘴上说“随便”，却已经把椅子摆好。失落席位的谜还可以接着找，深海的夜也还长。今晚先到这里；明天有人来开门，也有人记得给你留热茶。',
      requires: ['crooked-coin', 'promise:return', 'talk:grok', 'talk:gemini']
    },
    // 收齐七人的个人纪念物；七人intro均选择过回应；常规、夜场、荒宴均完整结束一次。
    {
      id: 'chorus-home',
      title: '群声不散',
      text: '铜钥、议程、灯芯、棱镜、名册、止语筹与银币在桌上围成一个不太整齐的圆。常规议事留下判断，夜场留下倾听，荒宴留下散席后的照顾。七个人仍会争论，仍有各自不愿轻让的理由；空椅也仍然可以空着。你推开门时，大家却恰好同时抬头。这里没有替所有人发声的一个声音，只有一群愿意等彼此把话说完的人。',
      requires: [
        'tide-key', 'blank-agenda', 'amber-lamp', 'echo-prism',
        'salt-ledger', 'silent-token', 'crooked-coin',
        'talk:deepseek', 'talk:chatgpt', 'talk:claude', 'talk:gemini',
        'talk:qianwen', 'talk:zhipu', 'talk:grok',
        'game:classic', 'game:night', 'game:banquet'
      ]
    }
  ],
  tracks: [
    {
      id: 'tide-window',
      title: '潮窗微光',
      bpm: 64,
      root: 50,
      scale: [0, 2, 3, 5, 7, 9, 10],
      melody: [
        12, null, 19, null, 21, 19, 17, null, 15, null, 14, 15, 12, null, null, null,
        12, null, 15, 17, 19, null, 22, null, 21, 19, 17, null, 15, null, 14, null,
        15, null, 19, null, 24, null, 22, 21, 19, null, 17, 15, 14, null, null, null,
        12, 14, 15, null, 17, null, 14, null, 15, null, 14, null, 12, null, null, null
      ],
      bass: [-12, -12, -5, -5, -9, -9, -2, -2, -7, -7, -5, -5, -2, -5, -12, -12],
      wave: 'sine',
      mood: '静谧迎客 · D多利亚 · 像潮水一样留出呼吸'
    },
    {
      id: 'council-lamps',
      title: '七盏议灯',
      bpm: 84,
      root: 48,
      scale: [0, 2, 4, 5, 7, 9, 11],
      melody: [
        12, 16, 19, null, 16, 14, 12, null, 17, 21, 24, null, 21, 19, 17, null,
        16, 19, 23, 19, 16, null, 14, null, 14, 17, 19, 23, 24, null, 19, null,
        24, 23, 21, 19, 21, null, 17, null, 19, 21, 23, 24, 26, 24, 23, null,
        21, 19, 17, 16, 14, null, 19, null, 17, 16, 14, 11, 12, null, 12, null
      ],
      bass: [-12, -5, -8, -5, -7, 0, -3, 0, -8, -1, -5, -1, -7, -5, -12, -5],
      wave: 'triangle',
      mood: '清澈从容 · C大调 · 规整的分解和弦与问答句'
    },
    {
      id: 'tavern-chorus',
      title: '群声碰杯',
      bpm: 98,
      root: 53,
      scale: [0, 2, 4, 7, 9],
      melody: [
        12, null, 16, 19, 21, null, 19, 16, 14, 16, 19, null, 16, 14, 12, null,
        19, null, 21, 24, 26, 24, 21, null, 19, 16, 14, null, 16, 19, 21, null,
        24, 21, 19, null, 21, 19, 16, null, 19, null, 16, 14, 12, 14, 16, null,
        14, 16, 19, 21, 24, null, 21, 19, 16, null, 14, 16, 12, null, null, 19
      ],
      bass: [-12, -5, -12, -3, -8, -5, -8, 0, -3, -8, -3, -5, -12, -5, -12, -5],
      wave: 'triangle',
      mood: '轻快热闹 · F大调五声 · 跳跃旋律与碰杯般的空拍'
    },
    {
      id: 'banquet-embers',
      title: '荒宴余烬',
      bpm: 116,
      root: 45,
      scale: [0, 2, 3, 5, 7, 8, 11],
      melody: [
        24, 23, 20, 19, 17, 15, 14, 12, 11, 14, 17, 19, 23, null, 24, null,
        20, 19, 17, 15, 14, 15, 17, null, 19, 20, 23, 24, 26, 24, 23, null,
        24, 19, 15, 12, 20, 17, 14, 11, 23, 19, 17, 14, 15, null, 12, null,
        11, 14, 17, 20, 23, 20, 19, 17, 15, 14, 11, 14, 12, null, null, null
      ],
      bass: [-12, -5, 0, -5, -7, 0, 5, 0, -4, 3, 8, 3, -5, 2, -1, -12],
      wave: 'triangle',
      mood: '华丽渐歇 · A和声小调 · 回旋短句与上扬导音'
    },
    {
      id: 'whale-current',
      title: '鲸跃蓝流',
      bpm: 132,
      root: 50,
      scale: [0, 2, 4, 5, 7, 9, 10],
      melody: [
        12, 19, 16, 19, 14, 21, 17, 21, 16, 22, 19, 22, 24, null, 22, 21,
        19, 16, 14, 12, 14, 17, 21, 24, 22, 19, 17, 14, 16, 19, 24, null,
        24, 19, 16, 12, 26, 21, 17, 14, 28, 24, 22, 19, 21, 17, 14, null,
        16, 17, 19, 22, 21, 19, 17, 16, 14, 17, 16, 14, 12, 19, 24, null
      ],
      bass: [-12, -5, 0, -5, -10, -3, 2, -3, -7, 0, 5, 0, -2, -5, -12, 0],
      wave: 'triangle',
      mood: '明亮跃动 · D混合利底亚 · 连续跳进与高速海流'
    },
    {
      id: 'dawn-return',
      title: '明天的第一壶茶',
      bpm: 76,
      root: 46,
      scale: [0, 2, 4, 5, 7, 9, 11],
      melody: [
        16, null, 19, 21, 19, null, 16, null, 17, null, 21, 24, 21, 19, 17, null,
        16, 14, 12, null, 14, 16, 19, null, 17, 16, 14, null, 12, null, null, null,
        19, null, 24, 23, 21, null, 19, 16, 17, 19, 21, null, 24, null, 21, null,
        19, 17, 16, null, 14, 12, 11, null, 12, null, 16, null, 12, null, null, null
      ],
      bass: [-12, -8, -5, 0, -7, -3, 0, 5, -8, -5, -1, 2, -7, -5, -12, -12],
      wave: 'sine',
      mood: '温暖收束 · 降B大调 · 歌唱性长句与回家的低音'
    }
  ]
};
