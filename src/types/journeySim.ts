export interface JourneySimState {
  // 01: 客户电站信息采集
  siteScenario: 'unbuilt' | 'commissioned';
  // 02: 合同管理
  slaTarget: number;
  contractSigned: boolean;
  platformSynced: boolean;
  // 03: 只监不控 5 视图
  monitorTab: 'list' | 'topology' | 'alarm' | 'perf' | 'config';
  // 04: 可用度展示预警推送
  alertSubscribed: boolean;
  // 05: 可用度分析下钻
  drillLevel: 'events' | 'alarms' | 'tickets';
  pcareExported: boolean;
  // 06: ECO 管理
  ecoConfigured: boolean;
  // 07: 可用度报告
  reportPeriod: 'month' | 'quarter' | 'year';
  reportArchived: boolean;
  // 08: 监控发现 + 专服赋能
  enablementApplied: boolean;
  // 09: 上报故障三方接力
  reportStep: number;
  // 10: 日志采集与转发
  logForwarded: boolean;
  // 11: 故障定位与方案输出
  solutionPublished: boolean;
  // 12: 故障处置执行
  execStep: number;
  // 13: 确认恢复与关单
  recoveryConfirmed: boolean;
  pcareClosed: boolean;
}

export const DEFAULT_JOURNEY_SIM: JourneySimState = {
  siteScenario: 'commissioned',
  slaTarget: 98.5,
  contractSigned: true,
  platformSynced: false,
  monitorTab: 'topology',
  alertSubscribed: true,
  drillLevel: 'events',
  pcareExported: false,
  ecoConfigured: false,
  reportPeriod: 'year',
  reportArchived: false,
  enablementApplied: false,
  reportStep: 2,
  logForwarded: false,
  solutionPublished: true,
  execStep: 2,
  recoveryConfirmed: false,
  pcareClosed: false,
};

export const ACTIVE_TICKET_ID = '#PC-2026-884';

export function getBaselineAvailability(sim: JourneySimState): number {
  return sim.siteScenario === 'commissioned' ? 98.6 : 98.2;
}

export function getCurrentAvailability(sim: JourneySimState): number {
  const rawBase = sim.siteScenario === 'commissioned' ? 98.1 : 97.8;
  const ecoBoost = sim.ecoConfigured ? 0.8 : 0;
  return Number((rawBase + ecoBoost).toFixed(2));
}

export function getCompletedSimSteps(sim: JourneySimState): number {
  const checks = [
    Boolean(sim.siteScenario),
    sim.contractSigned && sim.platformSynced,
    true, // 03 read-only baseline active
    sim.alertSubscribed,
    sim.pcareExported,
    sim.ecoConfigured,
    sim.reportArchived,
    sim.enablementApplied,
    sim.reportStep >= 4,
    sim.logForwarded,
    sim.solutionPublished,
    sim.execStep >= 3,
    sim.recoveryConfirmed && sim.pcareClosed,
  ];
  return checks.filter(Boolean).length;
}

export interface SpeakerNote {
  talkingPoint: string;
  reviewQuestion: string;
  handoffCue: string;
}

export const SPEAKER_NOTES: Record<number, SpeakerNote> = {
  1: {
    talkingPoint: '强调平台兼容「未开站预评估」与「已开站实测」两类起点，避免销售签约前缺少统一口径。',
    reviewQuestion: '未开站图纸估算偏差过大时，合同签署前是否需要增加复核审批节点？',
    handoffCue: '输出站点基准可用度后，经虚线流转进入 02 合同管理。',
  },
  2: {
    talkingPoint: '重点演示 SLA 目标值数字化录入 OP 平台的动作，这是后续所有可用度预警线计算的唯一来源。',
    reviewQuestion: '多期扩容站点是否允许按期次配置差异化的 SLA 承诺阈值？',
    handoffCue: '合同录入完成即激活监控预警规则，进入 03 只监不控采集阶段。',
  },
  3: {
    talkingPoint: '突出「只监不控」安全边界，满足电力客户侧生产网隔离要求，同时完整覆盖列表/拓扑/告警/性能/配置。',
    reviewQuestion: '五类只读视图的数据采集频率差异，是否需要向客户明示刷新延迟？',
    handoffCue: '运行性能与设备告警分别经两条虚线喂给可用度展示与不可用分析。',
  },
  4: {
    talkingPoint: '展示可用度曲线跌破合同 SLA 红线时的主动预警推送，让客户无需等到月末才发现履约风险。',
    reviewQuestion: '阈值预警是否支持多级通知（邮件、站内信、企微）及静默窗口？',
    handoffCue: '点击波动时段柱体即可直接下钻至 05 可用度分析。',
  },
  5: {
    talkingPoint: '围绕「时段 → 告警 → 工单」三层下钻链路，强调客户与专业服务双向导出核对 pcare 记录的透明性。',
    reviewQuestion: '跨系统导出 pcare 工单字段是否已与客户运维审计模板完全对齐？',
    handoffCue: '完成不可用事件核对后，进入 06 月度 ECO 豁免协同。',
  },
  6: {
    talkingPoint: '说明 ECO 管理是商务与工程共识的核心：通过月度核减限电及计划检修时段，触发可用度实时重算。',
    reviewQuestion: '客户导入 ECO 结果文件时，是否需要系统自动校验时段重叠与凭证附件？',
    handoffCue: 'ECO 配置生效后回写 04 可用度图表，并支撑 07 周期报告生成。',
  },
  7: {
    talkingPoint: '汇总月度、季度与专业服务交付的年度可用度报告，完成在线审阅与正式数字档案归档。',
    reviewQuestion: '报告归档后是否锁定不可修改，并支持一键生成客户高管汇报摘要页？',
    handoffCue: '前七幕虚线周期治理收官，接下来切换至 08–13 实线实时故障闭环。',
  },
  8: {
    talkingPoint: '画面情绪转为紧迫：集控捕获 P1 故障，同时专业服务赋能规则库直接标定其对可用度的影响权重。',
    reviewQuestion: '赋能规则更新后如何同步到现场客户的告警分级与值守 SOP？',
    handoffCue: '故障触发即刻走实线高速上报通道进入 09。',
  },
  9: {
    talkingPoint: '本幕为三角色串联最密集环节：客户上报 → 一线云上简单定位并建单 → 二线 TAC 实时接收。',
    reviewQuestion: '云上定位判定为可远程自愈的问题，是否直接闭环而不打扰二线 TAC？',
    handoffCue: '标准化工单上下文同步送达 10 现场日志采集环节。',
  },
  10: {
    talkingPoint: '强调一次性采齐故障前后全量 BMS/风机日志并经一线校验转发，显著减少二线反复补采耗时。',
    reviewQuestion: '大体积日志包在弱网场站是否支持断点续传与脱敏校验？',
    handoffCue: '日志包自动挂载至工单并流转至 11 二线 TAC 诊断台。',
  },
  11: {
    talkingPoint: '二线 TAC 专家依托波形与故障树快速确诊根因，将经验沉淀为可执行、低风险的标准化恢复方案。',
    reviewQuestion: '恢复方案发布前是否需要引入安全降额前置检查项强制勾选？',
    handoffCue: '方案置为 Completed 并经实线推回一线，进入 12 现场执行。',
  },
  12: {
    talkingPoint: '演示云端指令落地物理现场：一线即时转发方案，站端按规程穿戴防护执行换件与热像复测。',
    reviewQuestion: '现场执行步骤是否需强制上传热像复测照片作为恢复验证凭证？',
    handoffCue: '温度恢复稳态后进入终点 13 确认恢复与关单。',
  },
  13: {
    talkingPoint: '由客户确认恢复、二线 TAC 关闭 pcare 单收束全链路，故障时长数据回流下一周期可用度分析。',
    reviewQuestion: '关单后是否自动触发服务满意度评分与典型案例知识库沉淀？',
    handoffCue: '13 个子阶段全链路闭环完成，可切至下方 42 节点泳道图核对细节。',
  },
};
