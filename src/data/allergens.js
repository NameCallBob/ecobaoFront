// 過敏原 — 沿用原專案 foodAllergen (台灣食藥署常見過敏原標示)
export const allergens = [
  { id: 'eggs', label: '蛋' },
  { id: 'milk', label: '奶' },
  { id: 'gluten', label: '麩質' },
  { id: 'soy', label: '大豆' },
  { id: 'peanut', label: '花生' },
  { id: 'almond', label: '杏仁' },
  { id: 'crustaceans', label: '甲殼類' },
  { id: 'fish', label: '魚' },
  { id: 'mango', label: '芒果' },
  { id: 'sesame', label: '芝麻' },
  { id: 'pecan', label: '胡桃' },
  { id: 'walnut', label: '核桃' },
  { id: 'cashew', label: '腰果' },
  { id: 'hazelnut', label: '榛果' },
  { id: 'so2', label: '二氧化硫（亞硫酸鹽）' },
]

export const allergenLabel = (id) => allergens.find((a) => a.id === id)?.label ?? id
