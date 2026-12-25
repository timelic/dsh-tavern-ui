import React, { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Dialog,
  DraggableImage,
  FailureNotice,
  Grid,
  Icon,
  ImageLightbox,
  Inline,
  ListItem,
  Mark,
  MessageProvider,
  Pagination,
  PanelHeader,
  Pill,
  QrCode,
  Section,
  Stack,
  StatusBadge,
  Tabs,
  Text,
  Upload,
  fileSizeText,
  useMessage,
  useRetryNotice,
  type FileDragActions,
  type UploadItem,
} from '@dsh-tavern/ui'
import { FileTypeIcon } from '@dsh-tavern/ui/blocks'

type CgItem = {
  id: string
  title: string
  category: '场景' | '立绘' | '过场'
  size: number
  src: string
}

function makeSceneDataUrl(c1: string, c2: string, c3: string, accent: string) {
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient></defs><rect width="480" height="300" fill="url(#g)"/><circle cx="350" cy="86" r="34" fill="${accent}" opacity="0.9"/><path d="M0 218 Q130 182 260 218 T480 204 L480 300 L0 300 Z" fill="#0f172a" opacity="0.68"/></svg>`,
    )
  )
}

const cgItems: CgItem[] = [
  { id: 'cg-1', title: '北岸灯塔 · 雾夜', category: '场景', size: 1_420_000, src: makeSceneDataUrl('#1e293b', '#3b82f6', '#f59e0b', '#fef3c7') },
  { id: 'cg-2', title: '林舟 · 防波堤立绘', category: '立绘', size: 980_400, src: makeSceneDataUrl('#312e81', '#6366f1', '#ec4899', '#fce7f3') },
  { id: 'cg-3', title: '周五夜航客轮', category: '过场', size: 1_860_200, src: makeSceneDataUrl('#0f172a', '#0ea5e9', '#14b8a6', '#ccfbf1') },
  { id: 'cg-4', title: '旧城档案馆内景', category: '场景', size: 1_120_800, src: makeSceneDataUrl('#292524', '#b45309', '#f59e0b', '#fef9c3') },
  { id: 'cg-5', title: '许遥 · 雪山电台', category: '立绘', size: 840_600, src: makeSceneDataUrl('#1e3a8a', '#38bdf8', '#e0f2fe', '#ffffff') },
  { id: 'cg-6', title: '潮落时的渡口', category: '过场', size: 1_510_000, src: makeSceneDataUrl('#3b0764', '#9333ea', '#f97316', '#ffedd5') },
]

const packFiles = [
  { name: 'harbor-pack-v2.zip', role: '完整场景资产包', size: 18_420_000, status: 'success' as const, label: '已挂载' },
  { name: 'linzhou-expressions.png', role: '角色差分图集', size: 3_240_000, status: 'success' as const, label: '已挂载' },
  { name: 'ferry-ambient.mp3', role: '海浪环境音轨', size: 6_180_000, status: 'progress' as const, label: '转码中' },
  { name: 'worldbook-manifest.json', role: '资产绑定清单', size: 18_400, status: 'success' as const, label: '已校验' },
]

function AssetsWorkbench() {
  const message = useMessage()
  const [tab, setTab] = useState<'gallery' | 'files' | 'import'>('gallery')
  const [categories, setCategories] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [lightbox, setLightbox] = useState<CgItem | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [syncError, setSyncError] = useState<string | undefined>('远程图床索引刷新超时，当前展示本地缓存资产')
  const [retrying, setRetrying] = useState(false)
  const [uploads, setUploads] = useState<UploadItem[]>([
    { uid: 'u1', name: 'linzhou-card-v2.png', size: 1_280_400, status: 'done', percent: 100 },
    { uid: 'u2', name: 'harbor-worldbook.json', size: 24_600, status: 'done', percent: 100 },
  ])

  const retryNotice = useRetryNotice(syncError, retrying, () => {
    setRetrying(true)
    window.setTimeout(() => {
      setRetrying(false)
      setSyncError(undefined)
      message.success('资产包索引已重新同步')
    }, 600)
  })

  const fileDrag = useMemo<FileDragActions>(
    () => ({
      async prepare(source) {
        return {
          start(transfer) {
            transfer.setData('text/plain', source.name ?? 'cg.svg')
            return true
          },
          release() {},
        }
      },
      reportFailure() {
        message.error('准备拖拽原图失败')
      },
    }),
    [message],
  )

  const filtered = categories.length ? cgItems.filter((item) => categories.includes(item.category)) : cgItems
  const pageSize = 4
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize)

  function toggleCategory(cat: string) {
    setPage(1)
    setCategories((prev) => (prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat]))
  }

  return (
    <Stack gap={16}>
      <PanelHeader
        title="资产包与 CG 画廊"
        description="管理人物立绘、场景 CG 与本地导入资产包"
        badge={<StatusBadge tone={syncError ? 'warning' : 'success'}>{syncError ? '缓存模式' : '已同步'}</StatusBadge>}
      >
        <Button size="sm" variant="outline" onClick={() => setShareOpen(true)}>
          局域网扫码
        </Button>
        <Button size="sm" variant="primary" onClick={() => setTab('import')}>
          导入资产
        </Button>
      </PanelHeader>

      {retryNotice.message && (
        <FailureNotice
          message={retryNotice.message}
          retryLabel="重试同步"
          retryBusy={retryNotice.retryBusy}
          retryFailed={retryNotice.retryFailed}
          onRetry={retryNotice.onRetry}
        >
          仅影响远端封面更新，本地已挂载的 6 张 CG 与 4 个资产文件可正常浏览和拖拽。
        </FailureNotice>
      )}

      <Tabs
        label="资产视图"
        size="md"
        activeKey={tab}
        onChange={setTab}
        items={[
          { key: 'gallery', label: 'CG 画廊', count: filtered.length },
          { key: 'files', label: '文件清单', count: packFiles.length },
          { key: 'import', label: '导入资产包', count: uploads.length },
        ]}
      />

      {tab === 'gallery' && (
        <Stack gap={14}>
          <Inline gap={6} justify="space-between">
            <Inline gap={6}>
              {(['场景', '立绘', '过场'] as const).map((cat) => (
                <Pill key={cat} active={categories.includes(cat)} onClick={() => toggleCategory(cat)}>
                  {cat}
                </Pill>
              ))}
            </Inline>
            <Text variant="caption" tone="tertiary">
              点击查看大图 · 支持直接拖拽原图
            </Text>
          </Inline>

          <Grid gap={12} style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            {pageItems.map((item) => (
              <Card key={item.id} padding="sm">
                <Stack gap={8}>
                  <DraggableImage
                    src={item.src}
                    name={item.title + '.svg'}
                    alt={item.title}
                    fileDrag={fileDrag}
                    onClick={() => setLightbox(item)}
                    style={{
                      width: '100%',
                      aspectRatio: '16 / 10',
                      objectFit: 'cover',
                      borderRadius: 'var(--dsw-radius-md)',
                      cursor: 'zoom-in',
                      display: 'block',
                    }}
                  />
                  <Inline justify="space-between" gap={6}>
                    <Inline gap={4}>
                      <Text variant="secondaryStrong">{item.title}</Text>
                      {item.id === 'cg-1' && <Mark kind="official" label="官方内置场景" size={14} />}
                    </Inline>
                    <Badge tone="neutral">{item.category}</Badge>
                  </Inline>
                  <Inline justify="space-between">
                    <Text variant="caption" tone="tertiary" tabular>
                      {fileSizeText(item.size)}
                    </Text>
                    <Button size="sm" variant="ghost" onClick={() => setLightbox(item)}>
                      预览原图
                    </Button>
                  </Inline>
                </Stack>
              </Card>
            ))}
          </Grid>

          <Pagination
            current={page}
            total={filtered.length}
            pageSize={pageSize}
            onChange={(p) => setPage(p)}
            showTotal={(total, [from, to]) => (
              <Text variant="caption" tone="tertiary" tabular>
                第 {from}–{to} 张 · 共 {total} 张
              </Text>
            )}
            labels={{
              navigation: 'CG 画廊分页',
              previous: '上一页',
              next: '下一页',
              page: (p) => `第 ${p} 页`,
              jumpPrevious: '向前 5 页',
              jumpNext: '向后 5 页',
            }}
          />
        </Stack>
      )}

      {tab === 'files' && (
        <Section title="已挂载资产文件" description="按扩展名自动匹配 DSH 文件图标">
          {packFiles.map((file) => (
            <ListItem
              key={file.name}
              leading={<FileTypeIcon path={file.name} />}
              title={file.name}
              description={file.role}
              meta={fileSizeText(file.size)}
              onClick={() => message.info(`已定位资产：${file.name}`)}
            >
              <StatusBadge tone={file.status}>{file.label}</StatusBadge>
            </ListItem>
          ))}
        </Section>
      )}

      {tab === 'import' && (
        <Upload
          layout="dragger"
          multiple
          accept=".png,.json,.zip,.mp3"
          items={uploads}
          onChange={setUploads}
          upload={async (_file, { onProgress }) => {
            onProgress(60)
            await new Promise((r) => setTimeout(r, 200))
            onProgress(100)
            message.success('资产文件已添加到本次预览')
            return { ok: true }
          }}
          labels={{
            trigger: '点击或拖拽导入人物卡、CG 与资产包',
            hint: '支持 .png / .json / .zip / .mp3（预览环境不写入本机磁盘）',
            list: '导入队列',
            remove: '移除文件',
            retry: '重试导入',
            uploading: '导入中',
            done: '已就绪',
            error: '导入失败',
          }}
        />
      )}

      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          alt={lightbox.title}
          labels={{ dialog: lightbox.title, close: '关闭大图预览' }}
          onClose={() => setLightbox(null)}
        />
      )}

      <Dialog open={shareOpen} title="手机扫码浏览画廊" closeLabel="关闭" onClose={() => setShareOpen(false)}>
        <Inline gap={16}>
          <QrCode text="http://192.168.1.24:6007/examples/assets/" size={140} label="局域网预览二维码" />
          <Stack gap={6} style={{ maxWidth: 200 }}>
            <Text variant="secondaryStrong">同一局域网扫码直连</Text>
            <Text variant="caption" tone="tertiary">
              二维码在深浅色主题下均保持白色静区，确保手机端快速识别。
            </Text>
          </Stack>
        </Inline>
      </Dialog>
    </Stack>
  )
}

export default function Demo() {
  return (
    <div className="tavern-example">
      <div className="sheet">
        <MessageProvider>
          <AssetsWorkbench />
        </MessageProvider>
      </div>
    </div>
  )
}
