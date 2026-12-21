import React from 'react';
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
  RotateCcw,
  Send,
  Wrench,
} from 'lucide-react';
import {
  ACTIVE_TICKET_ID,
  JourneySimState,
  getBaselineAvailability,
  getCompletedSimSteps,
  getCurrentAvailability,
} from '../types/journeySim';

interface InteractiveProductUiProps {
  sceneId: number;
  sim: JourneySimState;
  onUpdateSim: (patch: Partial<JourneySimState>) => void;
  onResetSim: () => void;
  onAdvanceScene: (nextId: number) => void;
}

export const InteractiveProductUi: React.FC<InteractiveProductUiProps> = ({
  sceneId,
  sim,
  onUpdateSim,
  onResetSim,
  onAdvanceScene,
}) => {
  const baselineAvail = getBaselineAvailability(sim);
  const currentAvail = getCurrentAvailability(sim);
  const isBelowSla = currentAvail < sim.slaTarget;
  const completedCount = getCompletedSimSteps(sim);

  const renderSessionBar = () => (
    <div className="mb-3 flex items-center justify-between border border-[#D6D3C9] bg-white px-2.5 py-1.5 text-[11px]">
      <div className="flex items-center gap-2">
        <span className="font-mono-tech font-bold text-[#141619]">
          联动进度 {completedCount}/13
        </span>
        <span aria-hidden="true" className="text-[#A1A1AA]">
          ·
        </span>
        <span
          className={`font-mono-tech font-semibold ${
            isBelowSla ? 'text-[#D97706]' : 'text-[#059669]'
          }`}
        >
          实时可用度 {currentAvail.toFixed(2)}%
        </span>
      </div>
      <button
        type="button"
        onClick={onResetSim}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52525B] transition-colors hover:text-[#141619]"
        title="重置全部 13 幕交互状态"
      >
        <RotateCcw className="h-3 w-3" />
        <span>重置</span>
      </button>
    </div>
  );

  const renderSceneBody = () => {
    switch (sceneId) {
      case 1: {
        const bars = [
          { label: '未开站预估', val: 98.2, active: sim.siteScenario === 'unbuilt' },
          { label: '已开站实测', val: 98.6, active: sim.siteScenario === 'commissioned' },
          { label: '合同目标', val: sim.slaTarget, active: false, isSla: true },
        ];
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <FileSpreadsheet className="h-4 w-4 text-[#2563EB]" />
                  <span>01 · 客户电站信息采集</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#940590]">专业服务</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateSim({ siteScenario: 'unbuilt' })}
                  className={`border p-2 text-left text-xs transition-colors ${
                    sim.siteScenario === 'unbuilt'
                      ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                      : 'border-[#D6D3C9] bg-white text-[#141619] hover:border-[#18181B]'
                  }`}
                >
                  <div className="font-semibold">1）未开站场景</div>
                  <div className="mt-0.5 text-[11px] opacity-80">图纸预估 98.20%</div>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSim({ siteScenario: 'commissioned' })}
                  className={`border p-2 text-left text-xs transition-colors ${
                    sim.siteScenario === 'commissioned'
                      ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                      : 'border-[#D6D3C9] bg-white text-[#141619] hover:border-[#18181B]'
                  }`}
                >
                  <div className="font-semibold">2）已开站场景</div>
                  <div className="mt-0.5 text-[11px] opacity-80">实测基线 98.60%</div>
                </button>
              </div>

              {/* Real SVG Baseline Comparison Chart */}
              <div className="border border-[#D6D3C9] bg-white p-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#141619]">可用度基准对比</span>
                  <span className="font-mono-tech font-bold text-[#2563EB]">
                    {baselineAvail.toFixed(2)}%
                  </span>
                </div>
                <svg viewBox="0 0 260 92" className="h-[92px] w-full">
                  <line x1="20" y1="68" x2="245" y2="68" stroke="#D6D3C9" strokeWidth="1" />
                  {bars.map((b, i) => {
                    const height = Math.max(12, ((b.val - 97.2) / 2.2) * 52);
                    const x = 36 + i * 74;
                    const y = 68 - height;
                    return (
                      <g key={b.label}>
                        <rect
                          x={x}
                          y={y}
                          width="42"
                          height={height}
                          fill={b.isSla ? '#D97706' : b.active ? '#2563EB' : '#CBD5E1'}
                          stroke="#18181B"
                          strokeWidth="1.2"
                        />
                        <text
                          x={x + 21}
                          y={y - 4}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="700"
                          fill="#141619"
                        >
                          {b.val.toFixed(1)}%
                        </text>
                        <text x={x + 21} y="82" textAnchor="middle" fontSize="9" fill="#52525B">
                          {b.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <p className="text-[11px] leading-relaxed text-[#52525B]">
                当前选择将实时同步至 02 合同基准、04 监控预警线及 07 年度报告。
              </p>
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
      }

      case 2:
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <FileCheck2 className="h-4 w-4 text-[#db2777]" />
                  <span>02 · 合同管理</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#2563EB]">电站客户</span>
              </div>

              <div className="border border-[#D6D3C9] bg-white p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#141619]">SLA 承诺可用度阈值</span>
                  <span className="font-mono-tech text-sm font-bold text-[#db2777]">
                    {sim.slaTarget.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={97.8}
                  max={99.0}
                  step={0.1}
                  value={sim.slaTarget}
                  onChange={(e) => onUpdateSim({ slaTarget: Number(e.target.value) })}
                  className="mt-2.5 w-full accent-[#18181B]"
                  aria-label="调整合同 SLA 可用度阈值"
                />
                <div className="mt-1 flex justify-between font-mono-tech text-[10px] text-[#71717A]">
                  <span>97.8%</span>
                  <span>评估基线 {baselineAvail.toFixed(1)}%</span>
                  <span>99.0%</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onUpdateSim({ contractSigned: !sim.contractSigned })}
                className="flex w-full items-center justify-between border border-[#18181B] bg-white p-2.5 text-xs font-medium"
              >
                <span>1. 签署可用度合同</span>
                <span className="font-mono-tech text-[#059669]">
                  {sim.contractSigned ? '已签署 ✓' : '待签署'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSim({ platformSynced: !sim.platformSynced })}
                className={`flex w-full items-center justify-between border p-2.5 text-xs font-medium ${
                  sim.platformSynced
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-white text-[#141619]'
                }`}
              >
                <span>2. 录入 OP 专业服务平台</span>
                <span className="font-mono-tech">
                  {sim.platformSynced ? '已同步预警规则 ✓' : '点击录入'}
                </span>
              </button>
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
          { id: 'list', label: '列表' },
          { id: 'topology', label: '拓扑' },
          { id: 'alarm', label: '告警' },
          { id: 'perf', label: '性能' },
          { id: 'config', label: '配置' },
        ] as const;
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <Lock className="h-4 w-4 text-[#643bf7]" />
                  <span>03 · 只监不控 5 视图</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#643bf7]">READ-ONLY</span>
              </div>

              <div className="grid grid-cols-5 gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-1">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdateSim({ monitorTab: t.id })}
                    className={`py-1 text-[11px] font-medium ${
                      sim.monitorTab === t.id
                        ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                        : 'text-[#52525B]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="border border-[#D6D3C9] bg-white p-3 text-xs">
                {sim.monitorTab === 'topology' && (
                  <svg viewBox="0 0 260 112" className="h-[112px] w-full">
                    <rect x="8" y="42" width="52" height="28" fill="#EEF2FF" stroke="#18181B" strokeWidth="1.5" />
                    <text x="34" y="59" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#141619">
                      EMS
                    </text>
                    <line x1="60" y1="56" x2="94" y2="56" stroke="#643BF7" strokeWidth="1.75" strokeDasharray="3 2" />
                    <rect x="94" y="40" width="56" height="32" fill="#DBEAFE" stroke="#18181B" strokeWidth="1.5" />
                    <text x="122" y="59" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#141619">
                      PCS-01
                    </text>
                    <line x1="150" y1="48" x2="184" y2="24" stroke="#18181B" strokeWidth="1.4" />
                    <line x1="150" y1="56" x2="184" y2="56" stroke="#18181B" strokeWidth="1.4" />
                    <line x1="150" y1="64" x2="184" y2="88" stroke="#18181B" strokeWidth="1.4" />
                    {[
                      { y: 12, label: 'BMS #3-A', color: '#D1FAE5' },
                      { y: 44, label: 'BMS #3-B', color: '#FEF3C7' },
                      { y: 76, label: 'BMS #3-C', color: '#D1FAE5' },
                    ].map((b) => (
                      <g key={b.label}>
                        <rect x="184" y={b.y} width="68" height="24" fill={b.color} stroke="#18181B" strokeWidth="1.4" />
                        <text x="218" y={b.y + 15} textAnchor="middle" fontSize="9" fontWeight="600" fill="#141619">
                          {b.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                )}

                {sim.monitorTab === 'perf' && (
                  <div>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="font-semibold text-[#141619]">充放电转换效率曲线</span>
                      <span className="font-mono-tech font-bold text-[#643BF7]">91.8%</span>
                    </div>
                    <svg viewBox="0 0 260 92" className="h-[92px] w-full">
                      <line x1="16" y1="74" x2="248" y2="74" stroke="#E4E2D8" strokeWidth="1" />
                      <path
                        d="M 16 58 L 54 44 L 92 48 L 130 30 L 168 38 L 206 24 L 244 28 L 244 74 L 16 74 Z"
                        fill="#EDE9FE"
                      />
                      <path
                        d="M 16 58 L 54 44 L 92 48 L 130 30 L 168 38 L 206 24 L 244 28"
                        fill="none"
                        stroke="#643BF7"
                        strokeWidth="2.2"
                      />
                    </svg>
                  </div>
                )}

                {sim.monitorTab === 'list' && (
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between border-b border-[#E4E2D8] pb-1">
                      <span className="font-semibold">电池舱 #01–#12</span>
                      <span className="font-mono-tech text-[#059669]">正常在线</span>
                    </div>
                    <div className="flex justify-between border-b border-[#E4E2D8] pb-1">
                      <span className="font-semibold">电池簇 #3-B</span>
                      <span className="font-mono-tech text-[#D97706]">温升观察中</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">PCS / EMS 网关</span>
                      <span className="font-mono-tech text-[#059669]">只读同步中</span>
                    </div>
                  </div>
                )}

                {sim.monitorTab === 'alarm' && (
                  <div className="space-y-1.5 text-[11px]">
                    <div className="border border-[#D97706] bg-[#FEF3C7] p-2 text-[#92400E]">
                      <div className="font-semibold">进风温度偏高预警告警</div>
                      <div className="mt-0.5 font-mono-tech">簇 #3-B · 46.8°C · 同步至 05</div>
                    </div>
                    <div className="border border-[#E4E2D8] bg-[#F6F5F0] p-2 text-[#52525B]">
                      所有告警仅采集展示，禁止下发遥控分闸。
                    </div>
                  </div>
                )}

                {sim.monitorTab === 'config' && (
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-[#52525B]">BMS 固件版本</span>
                      <span className="font-mono-tech font-semibold">V4.2.1-LTS</span>
                    </div>
                    <div className="flex justify-between border-t border-[#E4E2D8] pt-1.5">
                      <span className="text-[#52525B]">温升预警阈值</span>
                      <span className="font-mono-tech font-semibold">45.0°C</span>
                    </div>
                    <div className="flex justify-between border-t border-[#E4E2D8] pt-1.5">
                      <span className="text-[#52525B]">远程写入权限</span>
                      <span className="font-mono-tech font-semibold text-[#643BF7]">物理禁用</span>
                    </div>
                  </div>
                )}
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

      case 4: {
        const monthly = [
          { m: '1月', v: 98.7 },
          { m: '2月', v: 98.6 },
          { m: '3月', v: 98.4 },
          { m: '4月', v: 98.8 },
          { m: '5月', v: currentAvail },
        ];
        const thresholdY = 74 - Math.max(8, Math.min(58, ((sim.slaTarget - 97.4) / 1.8) * 58));
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <BarChart3 className="h-4 w-4 text-[#4b809b]" />
                  <span>04 · 可用度展示与预警</span>
                </div>
                <span
                  className={`font-mono-tech text-[11px] font-bold ${
                    isBelowSla ? 'text-[#D97706]' : 'text-[#059669]'
                  }`}
                >
                  {isBelowSla ? '低于 SLA 预警' : '达标运行'}
                </span>
              </div>

              {/* Real SVG Availability Trend vs Contract SLA */}
              <div className="border border-[#D6D3C9] bg-white p-3">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#141619]">
                    当前 {currentAvail.toFixed(2)}% vs SLA {sim.slaTarget.toFixed(1)}%
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#52525B]">
                    {sim.ecoConfigured ? '已含ECO重算' : '原始计算值'}
                  </span>
                </div>
                <svg viewBox="0 0 260 96" className="h-[96px] w-full">
                  <line x1="20" y1="74" x2="246" y2="74" stroke="#CBD5E1" strokeWidth="1" />
                  {monthly.map((item, idx) => {
                    const barH = Math.max(8, Math.min(58, ((item.v - 97.4) / 1.8) * 58));
                    const x = 30 + idx * 44;
                    const y = 74 - barH;
                    const below = item.v < sim.slaTarget;
                    return (
                      <g key={item.m}>
                        <rect
                          x={x}
                          y={y}
                          width="26"
                          height={barH}
                          fill={below ? '#F59E0B' : '#10B981'}
                          stroke="#18181B"
                          strokeWidth="1.2"
                        />
                        <text x={x + 13} y={y - 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#141619">
                          {item.v.toFixed(1)}
                        </text>
                        <text x={x + 13} y="88" textAnchor="middle" fontSize="9" fill="#52525B">
                          {item.m}
                        </text>
                      </g>
                    );
                  })}
                  <line
                    x1="20"
                    y1={thresholdY}
                    x2="246"
                    y2={thresholdY}
                    stroke="#DC2626"
                    strokeWidth="1.4"
                    strokeDasharray="4 3"
                  />
                  <text x="244" y={thresholdY - 3} textAnchor="end" fontSize="8" fontWeight="700" fill="#DC2626">
                    SLA {sim.slaTarget.toFixed(1)}%
                  </text>
                </svg>
              </div>

              <button
                type="button"
                onClick={() => onUpdateSim({ alertSubscribed: !sim.alertSubscribed })}
                className="flex w-full items-center justify-between border border-[#D6D3C9] bg-white px-2.5 py-2 text-xs"
              >
                <span>可用度预警及推送</span>
                <span className="font-mono-tech font-semibold text-[#D97706]">
                  {sim.alertSubscribed ? '已开启推送 ✓' : '已静音'}
                </span>
              </button>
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
      }

      case 5:
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <FileSearch className="h-4 w-4 text-[#2563EB]" />
                  <span>05 · 可用度分析（下钻）</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#940590]">客户+专服</span>
              </div>

              {/* Interactive SVG Downtime Timeline */}
              <div className="border border-[#D6D3C9] bg-white p-2.5">
                <div className="mb-1 text-[11px] font-semibold text-[#141619]">
                  不可用时间轴（点击红块下钻）
                </div>
                <svg viewBox="0 0 260 44" className="h-[44px] w-full">
                  <rect x="8" y="10" width="90" height="16" fill="#D1FAE5" stroke="#18181B" strokeWidth="1" />
                  <rect
                    x="98"
                    y="8"
                    width="48"
                    height="20"
                    fill="#F59E0B"
                    stroke="#18181B"
                    strokeWidth="1.5"
                    className="cursor-pointer"
                    onClick={() => onUpdateSim({ drillLevel: 'alarms' })}
                  />
                  <rect x="146" y="10" width="106" height="16" fill="#D1FAE5" stroke="#18181B" strokeWidth="1" />
                  <text x="122" y="21" textAnchor="middle" fontSize="8" fontWeight="700" fill="#141619">
                    42min
                  </text>
                  <text x="8" y="38" fontSize="8.5" fill="#52525B">
                    09:00
                  </text>
                  <text x="102" y="38" fontSize="8.5" fill="#D97706" fontWeight="700">
                    11:00–11:42
                  </text>
                  <text x="230" y="38" fontSize="8.5" fill="#52525B">
                    14:00
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-1">
                {[
                  { id: 'events', label: '不可用事件' },
                  { id: 'alarms', label: '时段告警' },
                  { id: 'tickets', label: '时段工单' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      onUpdateSim({ drillLevel: t.id as JourneySimState['drillLevel'] })
                    }
                    className={`py-1 text-[11px] font-medium ${
                      sim.drillLevel === t.id
                        ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                        : 'text-[#52525B]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 border border-[#D6D3C9] bg-white p-2.5 text-xs">
                <div className="font-medium text-[#141619]">
                  {sim.drillLevel === 'events' && '事件：11:00–11:42 计为 42min 不可用时段'}
                  {sim.drillLevel === 'alarms' && '告警：#3-B 簇温升越限告警 (46.8°C)'}
                  {sim.drillLevel === 'tickets' && `工单：关联 pcare 单 ${ACTIVE_TICKET_ID}`}
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSim({ pcareExported: true })}
                  className={`flex w-full items-center justify-between border px-2.5 py-1.5 text-[11px] font-medium ${
                    sim.pcareExported
                      ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                      : 'border-[#18181B] bg-[#F6F5F0]'
                  }`}
                >
                  <span>导出不可用事件 & pcare 工单</span>
                  <span className="font-mono-tech">
                    {sim.pcareExported ? '已导出关联 ✓' : '点击导出'}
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

      case 6: {
        const beforeEco = sim.siteScenario === 'commissioned' ? 98.1 : 97.8;
        const afterEco = Number((beforeEco + 0.8).toFixed(2));
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  <span>06 · ECO 管理（月度豁免）</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#059669]">客户+一线</span>
              </div>

              <div className="border border-[#D6D3C9] bg-white p-3">
                <div className="mb-1.5 flex justify-between text-[11px]">
                  <span className="font-semibold text-[#141619]">ECO 核减重算前后对比</span>
                  <span className="font-mono-tech font-bold text-[#059669]">
                    {sim.ecoConfigured ? '+0.80% 已生效' : '待导入配置'}
                  </span>
                </div>
                <svg viewBox="0 0 260 66" className="h-[66px] w-full">
                  <text x="8" y="20" fontSize="9.5" fill="#52525B">
                    核减前
                  </text>
                  <rect x="52" y="10" width="136" height="14" fill="#FDE68A" stroke="#18181B" strokeWidth="1.2" />
                  <text x="196" y="20" fontSize="9.5" fontWeight="700" fill="#141619">
                    {beforeEco.toFixed(1)}%
                  </text>
                  <text x="8" y="48" fontSize="9.5" fill="#141619" fontWeight="600">
                    核减后
                  </text>
                  <rect
                    x="52"
                    y="38"
                    width={sim.ecoConfigured ? '178' : '136'}
                    height="14"
                    fill={sim.ecoConfigured ? '#10B981' : '#E2E8F0'}
                    stroke="#18181B"
                    strokeWidth="1.2"
                  />
                  <text x="236" y="48" fontSize="9.5" fontWeight="700" fill="#059669">
                    {sim.ecoConfigured ? `${afterEco.toFixed(1)}%` : '--'}
                  </text>
                </svg>
              </div>

              <button
                type="button"
                onClick={() => onUpdateSim({ ecoConfigured: !sim.ecoConfigured })}
                className={`w-full border p-2.5 text-left text-xs ${
                  sim.ecoConfigured
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-white text-[#141619]'
                }`}
              >
                <div className="flex justify-between font-semibold">
                  <span>导入结果并配置 ECO 重算</span>
                  <span className="font-mono-tech">
                    {sim.ecoConfigured ? '已同步至 04/07 ✓' : '点击应用'}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] opacity-80">
                  豁免电网限电与计划检修时段，自动刷新可用度曲线。
                </div>
              </button>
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
      }

      case 7: {
        const ringDash = 2 * Math.PI * 24;
        const pct = sim.reportArchived ? 1 : sim.ecoConfigured ? 0.78 : 0.56;
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <Archive className="h-4 w-4 text-[#059669]" />
                  <span>07 · 可用度报告（月/季/年）</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#940590]">客户+专服</span>
              </div>

              <div className="grid grid-cols-3 gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-1">
                {[
                  { id: 'month', label: '月度报告' },
                  { id: 'quarter', label: '季度报告' },
                  { id: 'year', label: '年度报告' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      onUpdateSim({ reportPeriod: p.id as JourneySimState['reportPeriod'] })
                    }
                    className={`py-1 text-[11px] font-medium ${
                      sim.reportPeriod === p.id
                        ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                        : 'text-[#52525B]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 border border-[#D6D3C9] bg-white p-3">
                <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0">
                  <circle cx="32" cy="32" r="24" fill="none" stroke="#E4E2D8" strokeWidth="6" />
                  <circle
                    cx="32"
                    cy="32"
                    r="24"
                    fill="none"
                    stroke={sim.reportArchived ? '#059669' : '#2563EB'}
                    strokeWidth="6"
                    strokeDasharray={ringDash}
                    strokeDashoffset={ringDash * (1 - pct)}
                    transform="rotate(-90 32 32)"
                  />
                  <text x="32" y="36" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141619">
                    {Math.round(pct * 100)}%
                  </text>
                </svg>
                <div className="space-y-1 text-[11px]">
                  <div className="font-semibold text-[#141619]">
                    {sim.reportPeriod === 'year' ? '年度履约总报告' : '周期统计报告'} · {currentAvail.toFixed(2)}%
                  </div>
                  <div className="text-[#52525B]">
                    合同 SLA {sim.slaTarget.toFixed(1)}% · {sim.ecoConfigured ? '含 ECO 核减' : '未配置 ECO'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onUpdateSim({ reportArchived: true })}
                className={`flex w-full items-center justify-between border px-3 py-2 text-xs font-semibold ${
                  sim.reportArchived
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-white text-[#141619]'
                }`}
              >
                <span>导入报告并归档留存</span>
                <span className="font-mono-tech">
                  {sim.reportArchived ? '已归档 ✓' : '点击归档'}
                </span>
              </button>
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
      }

      case 8:
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <Radio className="h-4 w-4 text-[#D97706]" />
                  <span>08 · 监控发现</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#D97706]">实线起点</span>
              </div>

              {/* SVG Thermal Spike Sparkline */}
              <div className="border border-[#D97706] bg-[#FFFBEB] p-3">
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="font-semibold text-[#92400E]">#3-B 电池簇温升异常</span>
                  <span className="font-mono-tech font-bold text-[#DC2626]">46.8°C</span>
                </div>
                <svg viewBox="0 0 260 66" className="h-[66px] w-full">
                  <line x1="12" y1="24" x2="248" y2="24" stroke="#DC2626" strokeWidth="1" strokeDasharray="3 2" />
                  <path
                    d="M 12 56 L 56 54 L 100 50 L 144 42 L 188 28 L 222 14 L 246 12"
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="2.4"
                  />
                  <circle cx="246" cy="12" r="3.5" fill="#DC2626" />
                </svg>
              </div>

              <button
                type="button"
                onClick={() => onUpdateSim({ enablementApplied: true })}
                className={`w-full border p-2.5 text-left text-xs ${
                  sim.enablementApplied
                    ? 'border-[#18181B] bg-white text-[#141619]'
                    : 'border-[#D6D3C9] bg-white text-[#52525B]'
                }`}
              >
                <div className="flex justify-between font-semibold">
                  <span>专业服务 · 赋能可用度故障规则</span>
                  <span className="font-mono-tech text-[#2563EB]">
                    {sim.enablementApplied ? '已匹配 P1 ✓' : '点击匹配'}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px]">标定为直接影响可用度的 P1 级故障。</div>
              </button>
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
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <Send className="h-4 w-4 text-[#D97706]" />
                  <span>09 · 上报故障（三角色接力）</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#059669]">{ACTIVE_TICKET_ID}</span>
              </div>
              <div className="space-y-1.5 text-xs">
                {[
                  { step: 1, label: '电站客户 · 故障上报', sub: '提交故障时间与告警快照' },
                  { step: 2, label: '一线服务 · 云上简单定位', sub: '判定需升级至二线 TAC' },
                  { step: 3, label: `一线服务 · 创建工单 ${ACTIVE_TICKET_ID}`, sub: '标准化字段同步入库' },
                  { step: 4, label: '二线 TAC · 接收工单', sub: '实时接入专家支持队列' },
                ].map((item) => (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => onUpdateSim({ reportStep: item.step })}
                    className={`w-full border p-2 text-left ${
                      sim.reportStep === item.step
                        ? 'border-[#18181B] bg-white shadow-[2px_2px_0px_#D97706]'
                        : sim.reportStep > item.step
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
                if (sim.reportStep < 4) onUpdateSim({ reportStep: sim.reportStep + 1 });
                else onAdvanceScene(10);
              }}
              className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2.5 text-xs font-semibold text-[#F6F5F0] hover:bg-[#D97706]"
            >
              <span>
                {sim.reportStep < 4
                  ? `推进接力 (${sim.reportStep}/4)`
                  : '工单已接收 → 10 · 日志采集'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        );

      case 10:
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <HardDriveDownload className="h-4 w-4 text-[#2563EB]" />
                  <span>10 · 日志采集与转发</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#059669]">挂载 {ACTIVE_TICKET_ID}</span>
              </div>

              <div className="space-y-2 border border-[#D6D3C9] bg-white p-3 text-xs">
                <div className="flex justify-between font-semibold text-[#141619]">
                  <span>BMS + 风机全量日志包</span>
                  <span className="font-mono-tech text-[#2563EB]">48.2 MB</span>
                </div>
                <div className="h-2.5 w-full border border-[#18181B] bg-[#F6F5F0]">
                  <div
                    className={`h-full transition-all duration-500 ${
                      sim.logForwarded ? 'w-full bg-[#059669]' : 'w-2/3 bg-[#2563EB]'
                    }`}
                  />
                </div>
                <div className="text-[11px] text-[#52525B]">
                  {sim.logForwarded ? '已完成完整性校验并转发至二线 TAC。' : '站端采集完成，等待一线校验转发。'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onUpdateSim({ logForwarded: true })}
                className={`flex w-full items-center justify-between border p-2.5 text-xs font-semibold ${
                  sim.logForwarded
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-white text-[#141619]'
                }`}
              >
                <span>一线服务 · 校验并转发日志</span>
                <span className="font-mono-tech">
                  {sim.logForwarded ? '已送达 TAC ✓' : '点击转发'}
                </span>
              </button>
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
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <Activity className="h-4 w-4 text-[#D97706]" />
                  <span>11 · 故障定位（二线 TAC）</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#059669]">
                  {sim.logForwarded ? '已载入日志' : '待传日志'}
                </span>
              </div>

              {/* SVG Fault Tree & Waveform */}
              <div className="border border-[#D6D3C9] bg-white p-2.5">
                <div className="mb-1 text-[11px] font-semibold text-[#141619]">
                  根因决策树与异常波形
                </div>
                <svg viewBox="0 0 260 88" className="h-[88px] w-full">
                  <path
                    d="M 8 24 L 24 12 L 38 30 L 54 8 L 70 32 L 86 20 L 106 20"
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="2"
                  />
                  <rect x="122" y="8" width="128" height="22" fill="#FEF3C7" stroke="#18181B" strokeWidth="1.2" />
                  <text x="186" y="22" textAnchor="middle" fontSize="9" fontWeight="700" fill="#141619">
                    进风静压偏低
                  </text>
                  <line x1="186" y1="30" x2="186" y2="44" stroke="#18181B" strokeWidth="1.3" />
                  <rect x="122" y="44" width="128" height="22" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
                  <text x="186" y="58" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065F46">
                    确诊：下进风滤网堵塞
                  </text>
                  <text x="8" y="64" fontSize="8.5" fill="#52525B">
                    风机电流正常 · 置信度 96%
                  </text>
                </svg>
              </div>

              <button
                type="button"
                onClick={() => onUpdateSim({ solutionPublished: true })}
                className="flex w-full items-center justify-between border border-[#059669] bg-[#ECFDF5] px-2.5 py-2 text-xs font-semibold text-[#065F46]"
              >
                <span>输出标准化恢复方案</span>
                <span className="font-mono-tech">
                  {sim.solutionPublished ? '已发布 ✓' : '发布'}
                </span>
              </button>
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

      case 12: {
        const tempMap = [46.8, 38.4, 31.2];
        const currentTemp = tempMap[Math.min(2, Math.max(0, sim.execStep - 1))];
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <Wrench className="h-4 w-4 text-[#D97706]" />
                  <span>12 · 故障处置</span>
                </div>
                <span
                  className={`font-mono-tech text-[11px] font-bold ${
                    sim.execStep >= 3 ? 'text-[#059669]' : 'text-[#D97706]'
                  }`}
                >
                  {currentTemp.toFixed(1)}°C
                </span>
              </div>

              <div className="border border-[#D6D3C9] bg-white p-2.5">
                <svg viewBox="0 0 260 36" className="h-[36px] w-full">
                  <line x1="12" y1="22" x2="248" y2="22" stroke="#E4E2D8" strokeWidth="6" />
                  <line
                    x1="12"
                    y1="22"
                    x2={sim.execStep === 1 ? 82 : sim.execStep === 2 ? 164 : 248}
                    y2="22"
                    stroke={sim.execStep >= 3 ? '#059669' : '#D97706'}
                    strokeWidth="6"
                  />
                  <text x="12" y="12" fontSize="8.5" fill="#52525B">
                    46.8°C
                  </text>
                  <text x="122" y="12" fontSize="8.5" fill="#52525B">
                    38.4°C
                  </text>
                  <text x="220" y="12" fontSize="8.5" fontWeight="700" fill="#059669">
                    31.2°C
                  </text>
                </svg>
              </div>

              <div className="space-y-1.5 text-xs">
                {[
                  { step: 1, label: '一线服务 · 转发恢复方案', sub: '同步触达至站端值守平板' },
                  { step: 2, label: '电站客户 · 停机清理/更换滤网', sub: '按规程穿戴绝缘装备执行' },
                  { step: 3, label: '热像复测温度回落至 31.2°C', sub: '设备恢复正常充放电条件' },
                ].map((s) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => onUpdateSim({ execStep: s.step })}
                    className={`w-full border p-2 text-left ${
                      sim.execStep === s.step
                        ? 'border-[#18181B] bg-white shadow-[2px_2px_0px_#18181B]'
                        : sim.execStep > s.step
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
                if (sim.execStep < 3) onUpdateSim({ execStep: sim.execStep + 1 });
                else onAdvanceScene(13);
              }}
              className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#059669] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#047857]"
            >
              <span>
                {sim.execStep < 3
                  ? `执行第 ${sim.execStep + 1}/3 步`
                  : '处置完成 → 13 · 确认恢复'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      }

      default: {
        const auditItems = [
          { label: '合同录入 SLA', ok: sim.platformSynced },
          { label: 'ECO 豁免重算', ok: sim.ecoConfigured },
          { label: '日志转发挂载', ok: sim.logForwarded },
          { label: '现场热像复测', ok: sim.execStep >= 3 },
        ];
        return (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                  <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  <span>13 · 确认恢复与闭环关单</span>
                </div>
                <span className="font-mono-tech text-[11px] font-semibold text-[#059669]">
                  {sim.pcareClosed ? 'CLOSED' : '待关单'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 border border-[#D6D3C9] bg-white p-2.5 text-[11px]">
                {auditItems.map((it) => (
                  <div key={it.label} className="flex items-center justify-between">
                    <span className="text-[#52525B]">{it.label}</span>
                    <span className={it.ok ? 'font-bold text-[#059669]' : 'text-[#A1A1AA]'}>
                      {it.ok ? '✓' : '待完成'}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onUpdateSim({ recoveryConfirmed: true })}
                className={`flex w-full items-center justify-between border p-2.5 text-xs font-semibold ${
                  sim.recoveryConfirmed
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#18181B] bg-white text-[#141619]'
                }`}
              >
                <span>1. 电站客户 · 确认故障恢复</span>
                <span className="font-mono-tech">
                  {sim.recoveryConfirmed ? '已确认 ✓' : '点击确认'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSim({ recoveryConfirmed: true, pcareClosed: true })}
                className={`flex w-full items-center justify-between border p-2.5 text-xs font-semibold ${
                  sim.pcareClosed
                    ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                    : 'border-[#D6D3C9] bg-white text-[#141619]'
                }`}
              >
                <span>2. 二线 TAC · 关闭 {ACTIVE_TICKET_ID}</span>
                <span className="font-mono-tech">{sim.pcareClosed ? '已关闭 ✓' : '点击关单'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSim({ recoveryConfirmed: true, pcareClosed: true })}
              className="flex w-full items-center justify-center gap-2 border border-[#18181B] bg-[#059669] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#047857]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{sim.pcareClosed ? '13 个子阶段全旅程闭环完成 ✓' : '确认恢复并关闭 pcare 单'}</span>
            </button>
          </div>
        );
      }
    }
  };

  return (
    <div className="flex h-full flex-col">
      {renderSessionBar()}
      {renderSceneBody()}
    </div>
  );
};
