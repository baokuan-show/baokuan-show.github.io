/* 爆款提詞器 — 人設草稿工具。文案、公式與程式皆為新寫，不沿用其他提詞工具。 */
(function () {
  const KEY = 'gaoqian_v1';
  const RECOVERY = 'gaoqian_v1_recovery';
  const STEPS = 8;
  const APP_VERSION = '2026.12.21';

  const TRAITS = ['直球', '溫和', '先講結論', '先講故事', '帶著笑', '慢一點', '像聊天'];
  const VALUES = ['把話說清楚', '尊重對方節奏', '家人一起決定', '長期信任', '不誇大', '先聽再說'];
  const PROS = ['能把複雜的事收成一句', '觀察入微', '做事有後手', '願意先做給別人看', '穩定出勤', '會接話'];
  const CONS = ['步調偏快', '不太喜歡繞圈', '容易一次講太多', '不愛出鏡', '容易分心', '怕冷場就補話'];
  const CON_NOTE = {
    '步調偏快': '可以拍成「我怎麼把一次講完的習慣改成先問一句」。',
    '不太喜歡繞圈': '適合開頭就給結論，再補一個例子。',
    '容易一次講太多': '一支片只留一個問題，其餘放下一支。',
    '不愛出鏡': '用手上的物件、環境聲和旁白就夠。',
    '容易分心': '用一個固定開場句，把片子收回來。',
    '怕冷場就補話': '留白也是節奏，字幕可以代替多講的那句。'
  };
  const VIDEOS = ['口播', '生活片段', '圖卡講解', '兩人對談'];
  const THEMES = [
    { id: 'well', name: '墨綠', color: '#0C4F45' },
    { id: 'night', name: '深藍', color: '#1B3A4B' },
    { id: 'camp', name: '橄欖綠', color: '#3D4A28' },
    { id: 'paper', name: '咖啡', color: '#5C3B2E' }
  ];
  const VOICE = {
    ENTJ: '先講結論，句子短，適合把一件複雜的事收成一個決定。',
    ENTP: '喜歡拆常見講法，適合用問句開頭，但要收成一個可執行的點。',
    ENFJ: '會帶著人往前，適合先點出對方的處境，再給一步。',
    ENFP: '故事感強，適合從一個畫面進來，記得中段收斂成一件事。',
    ESTJ: '步驟清楚，適合清單和核對，不要堆形容詞。',
    ESTP: '反應快，適合現場片段，少預告、多讓觀眾看到當下。',
    ESFJ: '在意對方感不感受得到，適合對話式，不要變成說教。',
    ESFP: '畫面活，適合生活片段帶一句觀點，不要只剩熱鬧。',
    INTJ: '結構穩，適合先給框架再舉一個例子。',
    INTP: '會追問前提，適合把一個模糊詞講清楚。',
    INFJ: '語氣慢，適合長一點的故事，但開頭仍要進入處境。',
    INFP: '在意價值，適合先講為什麼在意，再講做法。',
    ISTJ: '可靠、具體，適合核對清單和前後步驟。',
    ISTP: '動手派，適合示範一個小動作，少空話。',
    ISFJ: '細心，適合把容易被忽略的細節指出來。',
    ISFP: '感覺準，適合用一個安靜的畫面說話。'
  };

  const QUIZ = [
    q('EI', 'E', 'I', '拍完一支短片，你下一步比較想？', '立刻跟觀眾聊', '先把句子改順再發'),
    q('EI', 'E', 'I', '很多人同時問問題時，你通常？', '越問越有精神', '要先安靜一下再回'),
    q('EI', 'E', 'I', '跟夥伴討論內容時，你多半？', '邊講邊把結論帶出來', '先聽完，稍後再補重點'),
    q('SN', 'S', 'N', '解釋一件事，你習慣？', '用步驟和可以核對的項目', '用一個具體的生活畫面'),
    q('SN', 'S', 'N', '找下一支題材，你多半從？', '這週真實發生的問題', '一個突然冒出來的比喻'),
    q('SN', 'S', 'N', '你希望觀眾帶走？', '一個回家可以做的小檢查', '一種看事情的角度'),
    q('TF', 'T', 'F', '對方說「我有點怕談這個」，你先？', '幫他拆成下一步', '先接住情緒'),
    q('TF', 'T', 'F', '要不要把一句話放進稿子，你在意？', '邏輯站不站得住', '有沒有打到你在意的人'),
    q('TF', 'T', 'F', '看到夥伴的稿太滿，你會？', '指出哪一句會誤導', '先問他想照顧誰，再一起改'),
    q('JP', 'J', 'P', '你的發文節奏比較像？', '這週主題先排好', '遇到值得講的再拍'),
    q('JP', 'J', 'P', '面對這份人設表，你？', '想填完再開始用', '先填能用的，之後再補'),
    q('JP', 'J', 'P', '一支片的結尾你偏好？', '收成一個明確的下一步', '留一點開放，看對方想問什麼')
  ];

  const CRITERIA = [
    { name: '對得上處境', ask: '觀眾能不能對到自己的一個真實情境，而不是一句口號？' },
    { name: '只留一個問題', ask: '這支片是不是只處理一個問題，其餘留到下一支？' },
    { name: '像這個人會說的', ask: '語氣、視角和帳號類型，像不像這份人設？' },
    { name: '拍得出畫面', ask: '有沒有看得到的行為、物件或可以核對的步驟？' },
    { name: '守住界線', ask: '有沒有保證、誇大，或踩到這個產業的紅線？' },
    { name: '結尾是邀請', ask: '收尾是不是邀請對方想一想或來聊聊，而不是逼人立刻行動？' }
  ];

  const INSURANCE_GUARD = [
    '不推薦特定商品，也不比較商品名稱。',
    '不承諾報酬、不保證理賠結果、不說買了就一定安心。',
    '不點名、不貶低任何保險公司或同業。',
    '稅務只說明名詞和該準備的資料，不提供少繳、免繳或規避稅負的做法。',
    '不留電話號碼，不把個人手機寫進腳本。',
    '提醒觀眾：實際保障以保單條款為準。',
    '行動呼籲用「我們」，例如「歡迎隨時找我們聊聊」。'
  ].join('\n');

  const GENERAL_GUARD = [
    '不寫沒有根據的保證，不用「一定」「永久」「零風險」「百分之百有效」這類說法。',
    '效果、前後差異、收入或學習成果只能當個人經驗，並註明不是每個人都一樣。',
    '遵守平台規則：不誤導、不用恐慌換點擊、不用未授權的他人畫面。',
    '不留電話號碼。',
    '邀約用邀請，不逼人立刻下單或留下個資。'
  ].join('\n');

  const CHANGELOG = [
    {
      version: '2026.12.21',
      date: '2026-12-21',
      items: [
        '主題改成多套可選公式，每套附秒數節奏與多層合規行動呼籲。保險主題寫得更細。',
        '加入六大選題評估標準，選題、產出前和提示詞都會用到。',
        '經營建議改成內容支柱比例、起步系列、CTA 策略、注意事項。自訂主題不會重複顯示。',
        '新增內容視角與帳號類型，並帶進提示詞。舊備份缺欄位時自動補預設值。',
        '切換步驟會捲到該步驟開頭。900px 以下改用柔和的底部選單。',
        '加入新版本提示條、站內更新紀錄，以及可加入主畫面的圖示。'
      ]
    },
    {
      version: '2026.11.07',
      date: '2026-11-07',
      items: [
        '初版上線：人設、靈感、提示詞、經營建議與備份。',
        '改為藝世錄的奶油底、奶茶卡片與古董金邊線。',
        '卡片、按鈕與輸入框改成圓角，邊線改淡，並加上柔和陰影。'
      ]
    }
  ];

  function q(axis, a, b, text, aLabel, bLabel) {
    return { axis, a, b, text, aLabel, bLabel };
  }

  function formula(id, name, body, pace, ctas) {
    return { id, name, body, pace, ctas };
  }

  function topic(id, label, formulas, advice) {
    return { id, label, formulas, advice, formula: formulas[0].body, cta: formulas[0].ctas[1] || formulas[0].ctas[0] };
  }

  const INSURANCE_TOPICS = [
    topic('claim', '理賠故事', [
      formula('claim-stuck', '卡住的那一刻', '用一個去識別的情境開頭：當時家人真正卡住的是哪一個問題，例如不知道先找誰、哪一份文件還沒找到。中段只講要先弄懂的一件事。不要演出結果一定如願，也不要比較公司。人名、醫院、金額能省就省。', '20–30 秒：前 3 秒進入卡住的畫面，中段約 18 秒只講一個觀念，最後 5 秒邀請。', ['輕：你當時最卡住的是找文件，還是不知道問誰？可以留言。', '中：歡迎隨時找我們聊聊，我們陪你把情境對回該看的文件。', '合規：實際保障以保單條款為準。這支片不推薦任何商品，也不保證理賠結果。']),
      formula('claim-docs', '資料先攤開', '開頭說「先不要急著下結論」。中段列出這類情境通常要先找出的資料類型，例如事故經過、就醫紀錄、既有契約，用白話說明為什麼要先對資料。不示範填寫結果，不說備齊就一定能領。', '短影音分段：0–3 秒提出先對資料；3–20 秒講三類資料各解決什麼疑問；20–30 秒請觀眾回家找找看，並提醒以條款為準。', ['輕：你家裡現在找得到契約放在哪裡嗎？', '中：歡迎隨時找我們聊聊，我們一起把該準備的資料列出來。', '合規：資料齊不齊，不代表結果。實際仍以保單條款為準。']),
      formula('claim-word', '聽起來像保證的那句', '挑一句常聽到、聽起來很安心的話，拆成「這句話沒說到的條件」。中段請觀眾回到自己的契約看定義，而不是聽轉述。不點名任何人，不貶低同業。', '30–45 秒：前 5 秒重述那句話，中段拆條件，最後提醒條款，並用「我們」收尾。', ['輕：你還聽過哪一句很像保證的話？', '中：歡迎隨時找我們聊聊，我們陪你把那句話對回文件。', '合規：不保證理賠，不推薦商品，不點名保險公司。'])
    ], {
      pillars: '理賠故事約占這個主題的一半；另外一半用醫療觀念和家庭角色，避免帳號只剩個案。',
      series: '起步三支：①卡住的那一刻 ②資料先攤開 ③聽起來像保證的那句。一支只留一個問題。',
      cta: '先請觀眾對自己的處境，再邀請找我們聊聊。每一支都補上「以保單條款為準」。',
      notes: '去識別。不演出圓滿結局，不比較公司，不放電話。'
    }),
    topic('medical', '醫療險觀念', [
      formula('med-mix', '兩個常被混在一起的詞', '挑兩個常被一起講、其實在問不同事情的觀念，用一個生活例子分開。不推薦方案，不說買了就夠。結尾請觀眾想自己最不清楚的是哪一塊。', '20–30 秒：3 秒點出兩個詞，中段各用一句生活例子，最後請觀眾選自己卡住的那一個。', ['輕：這兩個詞，你比較想先搞懂哪一個？', '中：歡迎隨時找我們聊聊你最想先搞懂的那一塊。', '合規：不推薦商品，不說買了就夠。實際保障以保單條款為準。']),
      formula('med-ask', '回家可以問的一個問題', '開頭給一個回家就能問家人的問題，例如「這筆費用發生時，我們家先看哪一份文件」。中段說明這個問題在釐清什麼，不給標準答案。', '短影音分段：0–4 秒丟出問題；4–22 秒說明問題在問什麼；22–30 秒請觀眾先問家人，不要急著做決定。', ['輕：這個問題，你家裡誰比較答得出來？', '中：歡迎隨時找我們聊聊，我們陪你把問題問清楚。', '合規：問題是用來釐清，不是用來推銷。以保單條款為準。']),
      formula('med-clause', '條款要自己對的地方', '講一個「口頭說明不能取代文件」的觀念。中段示範該看的是定義、除外或期間這類欄位名稱，不朗讀特定契約，不暗示看完就一定懂所有情況。', '30–45 秒：先說口頭和文件的差別，再指出一個該自己對的欄位，最後邀請一起看文件。', ['輕：你比較常聽說明，還是自己翻文件？', '中：歡迎隨時找我們聊聊你想先對的那一欄。', '合規：不代替條款，不保證理解之後就有保障。'])
    ], {
      pillars: '觀念拆解為主，約七成；生活提問約三成。不要用疾病名稱堆恐懼。',
      series: '起步三支：①兩個混在一起的詞 ②回家可以問的一個問題 ③條款要自己對的地方。',
      cta: '請觀眾選一個最不清楚的觀念。邀請用「我們」，並提醒以條款為準。',
      notes: '講完一個觀念就停。不推薦方案，不說買了就安心。'
    }),
    topic('care', '長照/退休', [
      formula('care-who', '誰會需要被陪', '從一個未來的生活畫面開頭：家裡誰可能需要被陪、陪的人是誰。中段只談要先講開的一件事，不把長照講成單一答案，不談報酬。', '20–30 秒：畫面 5 秒，中段一個問題，結尾邀請家人一起想。', ['輕：你家裡這件事，現在是誰在扛？', '中：歡迎隨時找我們聊聊家裡現在的照顧安排。', '合規：不承諾照顧結果，不推薦商品。以保單條款為準。']),
      formula('care-month', '一個月的生活怎麼排', '用「一個月裡有哪些固定要處理的事」來問，例如陪伴、交通、家裡的日常。中段只拆其中一項，不報價，不把準備說成已經足夠。', '短影音分段：0–4 秒進入一個月的畫面；4–22 秒只拆一項；22–30 秒請觀眾寫下自己的那一項。', ['輕：你想先排的是陪伴、交通，還是日常開銷？', '中：歡迎隨時找我們聊聊你想先排的那一項。', '合規：數字只用來提問，不用來保證。以條款為準。']),
      formula('care-talk', '先把對話打開', '講一次家庭對話為什麼容易停在「以後再說」。中段給一個今晚就能問的句子，不替家人做決定。', '30–40 秒：先講對話卡在哪，再給一句問法，最後邀請把這句話帶回家。', ['輕：這句話，你會先問誰？', '中：歡迎隨時找我們聊聊，我們陪你把這句問句修順。', '合規：不催促購買，不承諾未來一定如何。'])
    ], {
      pillars: '生活畫面與家庭對話為主。準備觀念約四成，其餘談誰來照顧、怎麼開口。',
      series: '起步三支：①誰會需要被陪 ②一個月先排哪一項 ③今晚就能問的一句話。',
      cta: '請觀眾帶一個問題回家問家人。不要用報酬收尾。',
      notes: '不把長照講成單一答案。不談報酬，不放電話。'
    }),
    topic('legacy', '傳承與稅務常識', [
      formula('legacy-word', '一個名詞影響誰', '挑一個名詞，講它會影響家裡的誰。中段只說明這個名詞在問什麼，不提供少繳或免繳的做法。需要判斷時，請觀眾先問合格的稅務或法律專業。', '20–30 秒：名詞 3 秒，影響誰約 15 秒，最後請觀眾先弄懂名詞，不急著做決定。', ['輕：這個名詞，你家裡誰聽過？', '中：歡迎隨時找我們聊聊你想先弄懂的那個名詞。', '合規：只說明名詞，不提供規避稅負的做法。必要時請洽合格專業人士。']),
      formula('legacy-docs', '家裡先找出哪些文件', '開頭說先找文件、先不要下結論。中段列兩到三類常見文件，說明各自幫助家人看懂什麼。不示範個案結果。', '短影音分段：0–4 秒說先找文件；4–22 秒講文件類型；22–30 秒提醒判斷交給專業，並邀請聊聊。', ['輕：這些文件，你知道放在哪裡嗎？', '中：歡迎隨時找我們聊聊，我們陪你把文件清單列出來。', '合規：清單不是個案結論。不談少繳或免繳。']),
      formula('legacy-when', '什麼時候該問專業的人', '講一個「自己先懂名詞，判斷另找專業」的界線。中段舉一個不該在短片裡下結論的情況，語氣平穩，不製造恐慌。', '30–45 秒：先講界線，再舉一個該停下來的情況，最後邀請先把名詞弄懂。', ['輕：你現在比較想先懂名詞，還是先找文件？', '中：歡迎隨時找我們聊聊你卡在名詞還是文件。', '合規：不代替稅務或法律判斷，不點名任何機構。'])
    ], {
      pillars: '名詞說明與文件準備為主。不把稅務內容做成操作教學。',
      series: '起步三支：①一個名詞影響誰 ②先找出哪些文件 ③什麼時候該問專業的人。',
      cta: '邀請對方先弄懂一個名詞。判斷題請對方去問合格專業人士。',
      notes: '一次只講一個名詞。不說這樣做就不用繳，不放電話。'
    }),
    topic('family', '家庭保障檢視', [
      formula('family-role', '先畫家庭角色', '用家庭角色開頭：誰是經濟來源、誰需要被照顧。中段只把角色畫出來，不報價、不推薦方案。', '20–30 秒：角色畫面，中段兩個角色，結尾請觀眾回家畫自己的。', ['輕：你家裡現在最需要被看見的是誰？', '中：歡迎隨時找我們聊聊你們家現在最想先看的是誰。', '合規：不報價，不推薦方案。以保單條款為準。']),
      formula('family-gap', '只留一個缺口問題', '角色畫完後，只問一個缺口：如果這個角色暫時無法處理家裡的事，哪一件日常會先停住。不把缺口說成一定發生。', '短影音分段：0–4 秒重述角色；4–22 秒只問一個缺口；22–30 秒邀請家人一起看，不催促。', ['輕：那一件會先停住的日常，你想到的是什麼？', '中：歡迎隨時找我們聊聊這個缺口要先看哪一份文件。', '合規：缺口是提問，不是恐嚇，也不是購買理由的保證。']),
      formula('family-decide', '家人一起決定', '講一次家庭討論為什麼要讓相關的人在場。中段給一個開會前可以先寫下的問題，不替家庭做決定。', '30–40 秒：先講為什麼要一起談，再給一個會前問題，最後邀請帶回家。', ['輕：這件事，你家裡通常是誰先開口？', '中：歡迎隨時找我們聊聊，我們陪你把會前問題寫下來。', '合規：不催促成交，不點名同業，以條款為準。'])
    ], {
      pillars: '角色與對話約六成，缺口提問約四成。一支片不要把所有家人都講完。',
      series: '起步三支：①先畫家庭角色 ②只留一個缺口問題 ③家人一起決定。',
      cta: '請觀眾先指出想看的那一位家人，再邀請找我們聊聊。',
      notes: '先畫角色，再談缺口。不報價，不推薦方案。'
    }),
    topic('money', '理財常識', [
      formula('money-reserve', '預備金是拿來問的', '講預備金是先問「家裡若有一筆臨時支出，哪一筆錢可以先動」。中段只釐清這個問法，不推薦標的，不說報酬，不保證結果。', '20–30 秒：問句開頭，中段說明預備金和日常支出的差別，結尾請觀眾看自己的那一筆。', ['輕：臨時支出出現時，你會先看哪一筆？', '中：歡迎隨時找我們聊聊你想先整理的是支出還是預備金。', '合規：不推薦標的，不說報酬。']),
      formula('money-flow', '現金流先看哪一筆', '從一個月裡固定進出的錢開頭。中段只教觀眾把「固定」和「偶爾」分開記，不給投資建議。', '短影音分段：0–4 秒進入一個月；4–22 秒示範怎麼分成兩堆；22–30 秒請觀眾先記一週。', ['輕：你比較想先整理固定支出，還是偶爾才出現的那一筆？', '中：歡迎隨時找我們聊聊你卡在哪一堆。', '合規：這是記帳觀念，不是商品建議，也不保證結果。']),
      formula('money-number', '數字不用來展示績效', '講為什麼家用數字適合拿來提問，不適合拿來炫耀。中段示範一個提問用的數字說法，並註明每個家庭不一樣。', '30–40 秒：先講數字的用途，再給一個問法，最後提醒不要把別人的數字套到自己家。', ['輕：你想先看懂的是自己的數字，還是別人的例子？', '中：歡迎隨時找我們聊聊你想先看懂的那一筆。', '合規：不報明牌，不承諾報酬，不比較商品。'])
    ], {
      pillars: '現金流與預備金提問為主。不安排績效展示。',
      series: '起步三支：①預備金是拿來問的 ②現金流先看哪一筆 ③數字不用來展示績效。',
      cta: '請觀眾選要先整理支出還是預備金。',
      notes: '數字用來幫助提問。不推薦標的，不說報酬率。'
    }),
    topic('daily', '業務日常/團隊帶人', [
      formula('daily-decide', '帶人時的一個小決定', '寫一個帶人時的小決定：你當時怎麼講、後來怎麼調整。不炫耀業績，不貶低同業。結尾問團隊裡的人會怎麼處理。', '20–30 秒：決定本身開頭，中段講你怎麼改，結尾問觀眾。', ['輕：這個情況，你會先問還是先示範？', '中：歡迎隨時找我們聊聊你們團隊怎麼處理同樣的情況。', '合規：不談業績保證，不點名同業。']),
      formula('daily-revise', '我後來怎麼改口', '講一句你以前常說、後來發現容易讓人誤會的話，以及你改成怎麼問。重點是改口，不是指責別人。', '短影音分段：0–4 秒說出舊句子；4–22 秒講為什麼改；22–30 秒給新的問法。', ['輕：你有沒有一句後來改掉的口頭禪？', '中：歡迎隨時找我們聊聊你想改的那一句。', '合規：不貶低同業，不把個人做法說成唯一正解。']),
      formula('daily-case', '團隊可以一起想的情況', '描述一個不涉及客戶隱私的工作情況，請團隊想下一步。中段給兩個可以討論的方向，不宣布標準答案。', '30–45 秒：情況、兩個方向、邀請團隊留言自己的做法。', ['輕：這兩個方向，你會先試哪一個？', '中：歡迎隨時找我們聊聊你們的做法。', '合規：案例去識別，不出現客戶電話或公司名稱。'])
    ], {
      pillars: '帶人決定與改口為主。日常片段可以穿插，但主角是判斷，不是成績。',
      series: '起步三支：①一個小決定 ②我後來怎麼改口 ③團隊可以一起想的情況。',
      cta: '邀請同行或團隊分享做法。用「我們」，不比業績。',
      notes: '不炫耀成績單。同業只談做法，不談人名。'
    }),
    topic('recruit', '增員', [
      formula('recruit-day', '一天真實的工作片段', '用一天真實的工作片段，講這份工作實際在做什麼。不講收入保證，不畫大餅。', '20–30 秒：片段開頭，中段一件真實工作，結尾問對方的日常合不合。', ['輕：你比較想先看拜訪，還是先看準備的過程？', '中：歡迎隨時找我們聊聊，先看看這份工作和你的日常合不合。', '合規：不承諾收入，不放電話。']),
      formula('recruit-fit', '適合誰、不適合誰', '各用一句講適合與不適合。不適合的那句也要具體，例如需要長時間自己安排、願意反覆練習說明。不貶低其他工作。', '短影音分段：0–4 秒說兩邊都要講；4–16 秒適合；16–26 秒不適合；最後邀請先了解，不催促。', ['輕：你比較在意時間能不能自己排，還是要有人帶？', '中：歡迎隨時找我們聊聊，先確認合不合，再決定要不要繼續了解。', '合規：不畫大餅，不說做了就有收入。']),
      formula('recruit-ask', '先問三個日常問題', '給三個了解這份工作前可以先問自己的問題，例如能不能接受被拒絕、能不能把一件事講清楚。不把答案說成錄取標準。', '30–40 秒：三個問題各一句，最後邀請想清楚再來聊。', ['輕：這三題裡，你最想先回答哪一題？', '中：歡迎隨時找我們聊聊你的答案。', '合規：問題不是保證，也不催促立刻決定。'])
    ], {
      pillars: '真實日常與適配問題為主。不安排收入展示。',
      series: '起步三支：①一天真實的工作片段 ②適合誰、不適合誰 ③先問三個日常問題。',
      cta: '邀請對方先看合不合。兩邊的話都要有。',
      notes: '不出現收入承諾。不放電話。'
    }),
    topic('life', '生活興趣', [
      formula('life-back', '興趣畫面收回主題', '若有生活畫面，用它當開頭，再收回來談為什麼你在意家人預先想過風險。不要把興趣拍成商品，也不要硬接到方案。', '20–30 秒：畫面 8 秒，收回主題 12 秒，邀請 5 秒。', ['輕：你的日常裡，哪一個畫面最能代表你？', '中：歡迎隨時找我們聊聊你自己的日常裡，最想先安排的是什麼。', '合規：興趣不是商品。不推薦方案，以條款為準。']),
      formula('life-one', '日常裡最想先安排的事', '從一個真實片段問：這件興趣能持續，是因為有人把日常先安排好。中段只講一個安排，不上升到人生結論。', '短影音分段：0–6 秒片段；6–22 秒一個安排；22–30 秒問觀眾自己的安排。', ['輕：你想先安排的是時間，還是家裡的分工？', '中：歡迎隨時找我們聊聊你想先安排的那一件。', '合規：不把興趣和保障綁成購買理由。']),
      formula('life-why', '為什麼我還是會把話說回來', '說明興趣內容為什麼最後仍回到「把話說清楚」。中段用一句自己的理由，不要求觀眾有同樣興趣。', '30–40 秒：興趣、理由、邀請觀眾說自己在意的日常。', ['輕：你拍日常，是想被看見，還是想把一件事講清楚？', '中：歡迎隨時找我們聊聊你想講清楚的那件事。', '合規：不承諾任何結果，不放電話。'])
    ], {
      pillars: '興趣畫面負責讓人停下來，主題負責把話收回來。興趣不宜超過這個主題的一半。',
      series: '起步三支：①興趣畫面收回主題 ②日常裡最想先安排的事 ③為什麼把話說回來。',
      cta: '先問觀眾的日常，再邀請聊聊。不要從興趣直接跳到方案。',
      notes: '不要為了畫面承諾任何結果。不放電話。'
    })
  ];

  const GENERAL_TOPICS = [
    topic('beauty', '美業', [
      formula('beauty-worry', '進門前的一個擔心', '從客人進門前的一個具體擔心開頭，例如自然不自然、適不適合自己的日常。中段只講你實際的判斷，不寫永久或人人都適合。', '20–30 秒：擔心、判斷、一個不適合的情況。', ['輕：你最在意的是自然，還是維持的時間？', '中：想看哪一種日常場合，可以留言告訴我們。', '界線：前後差異要註明光線與時間，這是單次經驗。']),
      formula('beauty-daily', '做完之後怎麼過一天', '講做完之後回到日常要注意的一件事。不保證維持多久，不羞辱原本的樣子。', '短影音分段：0–4 秒日常畫面；4–22 秒一件注意事項；最後邀請說出場合。', ['輕：你比較常出現在工作場合，還是週末？', '中：留言告訴我們你的場合，我們下一支只講那一種。', '界線：不寫人人適用，不承諾效果。'])
    ], { pillars: '擔心與日常場合為主，作品展示不超過一半。', series: '起步兩支：進門前的擔心、做完之後怎麼過一天。', cta: '請觀眾說出場合，再邀請看下一支。', notes: '一次只處理一個擔心。不寫永久或零失敗。' }),
    topic('food', '餐飲', [
      formula('food-ask', '用餐前的一個問題', '從份量、等待、口味或適不適合某一餐開頭。中段給一個可以自己觀察的點，不寫最高級。', '20–30 秒：問題、觀察點、邀請說出吃法。', ['輕：你比較在意份量，還是等待？', '中：想看哪一種吃法，留言告訴我們。', '界線：個人偏好就說成這次的感覺。']),
      formula('food-one', '一支片只留一道', '只拍一道或一個用餐情境。中段講一個看得到的細節，不把單次味道說成每次都一樣。', '短影音分段：畫面、一個細節、邀請。', ['輕：你想先看做法，還是先看上桌的樣子？', '中：留言你想看的那一道。', '界線：不寫全台第一，不保證再訪。'])
    ], { pillars: '觀察與單一餐點為主。', series: '起步兩支：用餐前的問題、一支片只留一道。', cta: '請觀眾選想看的吃法。', notes: '用觀察取代最高級形容。' }),
    topic('house', '房產', [
      formula('house-see', '看空間時卡住的問題', '從採光、動線、預算感或生活節奏開頭。中段只講看得到的條件，不替人決定該不該成交。', '20–30 秒：問題、看得到的條件、一個限制。', ['輕：你最在意光線、動線還是生活節奏？', '中：留言你最在意的那一項。', '界線：不說一定增值，不替觀眾做買賣決定。']),
      formula('house-limit', '條件和限制一起講', '講一個空間的優點時，同一支也講一個限制。不催促看屋或下決定。', '短影音分段：條件、限制、邀請說出自己的生活。', ['輕：這個限制，對你的日常影響大嗎？', '中：留言你的生活節奏，我們下一支只看這一點。', '界線：條件要能被看見，不誇大。'])
    ], { pillars: '看屋問題與限制說明並重。', series: '起步兩支：卡住的問題、條件和限制一起講。', cta: '請觀眾選最在意的條件。', notes: '不替人決定成交。' }),
    topic('edu', '教育課程', [
      formula('edu-stuck', '學不會的一個卡點', '從一個具體卡點開頭。中段給一個當天做得到的小練習，不承諾學會或通過。', '20–30 秒：卡點、小練習、邀請說出自己卡在哪。', ['輕：你卡在哪一個步驟？', '中：留言那一步，我們下一支只拆那一步。', '界線：學員故事要匿名，並說明進度不是每個人都一樣。']),
      formula('edu-small', '練習小到當天做得到', '只示範一個小練習，講做完可以怎麼檢查。不把個別進度說成課程保證。', '短影音分段：練習、檢查方式、邀請。', ['輕：這個練習，你今天做得到嗎？', '中：做完可以留言你卡在檢查的哪一步。', '界線：不承諾成績或收入。'])
    ], { pillars: '卡點與小練習為主。', series: '起步兩支：一個卡點、一個當天做得到的練習。', cta: '請觀眾指出卡關步驟。', notes: '不把個別進度說成保證。' }),
    topic('fit', '健身', [
      formula('fit-move', '日常動作裡的不舒服', '從一個日常動作的具體不舒服開頭。中段給低門檻觀念和停止時機，不寫幾天改變，不寫醫療效果。', '20–30 秒：動作、觀念、何時該停。', ['輕：你想先照顧哪一個日常動作？', '中：留言那個動作，我們下一支只講停止時機。', '界線：不適就停。不羞辱身體。']),
      formula('fit-stop', '先講什麼時候停', '開頭就講停止時機，比講強度重要。中段示範一個可以自己感覺的訊號。', '短影音分段：停止訊號、為什麼、邀請。', ['輕：你比較常忽略痠，還是忽略喘？', '中：留言你想先學會辨認的訊號。', '界線：不取代醫療建議。'])
    ], { pillars: '日常動作與停止時機為主。', series: '起步兩支：一個不舒服、什麼時候停。', cta: '請觀眾選想先照顧的動作。', notes: '講停止時機，不羞辱身體。' }),
    topic('shop', '電商', [
      formula('shop-ask', '購買前的一個疑問', '從尺寸、材質或使用幾天後的差異開頭。中段講自己用過的範圍，並講一個不適合的情況。', '20–30 秒：疑問、使用範圍、不適合的情況。', ['輕：你想核對的是尺寸、材質還是使用情境？', '中：留言你想核對的那一項。', '界線：不寫全網最低，不說沒有缺點。']),
      formula('shop-limit', '先講不適合誰', '開頭先講一個不適合的情況，再講適合的使用範圍。價格或庫存若會變，不要說成永遠。', '短影音分段：不適合、適合、邀請核對。', ['輕：這個不適合的情況，你遇過嗎？', '中：留言你的使用情境。', '界線：效果只當個人經驗。'])
    ], { pillars: '購買疑問與適用範圍為主。', series: '起步兩支：一個疑問、先講不適合誰。', cta: '請觀眾選想核對的項目。', notes: '缺點和適用範圍要出現。' }),
    topic('studio', '設計工作室', [
      formula('studio-ready', '委託前要先講清楚的事', '從要準備什麼、怎樣算改完、怎樣看草稿開頭。中段只拆其中一件，不保證曝光或成交。', '20–30 秒：不清楚的點、可以討論的範圍、邀請。', ['輕：你現在卡在目標、材料還是時程？', '中：留言你卡住的那一項。', '界線：不承諾爆紅或一定成交。']),
      formula('studio-draft', '怎樣看一版草稿', '示範看草稿時先看目標有沒有被回答，而不是先看喜不喜歡。不把個人品味說成唯一標準。', '短影音分段：看草稿的順序、一個例子、邀請。', ['輕：你看草稿時，第一眼先看什麼？', '中：留言你的順序，我們下一支一起對。', '界線：不保證成果。'])
    ], { pillars: '合作前的清楚範圍為主。', series: '起步兩支：委託前先講清楚、怎樣看草稿。', cta: '請觀眾說出卡住的是目標、材料還是時程。', notes: '把模糊期待改成可討論的範圍。' }),
    topic('mind', '心靈成長', [
      formula('mind-seen', '先讓人覺得被理解', '從一個當下的狀態開頭，先接住，再給一個今天做得到的小動作。不把痛苦說成想開就好。', '20–30 秒：狀態、小動作、必要時提醒尋求合格協助。', ['輕：如果只能做一件很小的事，你會選哪一件？', '中：留言你選的那一件。', '界線：不取代專業協助。長期低落要請人尋求合格協助。']),
      formula('mind-small', '今天做得到的一件小事', '只給一件很小的事，講怎麼知道自己有做到。不把複雜處境收成一句雞湯。', '短影音分段：小事、怎麼檢查、邀請。', ['輕：這件小事，你今天想試試看嗎？', '中：試過可以留言你卡住的地方。', '界線：不保證心情因此改變。'])
    ], { pillars: '被理解與小動作為主。', series: '起步兩支：先被理解、一件今天做得到的小事。', cta: '請觀眾選一件很小的事。', notes: '需要專業協助時要說出來。' }),
    topic('lifestyle', '生活風格', [
      formula('life-choice', '一個選擇背後的理由', '用真實片段開頭，講一個選擇背後的理由。不要求所有人都跟你一樣。', '20–30 秒：片段、理由、邀請說出自己的日常。', ['輕：想多看哪一種日常？', '中：留言你想看的日常。', '界線：結論要小，不替所有人下判斷。']),
      formula('life-small', '結論只留一句', '片段可以具體，結尾只留一句小結論。不把片段昇華成誇大的人生建議。', '短影音分段：片段、一句結論、邀請。', ['輕：這句結論，對你的日常有用嗎？', '中：留言你自己的那一句。', '界線：不誇大，不要求別人照做。'])
    ], { pillars: '真實片段與小結論為主。', series: '起步兩支：一個選擇的理由、結論只留一句。', cta: '請觀眾說出想看的日常。', notes: '片段要具體，結論要小。' })
  ];

  const CUSTOM_FORMULAS = [
    formula('custom-one', '自訂主題只留一個問題', '用這個自訂主題裡觀眾會遇到的一個具體問題開頭。中段只講一件你實際知道的事，不捏造經歷。結尾用邀請。', '20–30 秒：問題、一件事、邀請。', ['輕：這個主題裡，你最想先問哪一件？', '中：留言你的問題，我們下一支只拆那一件。', '界線：遵守這份人設的產業界線，不留電話。']),
    formula('custom-scene', '自訂主題的一個畫面', '先給一個看得到的畫面，再收回這個主題要講的那一件事。畫面只負責讓人停下來。', '短影音分段：畫面、主題、邀請。', ['輕：你想先看畫面，還是先聽結論？', '中：留言你想看的畫面。', '界線：不誇大，不保證結果。'])
  ];

  const POLISH = [
    '開頭三秒有沒有進入一個具體處境，而不是寒暄。',
    '有沒有用行為和畫面說話，而不是形容詞自誇。',
    '有沒有越界的保證或誇大效果。',
    '邀約是不是邀請，而不是逼單。',
    '這段話像不像這個人設會說的。',
    '內容視角和帳號類型有沒有用對。'
  ];
  const INSURANCE_POLISH = [
    '有沒有推薦特定商品，或暗示理賠、報酬一定發生。',
    '有沒有點名或貶低保險公司。',
    '稅務有沒有被講成少繳、免繳或規避稅負的做法。',
    '有沒有提醒實際保障以保單條款為準。',
    '行動呼籲有沒有用「我們」，例如「歡迎隨時找我們聊聊」。',
    '有沒有出現電話號碼。'
  ];

  function uid() {
    return 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function blankQuiz() {
    return { answers: Array(QUIZ.length).fill(null), index: 0 };
  }

  function blankPersona() {
    return {
      id: uid(),
      industry: '',
      trade: '',
      name: '',
      title: '',
      positioning: '',
      audience: '',
      voice: 'first',
      accountType: 'personal',
      traits: [],
      values: [],
      niches: [],
      customNiches: [],
      pros: [],
      cons: [],
      scenes: [],
      mbti: '',
      quiz: blankQuiz(),
      videoTypes: [],
      theme: 'well',
      ideas: [],
      progress: { step: 1, furthest: 1 }
    };
  }

  let state = { personas: [], activePersonaId: '' };
  let corruptLock = false;
  let toastTimer = 0;

  function active() {
    let p = state.personas.find((item) => item.id === state.activePersonaId);
    if (!p) {
      p = state.personas[0];
      state.activePersonaId = p.id;
    }
    return p;
  }

  function topicsFor(p) {
    if (p.industry === 'insurance') return INSURANCE_TOPICS;
    if (p.industry === 'general') return GENERAL_TOPICS;
    return [];
  }

  function customTopic(label) {
    return topic('custom:' + label, label, CUSTOM_FORMULAS, {
      pillars: '自訂主題先當一個內容支柱，比例不要超過這份人設常講主題的三分之一。',
      series: '起步兩支：只留一個問題、先給一個畫面再收回主題。',
      cta: '先請觀眾說出這個主題裡最想問的一件事。',
      notes: '不捏造經歷。建議只顯示一次，名稱重複時不另開一塊。'
    });
  }

  function allTopics(p) {
    const seen = new Set();
    const rows = [];
    topicsFor(p).concat((p.customNiches || []).map(customTopic)).forEach((item) => {
      const key = item.label.trim();
      if (!key || seen.has(key) || seen.has(item.id)) return;
      seen.add(key);
      seen.add(item.id);
      rows.push(item);
    });
    return rows;
  }

  function topicById(p, id) {
    return allTopics(p).find((item) => item.id === id) || null;
  }

  function clean(value) {
    return String(value ?? '')
      .replace(/09\d{2}[- ]?\d{3}[- ]?\d{3}/g, '〔已省略電話〕')
      .replace(/0\d{1,2}-\d{6,8}/g, '〔已省略電話〕');
  }

  function asString(value) {
    return typeof value === 'string' ? value : '';
  }

  function mustArray(raw, label, index) {
    if (raw === undefined) return [];
    if (!Array.isArray(raw)) throw new Error('第 ' + index + ' 筆人設的「' + label + '」必須是陣列');
    return raw;
  }

  function normalizePersona(raw, index) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      throw new Error('第 ' + index + ' 筆人設不是物件');
    }
    const base = blankPersona();
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : base.id;
    const industry = raw.industry === 'insurance' || raw.industry === 'general' ? raw.industry : '';
    const strings = ['trade', 'name', 'title', 'positioning', 'audience'];
    strings.forEach((key) => {
      if (raw[key] != null && typeof raw[key] !== 'string') throw new Error('第 ' + index + ' 筆人設的「' + key + '」必須是文字');
    });
    if (raw.voice != null && raw.voice !== 'first' && raw.voice !== 'third') throw new Error('第 ' + index + ' 筆人設的「內容視角」不正確');
    if (raw.accountType != null && raw.accountType !== 'personal' && raw.accountType !== 'brand') throw new Error('第 ' + index + ' 筆人設的「帳號類型」不正確');
    const traits = mustArray(raw.traits, '特質', index).filter((item) => typeof item === 'string');
    const values = mustArray(raw.values, '在意的事', index).filter((item) => typeof item === 'string');
    const niches = mustArray(raw.niches, '主題', index).filter((item) => typeof item === 'string');
    const customNiches = mustArray(raw.customNiches, '自訂主題', index).filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean);
    const pros = mustArray(raw.pros, '強項', index).filter((item) => typeof item === 'string');
    const cons = mustArray(raw.cons, '還在練', index).filter((item) => typeof item === 'string');
    const scenes = mustArray(raw.scenes, '生活畫面', index).filter((item) => typeof item === 'string');
    const videoTypes = mustArray(raw.videoTypes, '影片形式', index).filter((item) => typeof item === 'string');
    const ideasRaw = mustArray(raw.ideas, '靈感', index);
    const ideas = ideasRaw.map((idea, ideaIndex) => {
      if (!idea || typeof idea !== 'object' || Array.isArray(idea)) {
        throw new Error('第 ' + index + ' 筆人設的第 ' + (ideaIndex + 1) + ' 則靈感不是物件');
      }
      if (idea.content != null && typeof idea.content !== 'string') throw new Error('靈感內容必須是文字');
      if (idea.sourceType != null && typeof idea.sourceType !== 'string') throw new Error('靈感來源必須是文字');
      if (idea.link != null && typeof idea.link !== 'string') throw new Error('靈感連結必須是文字');
      if (idea.category != null && typeof idea.category !== 'string') throw new Error('靈感主題必須是文字');
      return {
        id: typeof idea.id === 'string' && idea.id ? idea.id : uid(),
        content: asString(idea.content),
        sourceType: asString(idea.sourceType) || '其他',
        link: asString(idea.link),
        category: asString(idea.category),
        createdAt: Number(idea.createdAt) || Date.now()
      };
    });
    const answers = blankQuiz().answers;
    let quizIndex = 0;
    if (raw.quiz != null) {
      if (typeof raw.quiz !== 'object' || Array.isArray(raw.quiz)) throw new Error('第 ' + index + ' 筆人設的測驗狀態不是物件');
      if (raw.quiz.answers != null && !Array.isArray(raw.quiz.answers)) throw new Error('測驗答案必須是陣列');
      (raw.quiz.answers || []).slice(0, QUIZ.length).forEach((letter, i) => {
        if (letter === QUIZ[i].a || letter === QUIZ[i].b) answers[i] = letter;
      });
      quizIndex = Math.max(0, Math.min(QUIZ.length, Number(raw.quiz.index) || 0));
    }
    const mbti = typeof raw.mbti === 'string' && VOICE[raw.mbti] ? raw.mbti : '';
    const theme = THEMES.some((item) => item.id === raw.theme) ? raw.theme : 'well';
    let step = Math.max(1, Math.min(STEPS, Number(raw.progress && raw.progress.step) || 1));
    let furthest = Math.max(step, Math.min(STEPS, Number(raw.progress && raw.progress.furthest) || step));
    const voice = raw.voice === 'third' ? 'third' : 'first';
    const accountType = raw.accountType === 'brand' ? 'brand' : 'personal';
    return {
      id, industry, theme, mbti, ideas, traits, values, niches, customNiches, pros, cons, scenes, videoTypes,
      trade: asString(raw.trade),
      name: asString(raw.name),
      title: asString(raw.title),
      positioning: asString(raw.positioning),
      audience: asString(raw.audience),
      voice, accountType,
      quiz: { answers, index: quizIndex },
      progress: { step, furthest }
    };
  }

  function normalizeState(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('檔案最外層必須是物件');
    }
    let list = parsed.personas;
    let single = false;
    if (!Array.isArray(list)) {
      if (parsed.persona && typeof parsed.persona === 'object' && !Array.isArray(parsed.persona)) {
        const one = Object.assign({}, parsed.persona);
        if ((!one.ideas || !one.ideas.length) && Array.isArray(parsed.ideas)) one.ideas = parsed.ideas;
        list = [one];
        single = true;
      } else {
        throw new Error('找不到 personas 陣列。請使用這個工具匯出的備份（含 personas 與 activePersonaId）。');
      }
    }
    if (!list.length) throw new Error('人設清單是空的');
    const personas = list.map((item, i) => normalizePersona(item, i + 1));
    const ids = personas.map((item) => item.id);
    if (new Set(ids).size !== ids.length) throw new Error('有兩筆人設用了同一個 id');
    let activePersonaId = typeof parsed.activePersonaId === 'string' ? parsed.activePersonaId : '';
    if (!personas.some((item) => item.id === activePersonaId)) activePersonaId = personas[0].id;
    return { state: { personas, activePersonaId }, single };
  }

  function serialize() {
    return { kind: 'gaoqian', version: 2, activePersonaId: state.activePersonaId, personas: state.personas };
  }

  function save() {
    if (corruptLock) return;
    localStorage.setItem(KEY, JSON.stringify(serialize()));
  }

  function enterCorrupt(raw) {
    corruptLock = true;
    if (!localStorage.getItem(RECOVERY)) localStorage.setItem(RECOVERY, raw);
    state = { personas: [blankPersona()], activePersonaId: '' };
    state.activePersonaId = state.personas[0].id;
  }

  function load() {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const p = blankPersona();
      state = { personas: [p], activePersonaId: p.id };
      save();
      return;
    }
    try {
      state = normalizeState(JSON.parse(raw)).state;
      corruptLock = false;
      save();
    } catch (err) {
      enterCorrupt(raw);
    }
  }

  function $(id) { return document.getElementById(id); }

  function toast(message) {
    const el = $('toast');
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  function confirmBox(title, body) {
    $('confirmTitle').textContent = title;
    $('confirmBody').textContent = body;
    $('confirm').hidden = false;
    return new Promise((resolve) => {
      const done = (value) => {
        $('confirm').hidden = true;
        $('confirmOk').onclick = null;
        $('confirmCancel').onclick = null;
        resolve(value);
      };
      $('confirmOk').onclick = () => done(true);
      $('confirmCancel').onclick = () => done(false);
    });
  }

  function download(filename, text, type) {
    const blob = new Blob([text], { type: type || 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function safeHref(value) {
    const text = String(value || '').trim();
    if (!text) return '';
    try {
      const url = new URL(text);
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
    } catch (err) { /* 相對路徑或 javascript: 都不做成連結 */ }
    return '';
  }

  function scoreQuiz(answers) {
    const axes = [['EI', 'E', 'I'], ['SN', 'S', 'N'], ['TF', 'T', 'F'], ['JP', 'J', 'P']];
    let type = '';
    for (const [axis, a, b] of axes) {
      const letters = QUIZ.map((item, index) => item.axis === axis ? answers[index] : null).filter(Boolean);
      if (letters.length < 3) return '';
      const countA = letters.filter((letter) => letter === a).length;
      type += countA >= 2 ? a : b;
    }
    return VOICE[type] ? type : '';
  }

  function criteriaText() {
    return CRITERIA.map((item, i) => (i + 1) + '. ' + item.name + '：' + item.ask).join('\n');
  }

  function fillCriteria(id) {
    const host = $(id);
    if (!host) return;
    host.replaceChildren();
    CRITERIA.forEach((item) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = item.name;
      li.append(strong, document.createTextNode('：' + item.ask));
      host.appendChild(li);
    });
  }

  function voiceLabel(p) {
    return p.voice === 'third'
      ? '第三人稱。用「他、她、這位」講一個去識別的情境，不要突然改成「我」。'
      : '第一人稱。用「我」講自己的判斷和經驗，觀眾像在聽這個人說話。';
  }

  function accountLabel(p) {
    return p.accountType === 'brand'
      ? '品牌商家。帳號主角是店或品牌，內容圍繞客人會遇到的問題，少講私人故事。'
      : '個人 IP。帳號主角是這個人，內容圍繞判斷、日常和說話方式。';
  }

  function go(view) {
    document.querySelectorAll('[data-view-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.viewPanel !== view;
    });
    document.querySelectorAll('#navDesktop button, #navMobile button').forEach((button) => {
      const on = button.dataset.view === view;
      button.setAttribute('aria-current', on ? 'page' : 'false');
    });
    if (view === 'persona') render();
    if (view === 'ideas') { renderIdeaCategory(); renderIdeas(); }
    if (view === 'prompts') renderPromptNiche();
    if (view === 'advice') renderAdvice();
    if (view === 'backup') renderRecoveryNote();
    window.scrollTo(0, 0);
  }

  function scrollToStep(step) {
    const el = document.querySelector('.step[data-step="' + step + '"]');
    if (!el || el.hidden) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function goStep(n, advance) {
    const p = active();
    const furthest = p.progress.furthest || 1;
    const step = Math.max(1, Math.min(STEPS, n));
    if (!advance && step > furthest) return;
    p.progress.step = step;
    p.progress.furthest = Math.max(furthest, step);
    save();
    paintStep();
    requestAnimationFrame(() => scrollToStep(step));
  }

  function paintStep() {
    const p = active();
    const step = p.progress.step || 1;
    document.querySelectorAll('.step').forEach((el) => {
      el.hidden = Number(el.dataset.step) !== step;
    });
    $('wizardLabel').textContent = '第 ' + step + ' 步，共 8 步';
    $('wizardPrev').hidden = step === 1;
    $('wizardNext').hidden = step === 8;
    $('wizardNext').textContent = step === 7 ? '看人設卡' : '下一步';
    document.querySelectorAll('#stepJumps button').forEach((button) => {
      const n = Number(button.dataset.step);
      button.disabled = n > (p.progress.furthest || 1);
      button.classList.toggle('is-on', n === step);
      button.classList.toggle('is-done', n < step && n <= (p.progress.furthest || 1));
      button.setAttribute('aria-current', n === step ? 'step' : 'false');
    });
    if (step === 8) renderCard();
    if (step === 4) renderNiches();
  }

  function setIndustry(value) {
    const p = active();
    if (p.industry === value) return;
    p.industry = value;
    p.niches = [];
    if (value !== 'general') p.trade = '';
    save();
    clearPrompt();
    renderSwitcher();
    renderIndustry();
    renderNiches();
    renderCard();
    renderIdeaCategory();
    renderPromptNiche();
  }

  function setVoice(value) {
    active().voice = value === 'third' ? 'third' : 'first';
    save();
    renderVoice();
    renderCard();
  }

  function setAccount(value) {
    active().accountType = value === 'brand' ? 'brand' : 'personal';
    save();
    renderVoice();
    renderCard();
  }

  function renderVoice() {
    const p = active();
    $('voiceFirst').setAttribute('aria-pressed', p.voice !== 'third' ? 'true' : 'false');
    $('voiceThird').setAttribute('aria-pressed', p.voice === 'third' ? 'true' : 'false');
    $('acctPersonal').setAttribute('aria-pressed', p.accountType !== 'brand' ? 'true' : 'false');
    $('acctBrand').setAttribute('aria-pressed', p.accountType === 'brand' ? 'true' : 'false');
  }

  function renderIndustry() {
    const p = active();
    $('indInsurance').setAttribute('aria-pressed', p.industry === 'insurance' ? 'true' : 'false');
    $('indGeneral').setAttribute('aria-pressed', p.industry === 'general' ? 'true' : 'false');
    $('tradeWrap').hidden = p.industry !== 'general';
    $('exampleWrap').hidden = p.industry !== 'insurance';
    $('pTrade').value = p.trade || '';
    $('pPositioning').placeholder = p.industry === 'insurance'
      ? '例如：把家庭保障講清楚的顧問'
      : p.industry === 'general'
        ? '例如：把店裡每天在忙什麼拍給客人看'
        : '你幫誰把什麼事看懂';
    $('nicheLede').textContent = p.industry === 'insurance'
      ? '這些主題會套用保險溝通的公式與合規界線。'
      : p.industry === 'general'
        ? '這些是一般創作者主題，不會套用保險用語。'
        : '選產業之後，這裡會換成對應的主題。';
    renderVoice();
  }

  function chipButtons(host, options, field) {
    const p = active();
    host.replaceChildren();
    options.forEach((label) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.textContent = label;
      const on = p[field].includes(label);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.addEventListener('click', () => {
        const list = active()[field];
        const at = list.indexOf(label);
        if (at >= 0) list.splice(at, 1);
        else list.push(label);
        save();
        chipButtons(host, options, field);
        if (field === 'cons') renderConNotes();
        if (active().progress.step === 8) renderCard();
      });
      host.appendChild(button);
    });
  }

  function renderNiches() {
    const p = active();
    const host = $('nicheChips');
    const empty = $('nicheEmpty');
    const topics = topicsFor(p);
    empty.hidden = topics.length > 0;
    host.replaceChildren();
    topics.forEach((item) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.textContent = item.label;
      button.setAttribute('aria-pressed', p.niches.includes(item.id) ? 'true' : 'false');
      button.addEventListener('click', () => {
        const list = active().niches;
        const at = list.indexOf(item.id);
        if (at >= 0) list.splice(at, 1);
        else list.push(item.id);
        save();
        renderNiches();
        renderPromptNiche();
        if (active().progress.step === 8) renderCard();
      });
      host.appendChild(button);
    });
    renderCustomNiches();
    renderScenes();
  }

  function renderCustomNiches() {
    const host = $('customNicheList');
    host.replaceChildren();
    const p = active();
    const seen = new Set(topicsFor(p).map((item) => item.label));
    (p.customNiches || []).forEach((label) => {
      if (seen.has(label)) return;
      seen.add(label);
      const id = 'custom:' + label;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.textContent = label;
      button.setAttribute('aria-pressed', p.niches.includes(id) ? 'true' : 'false');
      button.addEventListener('click', () => {
        const person = active();
        const at = person.niches.indexOf(id);
        if (at >= 0) person.niches.splice(at, 1);
        else person.niches.push(id);
        save();
        renderCustomNiches();
        renderPromptNiche();
        renderCard();
      });
      host.appendChild(button);
    });
  }

  function addCustomNiche() {
    const value = clean($('customNicheInput').value).trim();
    if (!value) return;
    const p = active();
    const builtIn = topicsFor(p).some((item) => item.label === value);
    if (!builtIn && !p.customNiches.includes(value)) p.customNiches.push(value);
    const id = builtIn ? topicsFor(p).find((item) => item.label === value).id : 'custom:' + value;
    if (!p.niches.includes(id)) p.niches.push(id);
    $('customNicheInput').value = '';
    save();
    renderNiches();
    renderPromptNiche();
    renderCard();
  }

  function renderScenes() {
    const host = $('sceneList');
    host.replaceChildren();
    active().scenes.forEach((scene) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.setAttribute('aria-pressed', 'true');
      button.textContent = scene + '  移除';
      button.addEventListener('click', () => {
        const p = active();
        p.scenes = p.scenes.filter((item) => item !== scene);
        save();
        renderScenes();
        renderCard();
      });
      host.appendChild(button);
    });
  }

  function renderConNotes() {
    const host = $('conNotes');
    host.replaceChildren();
    active().cons.forEach((item) => {
      const note = document.createElement('p');
      note.className = 'field-note';
      note.textContent = item + ' — ' + (CON_NOTE[item] || '想想這個習慣可以拍成哪一個具體畫面。');
      host.appendChild(note);
    });
  }

  function renderThemes() {
    const host = $('themeChips');
    host.replaceChildren();
    const p = active();
    THEMES.forEach((theme) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.textContent = theme.name;
      button.setAttribute('aria-pressed', p.theme === theme.id ? 'true' : 'false');
      button.addEventListener('click', () => {
        active().theme = theme.id;
        save();
        renderThemes();
        renderCard();
      });
      host.appendChild(button);
    });
  }

  function renderSwitcher() {
    const host = $('switcher');
    host.replaceChildren();
    state.personas.forEach((p) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      const name = p.name.trim() || '未命名';
      const mark = p.industry === 'insurance' ? '保險' : p.industry === 'general' ? '其他' : '未選';
      button.textContent = name + '・' + mark;
      button.setAttribute('aria-pressed', p.id === state.activePersonaId ? 'true' : 'false');
      button.addEventListener('click', () => {
        if (p.id === state.activePersonaId) return;
        state.activePersonaId = p.id;
        save();
        clearPrompt();
        render();
        toast('已切換人設');
      });
      host.appendChild(button);
    });
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'btn ghost';
    add.id = 'btnAddPersona';
    add.textContent = '新增一份人設';
    add.addEventListener('click', () => {
      const fresh = blankPersona();
      state.personas.push(fresh);
      state.activePersonaId = fresh.id;
      save();
      clearPrompt();
      render();
      toast('已新增一份空白人設');
    });
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn danger';
    del.textContent = '刪除這份人設';
    del.addEventListener('click', async () => {
      const ok = await confirmBox('刪除這份人設？', '這份人設和它的靈感會一起刪掉。');
      if (!ok) return;
      const current = active().id;
      state.personas = state.personas.filter((item) => item.id !== current);
      if (!state.personas.length) state.personas.push(blankPersona());
      state.activePersonaId = state.personas[0].id;
      save();
      clearPrompt();
      render();
      toast('已刪除');
    });
    host.append(add, del);
  }

  function fillBasics() {
    const p = active();
    $('pName').value = p.name;
    $('pTitle').value = p.title || '';
    $('pPositioning').value = p.positioning;
    $('pAudience').value = p.audience;
    $('pTrade').value = p.trade;
    if ([...$('pMbti').options].some((option) => option.value === p.mbti)) $('pMbti').value = p.mbti;
    else $('pMbti').value = '';
  }

  function renderQuiz() {
    const p = active();
    const answers = p.quiz.answers;
    const index = Math.max(0, Math.min(QUIZ.length, p.quiz.index || 0));
    const done = index >= QUIZ.length && scoreQuiz(answers);
    $('quizResult').hidden = !done;
    $('quizRetake').hidden = !done;
    $('quizPrev').disabled = index === 0;
    if (done) {
      const type = scoreQuiz(answers);
      $('quizMeta').textContent = '12 題完成';
      $('quizText').textContent = '';
      $('quizOpts').replaceChildren();
      $('quizResult').replaceChildren();
      const title = document.createElement('p');
      title.style.fontWeight = '800';
      title.textContent = type;
      const desc = document.createElement('p');
      desc.textContent = VOICE[type] || '';
      $('quizResult').append(title, desc);
      return;
    }
    const item = QUIZ[Math.min(index, QUIZ.length - 1)];
    $('quizMeta').textContent = '第 ' + (Math.min(index, QUIZ.length - 1) + 1) + ' 題，共 12 題';
    $('quizText').textContent = item.text;
    $('quizOpts').replaceChildren();
    [[item.a, item.aLabel], [item.b, item.bLabel]].forEach(([letter, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quiz-opt btn ghost';
      button.style.display = 'block';
      button.style.width = '100%';
      button.style.marginBottom = '8px';
      button.textContent = label;
      if (answers[index] === letter) button.setAttribute('aria-pressed', 'true');
      button.addEventListener('click', () => {
        const person = active();
        person.quiz.answers[index] = letter;
        if (index < QUIZ.length - 1) person.quiz.index = index + 1;
        else {
          person.quiz.index = QUIZ.length;
          const type = scoreQuiz(person.quiz.answers);
          if (type) person.mbti = type;
        }
        save();
        renderQuiz();
        fillBasics();
        if (person.progress.step === 8) renderCard();
      });
      $('quizOpts').appendChild(button);
    });
  }

  function renderCard() {
    const p = active();
    const theme = THEMES.find((item) => item.id === p.theme) || THEMES[0];
    const host = $('card');
    host.replaceChildren();
    host.className = 'card';
    host.style.borderTopColor = theme.color;
    const top = document.createElement('div');
    top.className = 'card-top';
    const left = document.createElement('div');
    const kicker = document.createElement('p');
    kicker.className = 'kicker';
    kicker.style.color = theme.color;
    const industryLabel = p.industry === 'insurance' ? '保險業務' : p.industry === 'general' ? '其他行業' : '尚未選產業';
    kicker.textContent = industryLabel;
    const name = document.createElement('h3');
    name.id = 'cardName';
    name.textContent = p.name.trim() || '尚未填暱稱';
    const role = document.createElement('p');
    role.id = 'cardTitle';
    role.textContent = p.title.trim();
    if (!p.title.trim()) role.hidden = true;
    const line = document.createElement('p');
    line.textContent = p.positioning.trim() || '尚未填定位';
    left.append(kicker, name, role, line);
    const stamp = document.createElement('div');
    stamp.className = 'stamp';
    stamp.style.borderColor = theme.color;
    stamp.style.color = theme.color;
    stamp.textContent = p.mbti || '----';
    top.append(left, stamp);
    host.appendChild(top);
    const tags = document.createElement('div');
    tags.className = 'tags';
    const bits = [];
    if (p.industry === 'general' && p.trade.trim()) bits.push(p.trade.trim());
    bits.push(p.voice === 'third' ? '第三人稱' : '第一人稱');
    bits.push(p.accountType === 'brand' ? '品牌商家' : '個人 IP');
    p.niches.forEach((id) => { const item = topicById(p, id); if (item) bits.push(item.label); });
    p.scenes.forEach((scene) => bits.push(scene));
    p.traits.forEach((item) => bits.push(item));
    bits.forEach((bit) => {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = bit;
      tags.appendChild(tag);
    });
    host.appendChild(tags);
    const lines = [];
    lines.push('產業：' + industryLabel);
    if (p.trade.trim() && p.industry === 'general') lines.push('我的產業：' + p.trade.trim());
    lines.push('暱稱：' + (p.name.trim() || '（空）'));
    if (p.title.trim()) lines.push('職稱：' + p.title.trim());
    lines.push('定位：' + (p.positioning.trim() || '（空）'));
    if (p.audience.trim()) lines.push('想對話的人：' + p.audience.trim());
    lines.push('內容視角：' + (p.voice === 'third' ? '第三人稱' : '第一人稱'));
    lines.push('帳號類型：' + (p.accountType === 'brand' ? '品牌商家' : '個人 IP'));
    if (p.mbti) lines.push('MBTI：' + p.mbti + '。' + (VOICE[p.mbti] || ''));
    if (p.traits.length) lines.push('說話方式：' + p.traits.join('、'));
    if (p.values.length) lines.push('在意：' + p.values.join('、'));
    if (bits.length) lines.push('主題與畫面：' + bits.join('、'));
    if (p.pros.length) lines.push('強項：' + p.pros.join('、'));
    if (p.cons.length) lines.push('還在練：' + p.cons.join('、'));
    if (p.videoTypes.length) lines.push('形式：' + p.videoTypes.join('、'));
    $('cardText').textContent = lines.join('\n');
  }

  function renderIdeaCategory() {
    const select = $('ideaCategory');
    const current = select.value;
    select.replaceChildren();
    const any = document.createElement('option');
    any.value = '';
    any.textContent = '不限主題';
    select.appendChild(any);
    allTopics(active()).forEach((item) => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.label;
      select.appendChild(option);
    });
    if ([...select.options].some((option) => option.value === current)) select.value = current;
  }

  function renderIdeas() {
    const host = $('ideasList');
    host.replaceChildren();
    const ideas = active().ideas.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (!ideas.length) {
      const empty = document.createElement('p');
      empty.className = 'lede';
      empty.textContent = '還沒有靈感。一句話就夠，不必先寫成稿。';
      host.appendChild(empty);
      return;
    }
    ideas.forEach((idea) => {
      const art = document.createElement('article');
      art.className = 'idea';
      const body = document.createElement('div');
      const meta = document.createElement('p');
      meta.className = 'meta';
      const item = topicById(active(), idea.category);
      meta.textContent = (idea.sourceType || '其他') + (item ? ' · ' + item.label : ' · 不限主題');
      const text = document.createElement('p');
      text.textContent = idea.content || '';
      body.append(meta, text);
      const href = safeHref(idea.link || '');
      if (href) {
        const a = document.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = href;
        body.appendChild(a);
      } else if ((idea.link || '').trim()) {
        const note = document.createElement('p');
        note.className = 'meta';
        note.textContent = '已略過不安全的連結';
        body.appendChild(note);
      }
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn danger';
      del.textContent = '刪除';
      del.addEventListener('click', async () => {
        const ok = await confirmBox('刪除這則靈感？', '刪除後會從這台裝置移除。');
        if (!ok) return;
        const person = active();
        person.ideas = person.ideas.filter((row) => row.id !== idea.id);
        save();
        renderIdeas();
        toast('已刪除');
      });
      art.append(body, del);
      host.appendChild(art);
    });
  }

  function selectedFormula(item) {
    if (!item) return null;
    const id = $('promptFormula').value;
    return item.formulas.find((row) => row.id === id) || item.formulas[0];
  }

  function renderFormulaPreview() {
    const item = topicById(active(), $('promptNiche').value);
    const chosen = selectedFormula(item);
    const box = $('formulaPreview');
    if (!chosen) {
      box.hidden = true;
      box.textContent = '';
      return;
    }
    box.hidden = false;
    box.textContent = chosen.name + '\n秒數節奏：' + chosen.pace + '\n' + chosen.body + '\n' + chosen.ctas.join('\n');
  }

  function renderPromptNiche() {
    const select = $('promptNiche');
    const note = $('promptNicheNote');
    const current = select.value;
    select.replaceChildren();
    const topics = allTopics(active()).filter((item) => active().niches.includes(item.id));
    if (!active().industry) note.textContent = '請先在人設第 1 步選擇產業。';
    else if (!topics.length) note.textContent = '請先在人設第 4 步勾選主題。';
    else note.textContent = active().industry === 'insurance' ? '提示詞會帶上保險溝通的合規界線。' : '提示詞只使用一般創作者的界線。';
    topics.forEach((item) => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.label;
      select.appendChild(option);
    });
    if ([...select.options].some((option) => option.value === current)) select.value = current;
    renderFormulaSelect();
  }

  function renderFormulaSelect() {
    const select = $('promptFormula');
    const current = select.value;
    select.replaceChildren();
    const item = topicById(active(), $('promptNiche').value);
    (item ? item.formulas : []).forEach((row) => {
      const option = document.createElement('option');
      option.value = row.id;
      option.textContent = row.name;
      select.appendChild(option);
    });
    if ([...select.options].some((option) => option.value === current)) select.value = current;
    renderFormulaPreview();
  }

  function personaLines(p) {
    const lines = [];
    const put = (label, value) => {
      const text = clean(value).trim();
      if (text) lines.push(label + '：' + text);
    };
    put('暱稱', p.name);
    put('職稱', p.title);
    put('一句話', p.positioning);
    put('想對話的人', p.audience);
    if (p.industry === 'general') put('我的產業', p.trade);
    lines.push('內容視角：' + voiceLabel(p));
    lines.push('帳號類型：' + accountLabel(p));
    if (p.mbti && VOICE[p.mbti]) lines.push('說話傾向：' + p.mbti + '。' + VOICE[p.mbti]);
    if (p.traits.length) lines.push('語氣：' + p.traits.map(clean).join('、'));
    if (p.values.length) lines.push('在意：' + p.values.map(clean).join('、'));
    if (p.pros.length) lines.push('強項：' + p.pros.map(clean).join('、'));
    if (p.cons.length) lines.push('還在練：' + p.cons.map(clean).join('、'));
    if (p.videoTypes.length) lines.push('偏好形式：' + p.videoTypes.join('、'));
    if (p.scenes.length) lines.push('生活畫面：' + p.scenes.map(clean).join('、') + '。畫面只負責讓人停下來。');
    if (!p.name && !p.positioning) lines.push('人設還沒填完。請不要捏造經歷，只先給可執行的結構。');
    return lines.join('\n');
  }

  function ideaBlock(p, nicheId) {
    const rows = (p.ideas || []).filter((idea) => idea && typeof idea.content === 'string' && idea.content.trim());
    const picked = rows.filter((idea) => !idea.category || idea.category === nicheId);
    if (!picked.length) return '';
    return picked.map((idea) => {
      const content = clean(idea.content).trim();
      const source = typeof idea.sourceType === 'string' ? idea.sourceType.trim() : '';
      return source ? '・' + source + '：' + content : '・' + content;
    }).join('\n');
  }

  function clampCount(raw) {
    const text = String(raw ?? '').trim();
    if (!text) return 5;
    const n = Number.parseInt(text, 10);
    if (!Number.isFinite(n)) return 5;
    return Math.min(10, Math.max(1, n));
  }

  function formulaBlock(item, chosen) {
    if (!item || !chosen) return '';
    return '【這次的主題】' + item.label + '\n【公式】' + chosen.name + '\n' + chosen.body + '\n【秒數節奏】' + chosen.pace + '\n【多層行動呼籲】\n' + chosen.ctas.join('\n');
  }

  function buildPrompt(kind) {
    const p = active();
    if (!p.industry) return { error: '請先在人設第 1 步選擇產業。' };
    const nicheId = $('promptNiche').value;
    const item = topicById(p, nicheId);
    if (!item && kind !== 'more') return { error: '請先在人設裡勾選至少一個主題。' };
    const guard = p.industry === 'insurance' ? INSURANCE_GUARD : GENERAL_GUARD;
    const domain = p.industry === 'insurance' ? '【領域】保險業務' : '【領域】其他行業';
    const blocks = [domain, '【合規界線】\n' + guard, '【六大選題評估標準】\n寫之前先用這六項檢核，有一項不合格就改到合格再寫。\n' + criteriaText()];
    if (kind === 'more') {
      const n = clampCount($('promptCountC').value);
      $('promptCountC').value = String(n);
      blocks.push('【內容視角】' + voiceLabel(p));
      blocks.push('【帳號類型】' + accountLabel(p));
      blocks.push('請沿用這個對話裡已經設定的人設與界線，再寫 ' + n + ' 個不同角度。不要重覆同一種開頭。每個角度都要能直接拍，並遵守上面的合規界線與六大選題評估標準。');
      return { text: blocks.join('\n\n') };
    }
    if (kind === 'polish') {
      const extra = p.industry === 'insurance' ? INSURANCE_POLISH : [];
      const checks = POLISH.concat(extra).map((row, i) => (i + 1) + '. ' + row).join('\n');
      blocks.push('【請你檢查我貼在後面的稿】\n' + checks + '\n\n我的稿如下：');
      return { text: blocks.join('\n\n') };
    }
    blocks.push('【這個人】\n' + personaLines(p));
    const chosen = selectedFormula(item);
    const formulaText = formulaBlock(item, chosen);
    if (formulaText) blocks.push(formulaText);
    const ideas = ideaBlock(p, nicheId);
    if (ideas) blocks.push('【可以參考的真實句子】\n' + ideas);
    if (kind === 'given') {
      const subject = clean($('promptTopicText').value).trim();
      if (!subject) return { error: '請先寫這次想講的主題。' };
      blocks.push('【指定題目】\n' + subject + '\n\n請依這個人的語氣、內容視角、帳號類型與上面的界線，寫 1 支可直接念的短影音口白。開頭進入處境，中段只留一件事，節奏依照上面的秒數，結尾用多層行動呼籲裡的邀請，而不是逼單。');
    } else {
      const n = clampCount($('promptCountA').value);
      $('promptCountA').value = String(n);
      blocks.push('請寫 ' + n + ' 個不同角度。每個角度包含：標題、依秒數節奏可念的口白、為什麼這個開頭站得住、六大選題評估各一句。不要每支都用同一種起手式。人設沒寫到的經歷不要捏造。');
    }
    return { text: blocks.join('\n\n') };
  }

  function clearPrompt() {
    $('promptOutput').textContent = '選好上面的方式後，提示詞會出現在這裡。';
    $('promptError').textContent = '';
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) { /* fallback below */ }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '0';
      area.style.left = '0';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.focus();
      area.select();
      area.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }

  async function produce(kind) {
    const result = buildPrompt(kind);
    if (result.error) {
      $('promptError').textContent = result.error;
      toast(result.error);
      return;
    }
    $('promptError').textContent = '';
    $('promptOutput').textContent = result.text;
    const ok = await copyText(result.text);
    toast(ok ? '已複製。也可以直接貼給你的 AI 助理' : '沒有自動複製，請直接選取上方文字');
    $('promptOutput').scrollIntoView({ block: 'start' });
  }

  function adviceBlock(title, advice) {
    const panel = document.createElement('div');
    panel.className = 'panel';
    const heading = document.createElement('h3');
    heading.textContent = title;
    panel.appendChild(heading);
    [['內容支柱比例', advice.pillars], ['起步系列', advice.series], ['CTA 策略', advice.cta], ['注意事項', advice.notes]].forEach(([label, text]) => {
      const h = document.createElement('p');
      h.style.fontWeight = '700';
      h.style.marginBottom = '2px';
      h.textContent = label;
      const body = document.createElement('p');
      body.textContent = text;
      panel.append(h, body);
    });
    return panel;
  }

  function renderAdvice() {
    const p = active();
    const host = $('adviceBody');
    host.replaceChildren();
    const intro = document.createElement('div');
    intro.className = 'panel';
    const h = document.createElement('h3');
    h.textContent = '名稱與定位';
    intro.appendChild(h);
    const text = (p.name || '') + (p.positioning || '');
    const flags = p.industry === 'insurance'
      ? ['保證理賠', '穩賺', '一定過', '免稅', '最強']
      : ['保證有效', '永久', '零風險', '百分之百', '全台第一'];
    flags.forEach((word) => {
      if (text.includes(word)) {
        const item = document.createElement('p');
        item.textContent = '「' + word + '」容易被聽成承諾。改成你實際做過的範圍，或直接刪掉。';
        intro.appendChild(item);
      }
    });
    if (!p.name.trim()) {
      const item = document.createElement('p');
      item.textContent = '還沒有暱稱。用一個別人叫得出口的名字，比只寫職業清楚。';
      intro.appendChild(item);
    }
    if (!p.positioning.trim()) {
      const item = document.createElement('p');
      item.textContent = '還沒有一句話定位。寫你幫誰把什麼事看懂。';
      intro.appendChild(item);
    }
    if (p.niches.length >= 5) {
      const item = document.createElement('p');
      item.textContent = '主題選了 ' + p.niches.length + ' 個。先留下最常拍的兩個，其餘以後再加。';
      intro.appendChild(item);
    }
    if (intro.childElementCount === 1) {
      const item = document.createElement('p');
      item.textContent = '名稱和定位目前沒有看到常見的誇大用語。';
      intro.appendChild(item);
    }
    host.appendChild(intro);
    if (!p.industry) {
      const empty = document.createElement('p');
      empty.className = 'lede';
      empty.textContent = '先選擇產業，建議才知道要講哪一套界線。';
      host.appendChild(empty);
      return;
    }
    const seen = new Set();
    const topics = allTopics(p).filter((item) => p.niches.includes(item.id));
    if (!topics.length) {
      const empty = document.createElement('p');
      empty.className = 'lede';
      empty.textContent = '勾了主題之後，這裡會出現該主題的拍法提醒。';
      host.appendChild(empty);
      return;
    }
    topics.forEach((item) => {
      const key = item.label.trim();
      if (!key || seen.has(key)) return;
      seen.add(key);
      host.appendChild(adviceBlock(item.label, item.advice));
    });
  }

  function applyShow() {
    const p = active();
    if (p.industry !== 'insurance') return;
    const dirty = p.name || p.title || p.positioning || p.niches.length || p.traits.length || p.scenes.length;
    const run = () => {
      const person = active();
      person.industry = 'insurance';
      person.trade = '';
      person.name = '秀老闆';
      person.title = '藝世錄團隊長';
      person.positioning = '昶勝軍的藝世錄團隊長。把家庭保障講成聽得懂的人話，不畫大餅。';
      person.audience = '三十到四十五歲、同時顧父母和小孩的家庭';
      person.voice = 'first';
      person.accountType = 'personal';
      person.traits = ['直球', '先講結論', '帶著笑'];
      person.values = ['把話說清楚', '家人一起決定', '長期信任'];
      person.niches = ['family', 'claim', 'daily', 'life'];
      person.customNiches = [];
      person.pros = ['能把複雜的事收成一句', '願意先做給別人看'];
      person.cons = ['步調偏快', '不太喜歡繞圈'];
      person.scenes = ['黑 Volvo V60', '露營', '六隻鸚鵡'];
      person.videoTypes = ['口播', '生活片段'];
      person.theme = 'well';
      person.mbti = 'ENTJ';
      person.quiz = { answers: ['E', 'E', 'E', 'N', 'N', 'N', 'T', 'T', 'T', 'J', 'J', 'J'], index: 12 };
      person.progress = { step: 8, furthest: 8 };
      save();
      clearPrompt();
      render();
      toast('已套用 Show 的保險範例');
    };
    if (!dirty) run();
    else confirmBox('覆蓋這份人設？', '會改成 Show 的保險範例，目前已填的內容會被換掉。').then((ok) => { if (ok) run(); });
  }

  function renderRecoveryNote() {
    $('recoveryNote').hidden = !localStorage.getItem(RECOVERY);
  }

  function showCorrupt(show) {
    $('corrupt').hidden = !show;
  }

  function renderChangelog() {
    const host = $('changelogBody');
    host.replaceChildren();
    CHANGELOG.forEach((entry) => {
      const article = document.createElement('article');
      const title = document.createElement('h3');
      title.textContent = entry.date + '　' + entry.version;
      const list = document.createElement('ul');
      entry.items.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      });
      article.append(title, list);
      host.appendChild(article);
    });
  }

  async function checkVersion() {
    try {
      const res = await fetch('version.json', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || typeof data.version !== 'string' || data.version === APP_VERSION) return;
      $('updateText').textContent = '線上已有新版本 ' + data.version + '。你現在用的是 ' + APP_VERSION + '。重新整理後就能用到最新內容。';
      $('updateBar').hidden = false;
    } catch (err) { /* 離線時不擋住使用 */ }
  }

  function bind() {
    document.querySelectorAll('#navDesktop button, #navMobile button').forEach((button) => {
      button.addEventListener('click', () => go(button.dataset.view));
    });
    $('indInsurance').addEventListener('click', () => setIndustry('insurance'));
    $('indGeneral').addEventListener('click', () => setIndustry('general'));
    $('voiceFirst').addEventListener('click', () => setVoice('first'));
    $('voiceThird').addEventListener('click', () => setVoice('third'));
    $('acctPersonal').addEventListener('click', () => setAccount('personal'));
    $('acctBrand').addEventListener('click', () => setAccount('brand'));
    $('btnShowExample').addEventListener('click', applyShow);
    $('pName').addEventListener('input', () => { active().name = $('pName').value; save(); renderSwitcher(); if (active().progress.step === 8) renderCard(); });
    $('pTitle').addEventListener('input', () => { active().title = $('pTitle').value; save(); if (active().progress.step === 8) renderCard(); });
    $('pPositioning').addEventListener('input', () => { active().positioning = $('pPositioning').value; save(); if (active().progress.step === 8) renderCard(); });
    $('pAudience').addEventListener('input', () => { active().audience = $('pAudience').value; save(); if (active().progress.step === 8) renderCard(); });
    $('pTrade').addEventListener('input', () => { active().trade = $('pTrade').value; save(); if (active().progress.step === 8) renderCard(); });
    $('pMbti').addEventListener('change', () => { active().mbti = $('pMbti').value; save(); renderCard(); });
    $('wizardNext').addEventListener('click', () => goStep((active().progress.step || 1) + 1, true));
    $('wizardPrev').addEventListener('click', () => goStep((active().progress.step || 1) - 1, false));
    $('quizPrev').addEventListener('click', () => {
      const p = active();
      p.quiz.index = Math.max(0, (p.quiz.index || 0) - 1);
      save();
      renderQuiz();
    });
    $('quizRetake').addEventListener('click', () => {
      active().quiz = blankQuiz();
      save();
      renderQuiz();
    });
    $('btnAddScene').addEventListener('click', addScene);
    $('sceneInput').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); addScene(); }
    });
    $('btnAddCustomNiche').addEventListener('click', addCustomNiche);
    $('customNicheInput').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); addCustomNiche(); }
    });
    $('btnAddIdea').addEventListener('click', () => {
      const content = $('ideaContent').value.trim();
      if (!content) { toast('請先寫一句話'); return; }
      active().ideas.push({
        id: uid(),
        content,
        sourceType: $('ideaSource').value,
        link: $('ideaLink').value.trim(),
        category: $('ideaCategory').value,
        createdAt: Date.now()
      });
      save();
      $('ideaContent').value = '';
      $('ideaLink').value = '';
      renderIdeas();
      toast('已加入靈感簿');
    });
    $('promptNiche').addEventListener('change', renderFormulaSelect);
    $('promptFormula').addEventListener('change', renderFormulaPreview);
    $('btnPromptA').addEventListener('click', () => produce('topics'));
    $('btnPromptB').addEventListener('click', () => produce('given'));
    $('btnPromptC').addEventListener('click', () => produce('more'));
    $('btnPromptD').addEventListener('click', () => produce('polish'));
    $('btnCopyPrompt').addEventListener('click', async () => {
      const text = $('promptOutput').textContent.trim();
      if (!text || text.startsWith('選好上面')) { toast('請先產生提示詞'); return; }
      const ok = await copyText(text);
      toast(ok ? '已複製。也可以直接貼給你的 AI 助理' : '請直接選取上方文字');
    });
    $('btnToPrompts').addEventListener('click', () => go('prompts'));
    $('btnExport').addEventListener('click', () => {
      const day = new Date().toISOString().slice(0, 10);
      download('爆款提詞器備份_' + day + '.json', JSON.stringify(serialize(), null, 2));
      toast('已下載備份');
    });
    $('btnImport').addEventListener('click', () => {
      const file = $('importFile').files && $('importFile').files[0];
      $('importMessage').textContent = '';
      if (!file) { $('importMessage').textContent = '請先選擇備份檔。'; return; }
      const reader = new FileReader();
      reader.onload = async () => {
        let parsed;
        try { parsed = JSON.parse(String(reader.result || '')); }
        catch (err) { $('importMessage').textContent = '這不是合法的 JSON。'; return; }
        let normalized;
        try { normalized = normalizeState(parsed); }
        catch (err) { $('importMessage').textContent = err.message || '格式不正確'; return; }
        const ok = await confirmBox('用這份備份覆蓋？', '這台裝置上現在的人設與靈感會被換掉。');
        if (!ok) return;
        state = normalized.state;
        corruptLock = false;
        save();
        clearPrompt();
        render();
        go('persona');
        toast(normalized.single ? '已依單一人設格式匯入' : '已匯入');
      };
      reader.readAsText(file);
    });
    $('btnResetAll').addEventListener('click', async () => {
      const ok = await confirmBox('清空所有資料？', '這台裝置上的人設與靈感會刪除。');
      if (!ok) return;
      const fresh = blankPersona();
      state = { personas: [fresh], activePersonaId: fresh.id };
      corruptLock = false;
      save();
      clearPrompt();
      render();
      go('persona');
      toast('已清空');
    });
    $('btnCorruptDownload').addEventListener('click', () => {
      download('爆款提詞器損壞原文.json', localStorage.getItem(RECOVERY) || '', 'application/json');
    });
    $('btnCorruptReset').addEventListener('click', () => {
      const fresh = blankPersona();
      state = { personas: [fresh], activePersonaId: fresh.id };
      corruptLock = false;
      save();
      showCorrupt(false);
      render();
      toast('已從空白開始。損壞原文仍可在備份頁下載。');
    });
    $('btnRecoveryDownload').addEventListener('click', () => {
      const raw = localStorage.getItem(RECOVERY);
      if (raw) download('爆款提詞器損壞原文.json', raw, 'application/json');
    });
    $('btnRecoveryClear').addEventListener('click', () => {
      localStorage.removeItem(RECOVERY);
      renderRecoveryNote();
      toast('已清除復原區');
    });
    $('btnChangelog').addEventListener('click', () => {
      renderChangelog();
      $('changelog').hidden = false;
    });
    $('changelogClose').addEventListener('click', () => { $('changelog').hidden = true; });
    $('btnReload').addEventListener('click', () => { location.reload(); });
  }

  function addScene() {
    const value = $('sceneInput').value.trim();
    if (!value) return;
    const p = active();
    if (!p.scenes.includes(value)) p.scenes.push(value);
    $('sceneInput').value = '';
    save();
    renderScenes();
    renderCard();
  }

  function render() {
    fillBasics();
    renderSwitcher();
    renderIndustry();
    chipButtons($('traitChips'), TRAITS, 'traits');
    chipButtons($('valueChips'), VALUES, 'values');
    chipButtons($('proChips'), PROS, 'pros');
    chipButtons($('conChips'), CONS, 'cons');
    chipButtons($('videoChips'), VIDEOS, 'videoTypes');
    renderConNotes();
    renderThemes();
    renderNiches();
    renderQuiz();
    renderCard();
    renderIdeaCategory();
    renderIdeas();
    renderPromptNiche();
    renderAdvice();
    paintStep();
    renderRecoveryNote();
    fillCriteria('criteriaPersona');
    fillCriteria('criteriaPrompt');
    if ($('appVersionLabel')) $('appVersionLabel').textContent = APP_VERSION;
  }

  function initJumps() {
    const host = $('stepJumps');
    for (let i = 1; i <= STEPS; i += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.step = String(i);
      button.textContent = String(i);
      button.setAttribute('aria-label', '第 ' + i + ' 步');
      button.addEventListener('click', () => goStep(i, false));
      host.appendChild(button);
    }
  }

  function initMbti() {
    Object.keys(VOICE).forEach((key) => {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = key;
      $('pMbti').appendChild(option);
    });
  }

  load();
  initJumps();
  initMbti();
  bind();
  render();
  go('persona');
  checkVersion();
  if (corruptLock) showCorrupt(true);
})();
