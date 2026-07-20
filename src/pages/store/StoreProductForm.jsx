import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Save,
  ImageIcon,
  Sparkles,
  Tag,
  Clock,
} from 'lucide-react'
import {
  Card,
  Button,
  Input,
  Textarea,
  Select,
  Checkbox,
  Badge,
  SmartImage,
} from '@/components/ui'
import { currency, discountLabel, discountPercent } from '@/lib/format'
import { cn } from '@/lib/cn'
import { categories } from '@/data/categories'
import { allergens } from '@/data/allergens'
import { useToast } from '@/context/ToastContext'
import { storeProducts } from './_shared'

const catOptions = categories.map((c) => ({ value: c.id, label: c.ft }))

const EMPTY = {
  name: '',
  category: '',
  description: '',
  originalPrice: '',
  price: '',
  totalStock: '',
  pickupStart: '',
  pickupEnd: '',
  allergens: [],
  surprise: false,
  image: '',
}

export default function StoreProductForm() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { id } = useParams()
  const editing = Boolean(id)

  const initial = useMemo(() => {
    if (!id) return EMPTY
    const p = storeProducts.find((x) => x.id === id)
    if (!p) return EMPTY
    return {
      name: p.name,
      category: p.category,
      description: p.description || '',
      originalPrice: String(p.originalPrice ?? ''),
      price: String(p.price ?? ''),
      totalStock: String(p.totalStock ?? ''),
      pickupStart: p.pickupWindow?.start || '',
      pickupEnd: p.pickupWindow?.end || '',
      allergens: p.allergens || [],
      surprise: !!p.surprise,
      image: p.image || '',
    }
  }, [id])

  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (key) => (e) => {
    const value = e?.target ? e.target.value : e
    setForm((f) => ({ ...f, [key]: value }))
  }

  function toggleAllergen(aid) {
    setForm((f) => ({
      ...f,
      allergens: f.allergens.includes(aid)
        ? f.allergens.filter((x) => x !== aid)
        : [...f.allergens, aid],
    }))
  }

  const original = Number(form.originalPrice) || 0
  const price = Number(form.price) || 0
  const discount = original > 0 && price > 0 ? discountLabel(original, price) : null
  const percent = original > 0 && price > 0 ? discountPercent(original, price) : 0

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = '請輸入品名'
    if (!form.category) next.category = '請選擇分類'
    if (!form.originalPrice || original <= 0) next.originalPrice = '請輸入有效原價'
    if (!form.price || price <= 0) next.price = '請輸入有效優惠價'
    else if (original > 0 && price >= original) next.price = '優惠價需低於原價'
    if (!form.totalStock || Number(form.totalStock) <= 0) next.totalStock = '請輸入數量'
    if (!form.pickupStart) next.pickupStart = '請設定開始時間'
    if (!form.pickupEnd) next.pickupEnd = '請設定結束時間'
    else if (form.pickupStart && form.pickupEnd <= form.pickupStart) next.pickupEnd = '結束需晚於開始'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) {
      toast.error('請修正表單中的錯誤')
      return
    }
    setSaving(true)
    // demo:不做真實儲存
    setTimeout(() => {
      toast.success(editing ? '商品已更新' : '商品已新增')
      navigate('/store-admin/products')
    }, 500)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/store-admin/products"
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          返回商品管理
        </Link>
        <h1 className="mt-3 font-serif text-2xl font-bold text-foreground sm:text-3xl">
          {editing ? '編輯商品' : '新增剩食商品'}
        </h1>
        <p className="mt-1 text-muted-foreground">
          設定商品資訊與取貨時段,把當日餘量化為划算的驚喜。
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* 基本資訊 */}
        <Card className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-serif text-lg font-semibold text-foreground">基本資訊</h2>
          </div>
          <Input
            label="品名"
            required
            placeholder="例如:炸物驚喜福袋"
            value={form.name}
            onChange={set('name')}
            error={errors.name}
          />
          <Select
            label="分類"
            required
            placeholder="請選擇分類"
            options={catOptions}
            value={form.category}
            onChange={set('category')}
            error={errors.category}
          />
          <Textarea
            label="商品描述"
            rows={3}
            placeholder="描述內容物、份量與特色…"
            value={form.description}
            onChange={set('description')}
            helper="讓顧客了解福袋可能包含的內容"
          />
        </Card>

        {/* 定價與數量 */}
        <Card className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 className="font-serif text-lg font-semibold text-foreground">定價與數量</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="原價"
              required
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="280"
              value={form.originalPrice}
              onChange={set('originalPrice')}
              error={errors.originalPrice}
            />
            <Input
              label="優惠價"
              required
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="119"
              value={form.price}
              onChange={set('price')}
              error={errors.price}
            />
            <Input
              label="數量"
              required
              type="number"
              min="1"
              inputMode="numeric"
              placeholder="16"
              value={form.totalStock}
              onChange={set('totalStock')}
              error={errors.totalStock}
            />
          </div>
          {discount && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-primary/8 px-4 py-3 text-sm">
              <Badge variant="accent">{discount}</Badge>
              <span className="text-muted-foreground">
                現省 <span className="tabular font-semibold text-foreground">{currency(original - price)}</span>
                (省 {percent}%)
              </span>
            </div>
          )}
        </Card>

        {/* 取貨時段 */}
        <Card className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-info" aria-hidden="true" />
            <h2 className="font-serif text-lg font-semibold text-foreground">取貨時段</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="開始時間"
              required
              type="time"
              value={form.pickupStart}
              onChange={set('pickupStart')}
              error={errors.pickupStart}
            />
            <Input
              label="結束時間"
              required
              type="time"
              value={form.pickupEnd}
              onChange={set('pickupEnd')}
              error={errors.pickupEnd}
            />
          </div>
        </Card>

        {/* 過敏原 / 福袋 */}
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-lg font-semibold text-foreground">過敏原標示</h2>
          <div className="flex flex-wrap gap-2">
            {allergens.map((a) => {
              const active = form.allergens.includes(a.id)
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleAllergen(a.id)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors',
                    active
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground',
                  )}
                >
                  {a.label}
                </button>
              )
            })}
          </div>
          <div className="border-t border-border pt-4">
            <Checkbox
              label="設為驚喜福袋(內容物隨機組合)"
              checked={form.surprise}
              onChange={(e) => setForm((f) => ({ ...f, surprise: e.target.checked }))}
            />
          </div>
        </Card>

        {/* 圖片 + 即時預覽 */}
        <Card className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-serif text-lg font-semibold text-foreground">商品圖片</h2>
          </div>
          <Input
            label="圖片網址"
            type="url"
            placeholder="https://…"
            value={form.image}
            onChange={set('image')}
            helper="貼上圖片 URL,下方即時預覽"
          />
          <div>
            <p className="mb-1.5 text-sm font-medium text-foreground">預覽</p>
            <div className="max-w-xs">
              <SmartImage
                src={form.image}
                alt={form.name || '商品預覽'}
                ratio="4/3"
                className="rounded-2xl"
              />
            </div>
          </div>
        </Card>

        {/* 動作 */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/store-admin/products')}
            className="sm:w-auto"
          >
            取消
          </Button>
          <Button type="submit" leftIcon={Save} loading={saving} className="sm:w-auto">
            {editing ? '儲存變更' : '新增商品'}
          </Button>
        </div>
      </form>
    </div>
  )
}
