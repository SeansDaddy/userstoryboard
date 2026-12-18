import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Archive,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  FileSearch,
  FileSpreadsheet,
  HardDriveDownload,
  Lock,
  Radio,
  Send,
  Wrench,
} from 'lucide-react';

interface InteractiveProductUiProps {
  sceneId: number;
  onAdvanceScene: (nextId: number) => void;
}

export const InteractiveProductUi: React.FC<InteractiveProductUiProps> = ({
  sceneId,
  onAdvanceScene,
}) => {
  // 01: 未开站 / 已开站
  const [siteScenario, setSiteScenario] = useState<'unbuilt' | 'commissioned'>('commissioned');
  // 02: 合同录入
  const [contractSigned, setContractSigned] = useState(true);
  const [platformSynced, setPlatformSynced] = useState(false);
  // 03: 只监不控 5 视图
  const [monitorTab, setMonitorTab] = useState<'list' | 'topology' | 'alarm' | 'perf' | 'config'>('topology');
  // 04: 可用度展示预警推送
  const [alertSubscribed, setAlertSubscribed] = useState(true);
  // 05: 可用度分析下钻
  const [drillLevel, setDrillLevel] = useState<'events' | 'alarms' | 'tickets'>('events');
  const [pcareExported, setPcareExported] = useState(false);
  // 06: ECO 管理
  const [ecoConfigured, setEcoConfigured] = useState(false);
  // 07: 可用度报告
  const [reportPeriod, setReportPeriod] = useState<'month' | 'quarter' | 'year'>('year');
  const [reportArchived, setReportArchived] = useState(false);
  // 08: 监控发现 + 专服赋能
  const [enablementApplied, setEnablementApplied] = useState(false);
  // 09: 上报故障三方接力
  const [reportStep, setReportStep] = useState<number>(2);
  // 10: 日志采集与转发
  const [logForwarded, setLogForwarded] = useState(false);
  // 11: 故障定位与方案输出
  const [solutionPublished, setSolutionPublished] = useState(true);
  // 12: 故障处置执行
  const [execStep, setExecStep] = useState<number>(2);
  // 13: 确认恢复与关单
  const [recoveryConfirmed, setRecoveryConfirmed] = useState(false);
  const [pcareClosed, setPcareClosed] = useState(false);

  switch (sceneId) {
    case 1:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <FileSpreadsheet className="h-4 w-4 text-[#2563EB]" />
                <span>01 · 客户电站信息采集</span>
              </div>
              <span className="font-mono-tech text-xs text-[#940590]">专业服务评估</span>
            </div>
            <p className="mt-2.5 text-xs text-[#52525B]">切换采集场景，查看专业服务可用度测算：</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSiteScenario('unbuilt')}
                className={`border p-2.5 text-left text-xs ${
                  siteScenario === 'unbuilt'
                    ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                    : 'border-[#D6D3C9] bg-white text-[#141619]'
                }`}
              >
                <div className="font-semibold">1）未开站场景</div>
                <div className="mt-0.5 text-[11px] opacity-80">工程图纸预评估</div>
              </button>
              <button
                type="button"
                onClick={() => setSiteScenario('commissioned')}
                className={`border p-2.5 text-left text-xs ${
                  siteScenario === 'commissioned'
                    ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                    : 'border-[#D6D3C9] bg-white text-[#141619]'
                }`}
              >
                <div className="font-semibold">2）已开站场景</div>
                <div className="mt-0.5 text-[11px] opacity-80">历史实测数据评估</div>
              </button>
            </div>
            <div className="mt-3 space-y-2 border border-[#D6D3C9] bg-white p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[#52525B]">电站信息收集状态</span>
                <span className="font-mono-tech font-semibold text-[#059669]">已提交齐全</span>
              </div>
              <div className="flex justify-between border-t border-[#E4E2D8] pt-2">
                <span className="font-semibold text-[#141619]">评估站点可用度</span>
                <span className="font-mono-tech font-bold text-[#2563EB]">
                  {siteScenario === 'commissioned' ? '98.60%' : '98.20%'}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(2)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2.5 text-xs font-semibold text-[#F6F5F0] hover:bg-[#2563EB]"
          >
            <span>推进至 02 · 合同管理</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 2:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <FileCheck2 className="h-4 w-4 text-[#db2777]" />
                <span>02 · 合同管理</span>
              </div>
              <span className="font-mono-tech text-xs text-[#2563EB]">电站客户</span>
            </div>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => setContractSigned((v) => !v)}
                className="flex w-full items-center justify-between border border-[#18181B] bg-white p-2.5 text-xs font-medium"
              >
                <span>1. 签署可用度合同 (SLA 98.5%)</span>
                <span className="font-mono-tech text-[#059669]">
                  {contractSigned ? '已签署 ✓' : '待签署'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPlatformSynced(true)}
                className={`flex w-full items-center justify-between border p-2.5 text-xs font-medium ${
                  platformSynced
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-white text-[#141619]'
                }`}
              >
                <span>2. 录入 OP 专业服务平台</span>
                <span className="font-mono-tech">
                  {platformSynced ? '已录入并激活监控 ✓' : '点击录入'}
                </span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(3)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2.5 text-xs font-semibold text-[#F6F5F0] hover:bg-[#643bf7]"
          >
            <span>推进至 03 · 设备及运行数据（只监不控）</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 3: {
      const tabs = [
        { id: 'list', label: '设备列表' },
        { id: 'topology', label: '设备拓扑' },
        { id: 'alarm', label: '设备告警' },
        { id: 'perf', label: '设备性能' },
        { id: 'config', label: '设备配置' },
      ] as const;
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <Lock className="h-4 w-4 text-[#643bf7]" />
                <span>03 · 只监不控 5 视图</span>
              </div>
              <span className="font-mono-tech text-[11px] text-[#643bf7]">READ-ONLY</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMonitorTab(t.id)}
                  className={`px-2 py-1 text-[11px] font-medium ${
                    monitorTab === t.id
                      ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                      : 'text-[#52525B]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="mt-3 border border-[#D6D3C9] bg-white p-3 text-xs leading-relaxed text-[#3F3F46]">
              {monitorTab === 'list' && '设备列表：16 套电池舱在线监测中，数据虚线输入可用度图表展示。'}
              {monitorTab === 'topology' && '查看设备拓扑：EMS → PCS → BMS 只读链路可视化，物理禁用遥控指令。'}
              {monitorTab === 'alarm' && '监控设备告警：实时告警同步关联至阶段 05「查看不可用时段告警」。'}
              {monitorTab === 'perf' && '监控设备性能：充放电效率 91.8%，持续驱动可用度计算。'}
              {monitorTab === 'config' && '查看设备配置：只读核对固件版本 BMS-V4.2.1 与参数基线。'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(4)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2.5 text-xs font-semibold text-[#F6F5F0] hover:bg-[#4b809b]"
          >
            <span>推进至 04 · 可用度展示</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );
    }

    case 4:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <BarChart3 className="h-4 w-4 text-[#4b809b]" />
                <span>04 · 可用度展示与预警</span>
              </div>
              <span className="font-mono-tech text-xs font-bold text-[#D97706]">98.1% (预警)</span>
            </div>
            <div className="mt-3 border border-[#D6D3C9] bg-white p-3 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#52525B]">可用度计算实时值</span>
                <span className="font-mono-tech font-bold text-[#141619]">98.10%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52525B]">合同承诺下限</span>
                <span className="font-mono-tech text-[#52525B]">98.50%</span>
              </div>
              <button
                type="button"
                onClick={() => setAlertSubscribed((v) => !v)}
                className="mt-1 flex w-full items-center justify-between border border-[#D6D3C9] bg-[#F6F5F0] px-2.5 py-2 text-xs"
              >
                <span>可用度预警及推送</span>
                <span className="font-mono-tech font-semibold text-[#D97706]">
                  {alertSubscribed ? '已开启推送 ✓' : '已静音'}
                </span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(5)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2.5 text-xs font-semibold text-[#F6F5F0] hover:bg-[#2563EB]"
          >
            <span>从图表下钻 → 05 · 可用度分析</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 5:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <FileSearch className="h-4 w-4 text-[#2563EB]" />
                <span>05 · 可用度分析（下钻 6 节点）</span>
              </div>
              <span className="font-mono-tech text-xs text-[#940590]">客户+专服</span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-1">
              {[
                { id: 'events', label: '不可用事件' },
                { id: 'alarms', label: '时段告警' },
                { id: 'tickets', label: '时段工单' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDrillLevel(t.id as 'events' | 'alarms' | 'tickets')}
                  className={`py-1 text-[11px] font-medium ${
                    drillLevel === t.id
                      ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                      : 'text-[#52525B]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="mt-3 space-y-2 border border-[#D6D3C9] bg-white p-3 text-xs">
              <div className="font-medium text-[#141619]">
                {drillLevel === 'events' && '下钻：11:00–11:42 计为 42min 不可用时段'}
                {drillLevel === 'alarms' && '下钻告警：#3-B 簇温升越限告警 (46.8°C)'}
                {drillLevel === 'tickets' && '下钻工单：关联 pcare 单 #PC-2026-884'}
              </div>
              <button
                type="button"
                onClick={() => setPcareExported(true)}
                className="flex w-full items-center justify-between border border-[#18181B] bg-[#F6F5F0] px-2.5 py-1.5 text-[11px] font-medium"
              >
                <span>导出不可用事件 & 专服导出 pcare 工单</span>
                <span className="font-mono-tech text-[#059669]">
                  {pcareExported ? '已导出关联 ✓' : '点击导出'}
                </span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(6)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2.5 text-xs font-semibold text-[#F6F5F0] hover:bg-[#059669]"
          >
            <span>进入 06 · ECO管理（月度核减沟通）</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 6:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                <span>06 · ECO 管理（6 节点协同）</span>
              </div>
              <span className="font-mono-tech text-xs text-[#059669]">客户+一线</span>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="border border-[#D6D3C9] bg-white p-2.5">
                <div className="font-semibold text-[#141619]">一线服务 · 输出 ECO 报告</div>
                <div className="mt-0.5 text-[11px] text-[#52525B]">
                  含电网调度限电与计划检修豁免明细，支持随时「查看 ECO」。
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEcoConfigured(true)}
                className={`w-full border p-2.5 text-left ${
                  ecoConfigured
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-white text-[#141619]'
                }`}
              >
                <div className="flex justify-between font-semibold">
                  <span>月度沟通 → 导入结果 → 配置 ECO</span>
                  <span className="font-mono-tech">
                    {ecoConfigured ? '重算 98.9% ✓' : '点击配置重算'}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] opacity-80">
                  配置后自动触发「可用度计算」并支持查看 ECO 时段。
                </div>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(7)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2.5 text-xs font-semibold text-[#F6F5F0] hover:bg-[#059669]"
          >
            <span>进入 07 · 可用度报告归档</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 7:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <Archive className="h-4 w-4 text-[#059669]" />
                <span>07 · 可用度报告（月/季/年）</span>
              </div>
              <span className="font-mono-tech text-xs text-[#940590]">客户+专服</span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-1">
              {[
                { id: 'month', label: '月度报告' },
                { id: 'quarter', label: '季度报告' },
                { id: 'year', label: '年度可用度报告' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setReportPeriod(p.id as 'month' | 'quarter' | 'year')}
                  className={`py-1 text-[11px] font-medium ${
                    reportPeriod === p.id
                      ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                      : 'text-[#52525B]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="mt-3 space-y-2 border border-[#D6D3C9] bg-white p-3 text-xs">
              <div>
                当前视图：{reportPeriod === 'year' ? '专业服务输出之年度可用度报告' : '平台导出周期报告'}
              </div>
              <button
                type="button"
                onClick={() => setReportArchived(true)}
                className={`flex w-full items-center justify-between border px-3 py-2 font-semibold ${
                  reportArchived
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-[#F6F5F0] text-[#141619]'
                }`}
              >
                <span>导入报告并点击归档可用度报告</span>
                <span className="font-mono-tech">{reportArchived ? '已归档 ✓' : '归档'}</span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(8)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#D97706] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B45309]"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>切换实时故障阶段 → 08 · 监控发现</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 8:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <Radio className="h-4 w-4 text-[#D97706]" />
                <span>08 · 监控发现</span>
              </div>
              <span className="font-mono-tech text-xs text-[#D97706]">实线起点</span>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="border border-[#D97706] bg-[#FEF3C7] p-2.5 text-[#92400E]">
                <div className="font-semibold">电站客户 · 监控设备故障</div>
                <div className="mt-0.5 text-[11px]">捕获 #3-B 电池簇温升异常与散热告警。</div>
              </div>
              <button
                type="button"
                onClick={() => setEnablementApplied(true)}
                className={`w-full border p-2.5 text-left ${
                  enablementApplied
                    ? 'border-[#18181B] bg-white text-[#141619]'
                    : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#52525B]'
                }`}
              >
                <div className="flex justify-between font-semibold">
                  <span>专业服务 · 赋能可用度相关故障</span>
                  <span className="font-mono-tech text-[#2563EB]">
                    {enablementApplied ? '已匹配规则 ✓' : '点击匹配'}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px]">识别为直接影响站点可用度的 P1 故障。</div>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(9)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#D97706] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B45309]"
          >
            <span>实线上报 → 09 · 上报故障</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 9:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <Send className="h-4 w-4 text-[#D97706]" />
                <span>09 · 上报故障（4 节点实线接力）</span>
              </div>
              <span className="font-mono-tech text-xs text-[#059669]">3 角色协同</span>
            </div>
            <div className="mt-2.5 space-y-1.5 text-xs">
              {[
                { step: 1, label: '电站客户 · 故障上报', sub: '提交故障时间与告警快照' },
                { step: 2, label: '一线服务 · 简单定位', sub: '基于云上的定位能力判定升级问题' },
                { step: 3, label: '一线服务 · 创建工单', sub: '生成标准化 pcare 服务工单' },
                { step: 4, label: '二线 TAC · 接收工单', sub: '实线流转进入二线专家队列' },
              ].map((item) => (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setReportStep(item.step)}
                  className={`w-full border p-2 text-left ${
                    reportStep === item.step
                      ? 'border-[#18181B] bg-white shadow-[2px_2px_0px_#D97706]'
                      : reportStep > item.step
                      ? 'border-[#059669]/50 bg-[#ECFDF5]/60 text-[#065F46]'
                      : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#52525B]'
                  }`}
                >
                  <div className="font-semibold">{item.label}</div>
                  <div className="text-[11px] opacity-85">{item.sub}</div>
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (reportStep < 4) setReportStep(reportStep + 1);
              else onAdvanceScene(10);
            }}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2.5 text-xs font-semibold text-[#F6F5F0] hover:bg-[#D97706]"
          >
            <span>{reportStep < 4 ? `推进接力 (${reportStep}/4)` : '工单已接收 → 10 · 日志采集'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 10:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <HardDriveDownload className="h-4 w-4 text-[#2563EB]" />
                <span>10 · 日志采集与转发</span>
              </div>
              <span className="font-mono-tech text-xs text-[#059669]">客户 → 一线</span>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="border border-[#D6D3C9] bg-white p-2.5">
                <div className="font-semibold text-[#141619]">1. 电站客户 · 日志采集</div>
                <div className="mt-0.5 text-[11px] text-[#52525B]">
                  打包 BMS 电压温度报文与风机控制器运行日志 (48.2 MB)。
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLogForwarded(true)}
                className={`w-full border p-2.5 text-left ${
                  logForwarded
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-white text-[#141619]'
                }`}
              >
                <div className="flex justify-between font-semibold">
                  <span>2. 一线服务 · 转发日志</span>
                  <span className="font-mono-tech">
                    {logForwarded ? '已流转至 TAC ✓' : '点击转发'}
                  </span>
                </div>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(11)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2.5 text-xs font-semibold text-[#F6F5F0] hover:bg-[#D97706]"
          >
            <span>日志已送达 → 11 · 故障定位</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 11:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <Activity className="h-4 w-4 text-[#D97706]" />
                <span>11 · 故障定位（二线 TAC）</span>
              </div>
              <span className="font-mono-tech text-xs text-[#059669]">方案已输出</span>
            </div>
            <div className="mt-3 space-y-2 border border-[#D6D3C9] bg-white p-3 text-xs">
              <div className="font-semibold text-[#141619]">1. 故障诊断结论</div>
              <p className="text-[11px] text-[#52525B]">
                解析风机电流正常但进风静压偏低，确认下进风滤网堵塞引发模组局部温升。
              </p>
              <button
                type="button"
                onClick={() => setSolutionPublished(true)}
                className="flex w-full items-center justify-between border border-[#059669] bg-[#ECFDF5] px-2.5 py-2 font-semibold text-[#065F46]"
              >
                <span>2. 输出恢复方案（Completed 节点）</span>
                <span className="font-mono-tech">{solutionPublished ? '已发布 ✓' : '发布'}</span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdvanceScene(12)}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#D97706] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B45309]"
          >
            <span>流转方案 → 12 · 故障处置</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    case 12:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <Wrench className="h-4 w-4 text-[#D97706]" />
                <span>12 · 故障处置（一线转发 → 客户执行）</span>
              </div>
              <span className="font-mono-tech text-xs text-[#059669]">
                {execStep === 3 ? '31.2°C 正常' : '处置中'}
              </span>
            </div>
            <div className="mt-2.5 space-y-1.5 text-xs">
              {[
                { step: 1, label: '一线服务 · 转发恢复方案', sub: '同步触达至站端值守平板' },
                { step: 2, label: '电站客户 · 执行故障恢复方案', sub: '停机挂牌并更换堵塞滤网' },
                { step: 3, label: '热像复测温度回落至 31.2°C', sub: '设备恢复正常充放电条件' },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setExecStep(s.step)}
                  className={`w-full border p-2 text-left ${
                    execStep === s.step
                      ? 'border-[#18181B] bg-white shadow-[2px_2px_0px_#18181B]'
                      : execStep > s.step
                      ? 'border-[#059669]/50 bg-[#ECFDF5]/60 text-[#065F46]'
                      : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#52525B]'
                  }`}
                >
                  <div className="font-semibold">{s.label}</div>
                  <div className="text-[11px] opacity-85">{s.sub}</div>
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (execStep < 3) setExecStep(execStep + 1);
              else onAdvanceScene(13);
            }}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#059669] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#047857]"
          >
            <span>{execStep < 3 ? `执行第 ${execStep + 1}/3 步` : '处置完成 → 13 · 确认恢复'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      );

    default:
      return (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                <span>13 · 确认恢复与闭环关单</span>
              </div>
              <span className="font-mono-tech text-xs font-semibold text-[#059669]">
                {pcareClosed ? 'CLOSED' : '待关单'}
              </span>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <button
                type="button"
                onClick={() => setRecoveryConfirmed(true)}
                className={`w-full border p-2.5 text-left ${
                  recoveryConfirmed
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-white text-[#141619]'
                }`}
              >
                <div className="flex justify-between font-semibold">
                  <span>1. 电站客户 · 确认故障恢复</span>
                  <span className="font-mono-tech">
                    {recoveryConfirmed ? '已确认 ✓' : '点击确认'}
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecoveryConfirmed(true);
                  setPcareClosed(true);
                }}
                className={`w-full border p-2.5 text-left ${
                  pcareClosed
                    ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                    : 'border-[#D6D3C9] bg-white text-[#141619]'
                }`}
              >
                <div className="flex justify-between font-semibold">
                  <span>2. 二线 TAC · 关闭 pcare 单</span>
                  <span className="font-mono-tech">{pcareClosed ? '已关闭 ✓' : '点击关单'}</span>
                </div>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setRecoveryConfirmed(true);
              setPcareClosed(true);
            }}
            className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#059669] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#047857]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{pcareClosed ? '13 个子阶段全旅程闭环完成 ✓' : '确认恢复并关闭 pcare 单'}</span>
          </button>
        </div>
      );
  }
};
