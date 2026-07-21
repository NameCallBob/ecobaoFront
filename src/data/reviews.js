// ============================================================
//  店家評論 seed 資料 (純前端 demo)
//  storeId 對應 stores.js:chenguang / ichigo / greenhill / agu /
//  volcano / zhenyan / maple / chuanyue
//  rating 範圍 3.5–5;date 為 ISO 字串;tags 為評論標籤。
// ============================================================

export const reviews = [
  // ---- 晨光麵包坊 chenguang ----
  { id: 'r-cg-1', storeId: 'chenguang', user: '惜食小綠', rating: 5, date: '2024-06-28T18:42:00+08:00', text: '傍晚拿的驚喜福袋整整六款麵包,可頌還帶著餘溫!用不到一半的價格買到這麼多,超級划算又不浪費,會回購。', tags: ['份量足', '划算', '新鮮'] },
  { id: 'r-cg-2', storeId: 'chenguang', user: 'Amber_H', rating: 4.5, date: '2024-06-20T19:05:00+08:00', text: '生吐司濕潤綿密,隔天回烤一樣好吃。取貨動線順暢,老闆很親切地介紹當天有哪些款式。', tags: ['口感佳', '服務親切'] },
  { id: 'r-cg-3', storeId: 'chenguang', user: '麵包控阿凱', rating: 5, date: '2024-05-30T18:20:00+08:00', text: '固定下班來報到,福袋每次搭配都不一樣很有驚喜感。支持這種不隔夜、把好東西留給惜食客人的店。', tags: ['驚喜福袋', '回訪客'] },
  { id: 'r-cg-4', storeId: 'chenguang', user: '林太太', rating: 4, date: '2024-05-12T17:50:00+08:00', text: '整體很棒,唯一小可惜是我到的時候熱門的鹽可頌已經被拿完了,建議早點來。', tags: ['熱門售罄'] },

  // ---- 一期一會壽司 ichigo ----
  { id: 'r-ic-1', storeId: 'ichigo', user: 'Sushi_Lover', rating: 5, date: '2024-06-25T20:35:00+08:00', text: '閉店前的綜合握壽司福袋 CP 值太高,鮭魚厚實新鮮完全沒有腥味,10 貫不到兩百真的佛心。', tags: ['新鮮', 'CP值高'] },
  { id: 'r-ic-2', storeId: 'ichigo', user: '安妮', rating: 4.5, date: '2024-06-08T20:50:00+08:00', text: '親子丼的鮭魚卵一顆顆爆漿好滿足,飯量剛好。即期優惠時段人有點多,要有排隊心理準備。', tags: ['份量足', '需排隊'] },
  { id: 'r-ic-3', storeId: 'ichigo', user: '職人迷', rating: 4, date: '2024-05-22T20:40:00+08:00', text: '味道很棒,師傅手藝沒話說。只是即期品種類要看當天,想吃特定口味不一定有,隨緣。', tags: ['品質穩定'] },
  { id: 'r-ic-4', storeId: 'ichigo', user: 'K.Wu', rating: 3.5, date: '2024-04-30T20:55:00+08:00', text: '壽司本身不錯,那天福袋以玉子和花壽司居多,生魚片比例偏少了些。整體還是值得。', tags: ['內容隨機'] },

  // ---- 綠丘沙拉吧 greenhill ----
  { id: 'r-gh-1', storeId: 'greenhill', user: '蔬食日常', rating: 5, date: '2024-06-30T18:15:00+08:00', text: '蔬食穀物福袋滿滿一大盒,配菜很有誠意,連濃湯都附。吃得健康又不製造浪費,理念滿分。', tags: ['蔬食友善', '份量足', '理念認同'] },
  { id: 'r-gh-2', storeId: 'greenhill', user: 'Vivian', rating: 5, date: '2024-06-14T18:40:00+08:00', text: '生菜脆到會發出聲音,酪梨雞胸沙拉的舒肥雞很嫩。油醋醬清爽不膩,健身餐首選。', tags: ['新鮮', '健身友善'] },
  { id: 'r-gh-3', storeId: 'greenhill', user: '小農粉', rating: 4.5, date: '2024-05-28T19:10:00+08:00', text: '知道用的是在地小農蔬果就很有共鳴,水果盒切得漂亮又甜。價格再親民一點就完美。', tags: ['在地食材', '新鮮'] },

  // ---- 阿古早味便當 agu ----
  { id: 'r-ag-1', storeId: 'agu', user: '工地阿明', rating: 5, date: '2024-06-27T13:45:00+08:00', text: '半價的排骨便當份量完全沒縮水,三菜一飯吃得超飽。上班族的救星,錢包跟地球都感謝它。', tags: ['份量足', '划算', '古早味'] },
  { id: 'r-ag-2', storeId: 'agu', user: '省錢達人', rating: 4.5, date: '2024-06-11T18:50:00+08:00', text: '雞腿滷得入味,配菜每天不一樣很有家常感。惜食便當時段限定要卡好時間去搶。', tags: ['入味', '限時搶'] },
  { id: 'r-ag-3', storeId: 'agu', user: '陳先生', rating: 4, date: '2024-05-19T19:00:00+08:00', text: '古早味福袋兩個便當百元有找,適合帶回家跟家人分。老闆娘很有人情味。', tags: ['適合分享', '服務親切'] },
  { id: 'r-ag-4', storeId: 'agu', user: 'Momo', rating: 3.5, date: '2024-04-25T13:50:00+08:00', text: '味道很古早味我喜歡,不過那次配菜偏油了點。份量跟價格還是無可挑剔。', tags: ['份量足'] },

  // ---- 火山炸雞 volcano ----
  { id: 'r-vc-1', storeId: 'volcano', user: '炸物星人', rating: 5, date: '2024-06-29T20:55:00+08:00', text: '炸物驚喜福袋根本吃到飽的概念,炸雞、雞塊、薯條全都有,酥脆度即使放涼還在。學生錢包救星!', tags: ['份量爆滿', '學生優惠', '划算'] },
  { id: 'r-vc-2', storeId: 'volcano', user: '大胃王娜娜', rating: 4.5, date: '2024-06-16T21:10:00+08:00', text: '卡拉雞腿堡厚實多汁,醃料很香。福袋內容隨機但每次都超值,唯一缺點是太邪惡會胖。', tags: ['多汁', '香料入味'] },
  { id: 'r-vc-3', storeId: 'volcano', user: 'Leo', rating: 4, date: '2024-05-24T21:00:00+08:00', text: '晚上收攤前來撿便宜,雞塊還是熱的。人氣很旺常常要等現炸,建議先打電話問。', tags: ['需等候', '現炸'] },
  { id: 'r-vc-4', storeId: 'volcano', user: '宵夜黨', rating: 4.5, date: '2024-05-06T21:30:00+08:00', text: '宵夜時段的救贖,一份福袋兩個人吃剛好。把賣不完的變成美味不浪費,大推這種做法。', tags: ['適合分享', '理念認同'] },

  // ---- 珍研茶事 zhenyan ----
  { id: 'r-zy-1', storeId: 'zhenyan', user: '手搖成癮', rating: 5, date: '2024-06-26T21:40:00+08:00', text: '飲品福袋兩杯只要 69,黑糖珍珠鮮奶的珍珠 Q 彈、黑糖香氣十足,完全喝得出用料實在。', tags: ['用料實在', '划算'] },
  { id: 'r-zy-2', storeId: 'zhenyan', user: '茶控 Jenny', rating: 4.5, date: '2024-06-13T22:05:00+08:00', text: '水果茶用的是現切水果不是罐頭,酸甜清爽。打烊前來還能撿到招牌品項很開心。', tags: ['新鮮水果', '招牌'] },
  { id: 'r-zy-3', storeId: 'zhenyan', user: '路過的貓', rating: 4, date: '2024-05-20T22:00:00+08:00', text: '鮮奶茶奶香濃郁不錯喝,福袋是隨機組合,想喝特定口味要碰運氣。整體物超所值。', tags: ['內容隨機'] },
  { id: 'r-zy-4', storeId: 'zhenyan', user: 'Ivy', rating: 5, date: '2024-04-28T21:50:00+08:00', text: '每天下班經過都想帶一杯,現在還能用惜食價支持減少浪費,喝起來更心安理得了。', tags: ['回訪客', '理念認同'] },

  // ---- 楓糖鬆餅屋 maple ----
  { id: 'r-mp-1', storeId: 'maple', user: '甜點胃', rating: 5, date: '2024-06-24T18:20:00+08:00', text: '甜點驚喜福袋開箱超療癒,列日鬆餅外脆內軟帶珍珠糖顆粒,舒芙蕾入口即化。下午茶完美收尾。', tags: ['療癒', '口感佳'] },
  { id: 'r-mp-2', storeId: 'maple', user: 'Chloe', rating: 4.5, date: '2024-06-09T18:45:00+08:00', text: '草莓舒芙蕾鬆餅澎鬆到不可思議,草莓新鮮微酸剛好解膩。小店溫馨,老闆手沖咖啡也好喝。', tags: ['澎鬆', '氛圍佳'] },
  { id: 'r-mp-3', storeId: 'maple', user: '週末限定', rating: 4, date: '2024-05-15T18:30:00+08:00', text: '甜點很有水準,唯一小缺點是只開到週日、時段又短,想吃要提早計畫。福袋內容很值。', tags: ['營業受限'] },

  // ---- 川嶽小廚 chuanyue ----
  { id: 'r-cy-1', storeId: 'chuanyue', user: '嗜辣族', rating: 5, date: '2024-06-23T20:50:00+08:00', text: '家常福袋 15 顆手工水餃加滷味拼盤才百來塊,水餃皮 Q 餡多,滷味夠味。宵夜跟隔天午餐都解決了。', tags: ['份量足', '手工', '划算'] },
  { id: 'r-cy-2', storeId: 'chuanyue', user: 'David', rating: 4.5, date: '2024-06-10T21:00:00+08:00', text: '麻婆豆腐麻辣香濃很下飯,微辣程度剛好。晚間限定的優惠很值得專程跑一趟。', tags: ['下飯', '道地'] },
  { id: 'r-cy-3', storeId: 'chuanyue', user: '水餃狂', rating: 4, date: '2024-05-17T21:10:00+08:00', text: '水餃真的是手工的,口感扎實。距離對我來說有點遠,但為了這份 CP 值可以接受。', tags: ['手工', 'CP值高'] },
  { id: 'r-cy-4', storeId: 'chuanyue', user: '阿川老饕', rating: 4.5, date: '2024-04-29T20:55:00+08:00', text: '道地川味,鑊氣熱炒可惜福袋沒有,但滷味與水餃已經很滿足。把餘量做成福袋的巧思給讚。', tags: ['道地', '理念認同'] },
]

// 取得某店家全部評論(依日期新到舊)
export const reviewsByStore = (storeId) =>
  reviews
    .filter((r) => r.storeId === storeId)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

// 某店家評分統計:{ average, count, distribution: {5,4,3,2,1} }
export const storeRatingSummary = (storeId) => {
  const list = reviews.filter((r) => r.storeId === storeId)
  const count = list.length
  if (count === 0) {
    return { average: 0, count: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } }
  }
  const sum = list.reduce((acc, r) => acc + r.rating, 0)
  const average = Math.round((sum / count) * 10) / 10
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  list.forEach((r) => {
    const bucket = Math.round(r.rating)
    const key = Math.min(5, Math.max(1, bucket))
    distribution[key] += 1
  })
  return { average, count, distribution }
}
