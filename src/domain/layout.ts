export type WidgetId = 'timer' | 'mixer' | 'parking' | 'calculator' | 'alarms' | 'diary' | 'youtube' | 'radio'
export interface Box { x: number; y: number; open: boolean }
export type Layout = Record<WidgetId, Box>
interface Size { w: number; h: number }

const within = (n: number, max: number) => Math.min(Math.max(n, 0), Math.max(max, 0))

export const clamp = (box: Box, size: Size, view: Size): Box => ({
  ...box,
  x: within(box.x, view.w - size.w),
  y: within(box.y, view.h - size.h),
})

export const DEFAULT_LAYOUT: Layout = {
  timer: { x: 32, y: 144, open: true },
  mixer: { x: 420, y: 144, open: true },
  parking: { x: 800, y: 144, open: true },
  calculator: { x: 800, y: 370, open: false },
  alarms: { x: 1120, y: 144, open: false },
  diary: { x: 420, y: 200, open: false },
  youtube: { x: 800, y: 300, open: false },
  radio: { x: 32, y: 420, open: false },
}

/** Accetta anche disposizioni salvate prima che esistessero i widget più recenti. */
export const isLayout = (v: unknown): v is Partial<Layout> =>
  typeof v === 'object' && v !== null &&
  (Object.keys(DEFAULT_LAYOUT) as WidgetId[]).every((id) => {
    const box = (v as Partial<Layout>)[id]
    return box === undefined || (Number.isFinite(box?.x) && Number.isFinite(box?.y) && typeof box.open === 'boolean')
  })
