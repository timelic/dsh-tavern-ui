# 旧样式复查表

酒馆 `9b043a97`，共 231 个待核对项，按文件去重。L 表示首次出现行号，＊ 表示测试中有同名标记。

在组件库根目录执行 `node tests/tavern-css-review.mjs > architecture/CSS-REVIEW.md` 更新。默认读取同级 dsh-tavern，也可指定 DSH_TAVERN_ROOT。

扫描顶层 CSS 中 dsh-tavern-、dsh-card-、ap-、fork- 四类类名，排除在受 Git 跟踪的脚本、HTML 和 Java 中出现的字面量。文档、示例、vendor 和客户端构建产物不作为调用证据。

动态拼接、外部插件和作者模板都可能使用这些类。逐项核对实际 DOM 与组合选择器后再删。例如 question-tag-* 由候选类型拼接。处理进度见[收尾清单](./FRONTEND-CLEANUP.md)。

## host-overrides.css（0）

未发现候选。

## layered-sprite.css（0）

未发现候选。

## mod-config.css（4）

- `fork-cfg` L12 ＊
- `fork-cfg-line` L41
- `fork-cfg-cands` L44
- `fork-cfg-pop-foot` L51

## tavern.css（9）

- `dsh-tavern-character-design-head` L1132
- `dsh-tavern-status-dashboard` L3066
- `fork-model-trigger` L3728
- `fork-model-trigger-effort` L3729
- `dsh-tavern-damper-pill` L4762 ＊
- `dsh-tavern-damper-dot` L4801
- `dsh-tavern-damper-panel` L4807 ＊
- `fork-var-damper` L4834 ＊
- `fork-var-damper-badge` L4846

## theme.css（218）

- `dsh-tavern-image-reference` L387
- `dsh-tavern-question-tag-actor` L532 ＊
- `dsh-tavern-question-tag-event` L533 ＊
- `dsh-tavern-question-tag-scene` L534 ＊
- `fork-status-now` L658 ＊
- `fork-status-guides` L661 ＊
- `fork-status-guide-input` L666 ＊
- `fork-bubble-icon-button` L925
- `fork-var-notice` L993
- `fork-var-card-summary` L994 ＊
- `fork-var-row` L1095
- `fork-voice-users` L1146
- `fork-voice-slot` L1153
- `fork-voice-drop` L1156
- `fork-voice-lang` L1158
- `fork-voice-transcript` L1160
- `fork-voice-slots` L1161
- `ap-cg-figure-chip` L1217
- `ap-cg-chip-remove` L1219
- `ap-cg-picker` L1261
- `ap-cg-pick-option` L1263
- `ap-cg-pick-others` L1264
- `fork-bg-tag` L1277
- `fork-bg-editor-image` L1287
- `fork-bg-editor` L1288
- `fork-stage-theme` L1290
- `fork-bg-paint` L1300
- `fork-bg-cell` L1302
- `fork-bg-zoom` L1303
- `fork-outfit` L1308
- `fork-outfit-add` L1310
- `fork-static-pick` L1317
- `fork-static-clear` L1318
- `fork-static-grid` L1320
- `fork-music-main` L1322
- `fork-section-fold` L1344
- `fork-card-fold` L1344
- `fork-portrait-group-head` L1346
- `fork-asset-badge` L1392
- `fork-asset-chip` L1398
- `fork-asset-source-library` L1402
- `fork-mode-switch` L1406
- `fork-segmented` L1406
- `fork-set-label` L1411
- `fork-set-open` L1415
- `fork-avatar-chip` L1419
- `fork-modal-nav-avatar` L1463
- `fork-character-id` L1483
- `fork-source-toggle` L1485
- `fork-director-rules-text` L1489
- `fork-stage-select` L1491
- `fork-voice-lang-pick` L1570
- `fork-azure-preview` L1572
- `fork-emotion-chip` L1588
- `fork-emotion-add` L1590
- `fork-emotion-modal` L1594
- `fork-emotion-form` L1595
- `fork-prompt-modal` L1640
- `fork-modal-empty` L1645
- `fork-avatar-asset` L1646
- `fork-asset-add-button` L1651
- `fork-asset-add-menu` L1652
- `fork-asset-add-item` L1653
- `fork-asset-url-back` L1655
- `fork-asset-url-input` L1657
- `fork-asset-url-fields` L1657
- `fork-provider-dot` L1668
- `fork-provider-state` L1669
- `fork-voice-entry` L1670
- `fork-provider-form` L1671
- `fork-preset-form` L1671
- `fork-preset-option` L1674
- `fork-modal-nav-tools` L1680
- `fork-set-open-label` L1682
- `fork-catalogue-cap` L1688
- `fork-recall-segmented` L1695
- `fork-recall-switch` L1697
- `fork-recall-chip-remove` L1701
- `fork-recall-input` L1703
- `fork-recall-add` L1705
- `fork-settings-simple` L1723
- `ap-tabs` L1775
- `ap-voice-search` L1864
- `ap-rows` L1909
- `ap-row` L1912
- `ap-row-main` L1918
- `ap-chevron` L1921
- `ap-tile` L1935
- `ap-figure-card` L1942
- `ap-figure-art` L1944
- `ap-figure-caption` L1945
- `ap-thumb-grid` L2008
- `ap-savebar` L2013
- `ap-figure-meta` L2084
- `ap-more` L2085
- `ap-cast-chip` L2101
- `ap-create` L2102
- `ap-chip` L2109
- `ap-radio` L2123
- `ap-actions-start` L2294
- `ap-character-modal` L2298
- `ap-character-head` L2299
- `ap-close` L2302
- `ap-section-wrap` L2308
- `ap-swatch` L2324
- `ap-swatch-custom` L2327
- `ap-head-icon` L2328
- `ap-stage-art` L2335
- `ap-stage-empty` L2339
- `ap-outfit-chip` L2427
- `ap-tool-group` L2430
- `ap-figure-avatar` L2434
- `ap-media-empty` L2444
- `ap-stage-card` L2451
- `ap-picker-bar` L2453
- `ap-pick-title` L2454
- `ap-emotion-slot` L2460
- `ap-emotion-face` L2466
- `ap-emotion-chip` L2471
- `ap-emotion-dot` L2473
- `ap-emotion-grid` L2475
- `ap-opening-row` L2479
- `ap-crop-stage` L2703
- `ap-crop-layout` L2705
- `ap-crop-wrap` L2707
- `fork-image-pop` L2719
- `ap-new` L2856
- `ap-widget-pack` L2927
- `ap-file-item` L2997
- `ap-add-files` L2998
- `ap-slider-track` L3222
- `ap-slider-thumb` L3223
- `ap-item-user` L3307
- `ap-stand-tool` L3359
- `ap-swatch-button` L3440
- `ap-color-anchor` L3444
- `ap-voice-anchor` L3444
- `ap-appearance-anchor` L3444
- `ap-appearance-button` L3447
- `ap-palette-swatch` L3448
- `ap-hex-row` L3451
- `ap-hex-input` L3452
- `ap-outfit-rename` L3520
- `ap-add-row` L3571
- `ap-map-state` L3580
- `ap-map-state-add` L3589
- `ap-map-state-art` L3589
- `ap-map-avatar-art` L3590
- `ap-map-actions` L3591
- `ap-outfit-lamp-tools` L3660
- `ap-fe-props` L3703
- `ap-map-avatar` L3707
- `ap-map-state-gen` L3771
- `ap-gen-menu-item` L3799
- `ap-gd-sheet-add` L3989
- `ap-gw-line` L4070
- `ap-gen-marks` L4145
- `ap-gw-ghost-layer` L4150
- `ap-cast-add` L4254
- `ap-cast-add-anchor` L4260
- `ap-widget-reading` L4309
- `ap-widget-binding` L4359
- `ap-widget-head-end` L4375
- `ap-widget-card` L4376
- `ap-cast-issue` L4421
- `ap-cast-head` L4435
- `ap-cast-new` L4437
- `ap-create-tools` L4439
- `ap-cast-lamp-anchor` L4444
- `ap-voice-hero` L4512
- `ap-voice-props` L4512
- `ap-voice-try` L4512
- `ap-voice-try-error` L4512
- `ap-voice-ways-hint` L4515
- `ap-voice-ways-action` L4517
- `ap-voice-ways-hint-narrow` L4518
- `ap-voice-name-input` L4520
- `ap-voice-way-head` L4521
- `ap-voice-subhead` L4521
- `ap-voice-tune-props` L4525
- `ap-voice-try-text` L4526
- `ap-voice-go` L4527
- `ap-voice-way-heading` L4546
- `ap-voice-way-sum` L4549
- `ap-voice-way-radio` L4563
- `ap-voice-way-dot` L4564
- `ap-voice-ways` L4572
- `ap-voice-way-action` L4574
- `ap-voice-voice-row` L4578
- `ap-voice-tile-main` L4591
- `ap-voice-tile-play` L4595
- `ap-voice-row` L4598
- `ap-voice-use` L4599
- `ap-voice-find` L4603
- `ap-voice-way-body` L4646
- `ap-voice-preset` L4651
- `ap-voice-preset-rename` L4653
- `ap-voice-preset-name-input` L4653
- `ap-voice-preset-add` L4654
- `ap-voice-tune-row` L4657
- `ap-voice-subhead-row` L4661
- `ap-voice-mood-row` L4662
- `ap-voice-lang-row` L4828
- `ap-voice-tile-menu` L4847
- `ap-swatch-only` L5236
- `ap-link-row-main` L5473
- `ap-switch-name-link` L5475
- `ap-link-row-chevron` L5477
- `ap-judge-test` L5490
- `ap-judge-test-result` L5491
- `ap-engine-test` L5496
- `fork-item-lose` L5607
- `ap-wizard-empty` L5789
- `ap-wizard-figure` L5801
- `ap-voice-summary` L6160
- `fork-metrics` L6219
- `fork-model-trigger` L6219
- `fork-model-trigger-effort` L6270
