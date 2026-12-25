import React, { useMemo, useState } from 'react'
import {
  Button,
  Dialog,
  DraggableImage,
  FailureNotice,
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
import { sceneDataUrl } from './Scene'

type CgItem = {
  id: string
  title: string
  category: '场景' | '立绘' | '过场'
  size: number
  scene: number
  official?: boolean
}

const cgItems: CgItem[] = [
  { id: 'cg-1', title: '北岸灯塔 · 雾夜', category: '场景', size: 1_420_000, scene: 1, official: true },
  { id: 'cg-2', title: '渡口晚霞码头', category: '过场', size: 1_510_000, scene: 0 },
  { id: 'cg-3', title: '星空观测台', category: '场景', size: 1_860_200, scene: 2 },
  { id: 'cg-4', title: '碧海帆影', category: '立绘', size: 980_400, scene: 3 },
  { id: 'cg-5', title: '夜行山岭列车', category: '过场', size: 1_120_800, scene: 4 },
  { id: 'cg-6', title: '雪山电台', category: '立绘', size: 840_600, scene: 5 },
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
  const [syncError, setSyncError] = useState<string | undefined>('远端封面索引刷新超时，当前使用本地已挂载资产')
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
      message.success('远端资产索引已同步')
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
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)

  function toggleCategory(cat: string) {
    setPage(1)
    setCategories((prev) => (prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat]))
  }

  return (
    <Stack gap={16} className="ex-page">
      <PanelHeader title="资产包与 CG" description="管理本地场景图、差分立绘与音频资源">
        <Button size="sm" variant="outline" onClick={() => setShareOpen(true)}>
          局域网扫码
        </Button>
        <Button size="sm" variant="primary" onClick={() => setTab('import')}>
          导入资产
        </Button>
      </PanelHeader>

      <div className="ex-workspace-bar">
        <Tabs
          label="资产视图"
          size="md"
          activeKey={tab}
          onChange={setTab}
          items={[
            { key: 'gallery', label: 'CG 画廊', count: filtered.length },
            { key: 'files', label: '文件清单', count: packFiles.length },
            { key: 'import', label: '导入资产', count: uploads.length },
          ]}
        />
        {tab === 'gallery' && (
          <Inline gap={6}>
            {(['场景', '立绘', '过场'] as const).map((cat) => (
              <Pill key={cat} active={categories.includes(cat)} onClick={() => toggleCategory(cat)}>
                {cat}
              </Pill>
            ))}
          </Inline>
        )}
      </div>

      {tab === 'gallery' && (
        <Stack gap={16}>
          <div className="ex-gallery-grid">
            {visible.map((item) => (
              <figure key={item.id} className="ex-cg-tile">
                <div className="ex-cg-frame">
                  <DraggableImage
                    src={sceneDataUrl(item.scene)}
                    name={item.title + '.svg'}
                    alt={item.title}
                    fileDrag={fileDrag}
                    onClick={() => setLightbox(item)}
                    className="ex-cg-img"
                  />
                  <span className="ex-cg-badge">{item.category}</span>
                </div>
                <figcaption className="ex-cg-caption">
                  <Inline gap={4} className="ex-cg-title-row">
                    <Text variant="secondaryStrong" truncate>
                      {item.title}
                    </Text>
                    {item.official && <Mark kind="official" label="官方内置" size={14} />}
                  </Inline>
                  <Text variant="caption" tone="tertiary" tabular>
                    {fileSizeText(item.size)}
                  </Text>
                </figcaption>
              </figure>
            ))}
          </div>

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
        <Stack gap={14}>
          {retryNotice.message && (
            <FailureNotice
              message={retryNotice.message}
              retryLabel="重试同步"
              retryBusy={retryNotice.retryBusy}
              retryFailed={retryNotice.retryFailed}
              onRetry={retryNotice.onRetry}
            >
              仅远端索引暂不可达，以下 4 个本地资产文件仍可正常加载。
            </FailureNotice>
          )}
          <Section title="已挂载资产" variant="settings">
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
        </Stack>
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
          src={sceneDataUrl(lightbox.scene)}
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
              深浅色主题下均保留高对比白底静区，方便手机端直接查看立绘与场景图。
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
