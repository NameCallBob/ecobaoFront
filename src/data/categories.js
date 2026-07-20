// 食物分類 — 沿用原專案 foodType,補上英文 key 與代表圖
export const categories = [
  { id: 'fastfood', ft: '速食', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=70&auto=format&fit=crop' },
  { id: 'japanese', ft: '日式', img: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600&q=70&auto=format&fit=crop' },
  { id: 'american', ft: '美式', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=70&auto=format&fit=crop' },
  { id: 'chinese', ft: '中式', img: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=70&auto=format&fit=crop' },
  { id: 'taiwanese', ft: '台式', img: 'https://images.unsplash.com/photo-1552914953-8f3f3f3f3f3f?w=600&q=70&auto=format&fit=crop' },
  { id: 'vegetarian', ft: '素食', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=70&auto=format&fit=crop' },
  { id: 'drinks', ft: '手搖飲', img: 'https://images.unsplash.com/photo-1558857563-b371033873b8?w=600&q=70&auto=format&fit=crop' },
  { id: 'fried', ft: '炸物', img: 'https://images.unsplash.com/photo-1626082927389-6cd097cee6a6?w=600&q=70&auto=format&fit=crop' },
  { id: 'bakery', ft: '烘焙', img: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=70&auto=format&fit=crop' },
  { id: 'dessert', ft: '甜點', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&q=70&auto=format&fit=crop' },
]

export const categoryLabel = (id) => categories.find((c) => c.id === id)?.ft ?? id
