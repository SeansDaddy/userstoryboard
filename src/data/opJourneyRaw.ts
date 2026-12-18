export interface OpStage {
  id: string;
  name: string;
  color: string;
  description?: string;
  order: number;
  actId: number;
}

export interface OpSubStage {
  id: string;
  stageId: string;
  name: string;
  isKey: boolean;
  order: number;
  actId: number;
}

export interface OpRole {
  id: string;
  name: string;
  subtitle?: string;
  category: 'customer' | 'vendor';
  color: string;
  order: number;
}

export interface OpNode {
  id: string;
  subStageId: string;
  roleId: string;
  title: string;
  description: string;
  isKey: boolean;
  status: 'planned' | 'completed';
  emotion: number;
  order: number;
}

export interface OpConnection {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  label: string;
  style: 'solid' | 'dashed';
}

export const OP_STAGES: OpStage[] = [
  { id: 'stg_1_1794917283940', name: '可用度评估', color: '#3b82f6', order: 1, actId: 1 },
  {
    id: 'stg_1794917818398',
    name: '可用度合同',
    color: '#db2777',
    description: '签约并录入 OP 专业服务平台',
    order: 2,
    actId: 2,
  },
  {
    id: 'stg_1794917865198',
    name: '电站运行监控',
    color: '#643bf7',
    description: '设备及运行数据（只监不控）',
    order: 3,
    actId: 3,
  },
  { id: 'stg_2_1794917283940', name: '可用度监控', color: '#4b809b', order: 4, actId: 4 },
  { id: 'stg_3_1794917283940', name: '故障处理', color: '#10b981', order: 5, actId: 8 },
];

export const OP_SUB_STAGES: OpSubStage[] = [
  { id: 'sstg_1_1794917283940', stageId: 'stg_1_1794917283940', name: '客户电站信息采集', isKey: false, order: 1, actId: 1 },
  { id: 'sstg_1794917818398', stageId: 'stg_1794917818398', name: '合同管理', isKey: false, order: 2, actId: 2 },
  { id: 'sstg_1794917865198', stageId: 'stg_1794917865198', name: '设备及运行数据（只监不控）', isKey: false, order: 3, actId: 3 },
  { id: 'sstg_1794917692528', stageId: 'stg_2_1794917283940', name: '可用度展示', isKey: false, order: 4, actId: 4 },
  { id: 'sstg_1794917942640', stageId: 'stg_2_1794917283940', name: '可用度分析', isKey: false, order: 5, actId: 5 },
  { id: 'sstg_1794917976421', stageId: 'stg_2_1794917283940', name: 'ECO管理', isKey: false, order: 6, actId: 6 },
  { id: 'sstg_1794917987190', stageId: 'stg_2_1794917283940', name: '可用度报告', isKey: false, order: 7, actId: 7 },
  { id: 'sstg_3_1794917283940', stageId: 'stg_3_1794917283940', name: '监控发现', isKey: false, order: 8, actId: 8 },
  { id: 'sstg_1794918984942', stageId: 'stg_3_1794917283940', name: '上报故障', isKey: false, order: 9, actId: 9 },
  { id: 'sstg_1794917783380', stageId: 'stg_3_1794917283940', name: '日志采集', isKey: false, order: 10, actId: 10 },
  { id: 'sstg_1794917742576', stageId: 'stg_3_1794917283940', name: '故障定位', isKey: false, order: 11, actId: 11 },
  { id: 'sstg_1794919254038', stageId: 'stg_3_1794917283940', name: '故障处置', isKey: false, order: 12, actId: 12 },
  { id: 'sstg_1794919261969', stageId: 'stg_3_1794917283940', name: '确认恢复', isKey: false, order: 13, actId: 13 },
];

export const OP_ROLES: OpRole[] = [
  { id: 'r_1_1794917283940', name: '电站客户', subtitle: '资产运营与监控确认方', category: 'customer', color: '#2563eb', order: 1 },
  { id: 'r_2_1794917283940', name: '一线服务', subtitle: '云上初筛、工单与日志流转', category: 'vendor', color: '#059669', order: 2 },
  { id: 'role_1794919058107', name: '二线TAC', subtitle: '深度诊断、恢复方案与关单', category: 'vendor', color: '#d97706', order: 3 },
  { id: 'role_1794986547879', name: '专业服务', subtitle: '可用度评估、报告与故障赋能', category: 'vendor', color: '#940590', order: 4 },
];

export const OP_NODES: OpNode[] = [
  { id: 'n_1794918082263', subStageId: 'sstg_1_1794917283940', roleId: 'r_1_1794917283940', title: '电站信息收集', description: '1）未开站场景\n2）已开站场景', isKey: true, status: 'planned', emotion: 4, order: 1 },
  { id: 'n_1794918136765', subStageId: 'sstg_1_1794917283940', roleId: 'role_1794986547879', title: '评估站点可用度', description: '依据电站信息评估理论与承诺可用度基线', isKey: true, status: 'planned', emotion: 4, order: 2 },
  { id: 'n_1794918159133', subStageId: 'sstg_1794917818398', roleId: 'r_1_1794917283940', title: '签署可用度合同', description: '确认可用度服务等级协议与责任边界', isKey: true, status: 'planned', emotion: 4, order: 3 },
  { id: 'n_1794918256763', subStageId: 'sstg_1794917818398', roleId: 'r_1_1794917283940', title: '录入OP专业服务平台', description: '将站点合同参数与预警规则录入平台', isKey: true, status: 'planned', emotion: 4, order: 4 },
  { id: 'n_1794918287872', subStageId: 'sstg_1794917865198', roleId: 'r_1_1794917283940', title: '设备列表', description: '全站资产台账与运行状态一览', isKey: false, status: 'planned', emotion: 4, order: 5 },
  { id: 'n_1794918336938', subStageId: 'sstg_1794917865198', roleId: 'r_1_1794917283940', title: '查看设备拓扑', description: '只监不控视角下的全站电气与通信拓扑', isKey: false, status: 'planned', emotion: 4, order: 6 },
  { id: 'n_1794918367865', subStageId: 'sstg_1794917865198', roleId: 'r_1_1794917283940', title: '监控设备告警', description: '实时捕获各子系统告警并关联分析', isKey: false, status: 'planned', emotion: 4, order: 7 },
  { id: 'n_1794918386157', subStageId: 'sstg_1794917865198', roleId: 'r_1_1794917283940', title: '监控设备性能', description: '采集运行性能指标用于可用度计算', isKey: false, status: 'planned', emotion: 4, order: 8 },
  { id: 'n_1794918399018', subStageId: 'sstg_1794917865198', roleId: 'r_1_1794917283940', title: '查看设备配置', description: '核对设备基线参数与版本信息', isKey: false, status: 'planned', emotion: 4, order: 9 },
  { id: 'n_1794918471224', subStageId: 'sstg_1794917692528', roleId: 'r_1_1794917283940', title: '可用度图表展示', description: '可视化呈现可用度达成率与趋势变化', isKey: true, status: 'planned', emotion: 4, order: 10 },
  { id: 'n_1794918493102', subStageId: 'sstg_1794917692528', roleId: 'r_1_1794917283940', title: '可用度预警及推送', description: '触发合同阈值时自动推送预警信息', isKey: false, status: 'planned', emotion: 4, order: 11 },
  { id: 'n_1794919938185', subStageId: 'sstg_1794917692528', roleId: 'r_1_1794917283940', title: '可用度计算', description: '结合 ECO 配置剔除豁免时段后重算可用度', isKey: false, status: 'planned', emotion: 4, order: 33 },
  { id: 'n_1794918509712', subStageId: 'sstg_1794917942640', roleId: 'r_1_1794917283940', title: '查看不可用时段和事件', description: '由可用度图表直接下钻不可用明细', isKey: false, status: 'planned', emotion: 4, order: 12 },
  { id: 'n_1794918530370', subStageId: 'sstg_1794917942640', roleId: 'r_1_1794917283940', title: '查看不可用时段告警', description: '下钻定位对应不可用时段内的告警流水', isKey: false, status: 'planned', emotion: 4, order: 13 },
  { id: 'n_1794918631380', subStageId: 'sstg_1794917942640', roleId: 'r_1_1794917283940', title: '查看不可用时段工单', description: '下钻关联处理中的 pcare 服务工单', isKey: false, status: 'planned', emotion: 4, order: 14 },
  { id: 'n_1794918706064', subStageId: 'sstg_1794917942640', roleId: 'r_1_1794917283940', title: '导出不可用时段和事件', description: '导出明细供专业服务核对与 ECO 归因', isKey: false, status: 'planned', emotion: 4, order: 16 },
  { id: 'n_1794986423749', subStageId: 'sstg_1794917942640', roleId: 'role_1794986547879', title: '查看不可用时间事件报告', description: '专业服务核查不可用事件清单与责任划分', isKey: false, status: 'planned', emotion: 4, order: 37 },
  { id: 'n_1794986347181', subStageId: 'sstg_1794917942640', roleId: 'role_1794986547879', title: '导出pcare工单', description: '关联分析 pcare 工单处理记录与时长', isKey: false, status: 'planned', emotion: 4, order: 36 },
  { id: 'n_1794918644054', subStageId: 'sstg_1794917976421', roleId: 'r_1_1794917283940', title: '导入ECO结果信息', description: '将沟通确认后的 ECO 结果导入平台', isKey: false, status: 'planned', emotion: 4, order: 15 },
  { id: 'n_1794918750814', subStageId: 'sstg_1794917976421', roleId: 'r_1_1794917283940', title: '查看ECO时段', description: '查看豁免与不可抗力扣除时段明细', isKey: false, status: 'planned', emotion: 4, order: 17 },
  { id: 'n_1794918831816', subStageId: 'sstg_1794917976421', roleId: 'r_1_1794917283940', title: '配置ECO', description: '配置 ECO 规则并联动触发可用度重算', isKey: false, status: 'planned', emotion: 4, order: 18 },
  { id: 'n_1794920389673', subStageId: 'sstg_1794917976421', roleId: 'r_1_1794917283940', title: '工单计算ECO配置（月度沟通）', description: '结合工单记录开展月度 ECO 核对沟通', isKey: false, status: 'planned', emotion: 4, order: 34 },
  { id: 'n_1794986145248', subStageId: 'sstg_1794917976421', roleId: 'r_2_1794917283940', title: '查看ECO', description: '一线服务同步查阅站点 ECO 配置状态', isKey: false, status: 'planned', emotion: 4, order: 35 },
  { id: 'n_1794986619761', subStageId: 'sstg_1794917976421', roleId: 'r_2_1794917283940', title: 'ECO报告', description: '基于 pcare 工单输出 ECO 核减报告', isKey: false, status: 'planned', emotion: 4, order: 38 },
  { id: 'n_1794918883171', subStageId: 'sstg_1794917987190', roleId: 'r_1_1794917283940', title: '归档可用度报告', description: '完成可用度周期报告正式归档留存', isKey: false, status: 'planned', emotion: 4, order: 19 },
  { id: 'n_1794918904225', subStageId: 'sstg_1794917987190', roleId: 'r_1_1794917283940', title: '查看可用度报告', description: '在线审阅图表生成的可用度统计报告', isKey: false, status: 'planned', emotion: 4, order: 20 },
  { id: 'n_1794918860009', subStageId: 'sstg_1794917987190', roleId: 'r_1_1794917283940', title: '导入月度/季度/年度可用度报告', description: '导入并汇总多周期正式可用度报告', isKey: false, status: 'planned', emotion: 4, order: 21 },
  { id: 'n_1794986671910', subStageId: 'sstg_1794917987190', roleId: 'role_1794986547879', title: '年度可用度报告', description: '专业服务输出年度可用度履约总报告', isKey: false, status: 'planned', emotion: 4, order: 39 },
  { id: 'n_1794918953387', subStageId: 'sstg_3_1794917283940', roleId: 'r_1_1794917283940', title: '监控设备故障', description: '电站客户在平台实时捕获设备故障异常', isKey: true, status: 'planned', emotion: 4, order: 22 },
  { id: 'n_1794991594772', subStageId: 'sstg_3_1794917283940', roleId: 'role_1794986547879', title: '赋能可用度相关故障', description: '专业服务针对影响可用度的故障规则持续赋能', isKey: false, status: 'planned', emotion: 4, order: 40 },
  { id: 'n_1794919015490', subStageId: 'sstg_1794918984942', roleId: 'r_1_1794917283940', title: '故障上报', description: '客户一键提交故障现象与影响范围', isKey: true, status: 'planned', emotion: 4, order: 23 },
  { id: 'n_1794991693637', subStageId: 'sstg_1794918984942', roleId: 'r_2_1794917283940', title: '简单定位', description: '基于云上的定位能力完成初筛与升级判断', isKey: true, status: 'planned', emotion: 4, order: 24 },
  { id: 'n_1794919033195', subStageId: 'sstg_1794918984942', roleId: 'r_2_1794917283940', title: '创建工单', description: '由一线服务发起标准化服务工单流转', isKey: false, status: 'planned', emotion: 4, order: 41 },
  { id: 'n_1794919087116', subStageId: 'sstg_1794918984942', roleId: 'role_1794919058107', title: '接收工单', description: '二线 TAC 接单响应疑难故障', isKey: false, status: 'planned', emotion: 4, order: 26 },
  { id: 'n_1794919051471', subStageId: 'sstg_1794917783380', roleId: 'r_1_1794917283940', title: '日志采集', description: '电站侧采集关键设备与故障时段运行日志', isKey: false, status: 'planned', emotion: 4, order: 25 },
  { id: 'n_1794919189515', subStageId: 'sstg_1794917783380', roleId: 'r_2_1794917283940', title: '转发日志', description: '一线服务整理并将日志包流转至二线 TAC', isKey: false, status: 'planned', emotion: 4, order: 28 },
  { id: 'n_1794919145889', subStageId: 'sstg_1794917742576', roleId: 'role_1794919058107', title: '故障诊断', description: '二线 TAC 结合全量日志与波形深入根因诊断', isKey: true, status: 'planned', emotion: 4, order: 27 },
  { id: 'n_1794919355163', subStageId: 'sstg_1794917742576', roleId: 'role_1794919058107', title: '输出恢复方案', description: '制定可执行、带安全校验的故障恢复方案', isKey: true, status: 'completed', emotion: 4, order: 29 },
  { id: 'n_1794919380306', subStageId: 'sstg_1794919254038', roleId: 'r_2_1794917283940', title: '转发恢复方案', description: '一线服务同步将恢复方案触达至电站客户', isKey: false, status: 'planned', emotion: 4, order: 30 },
  { id: 'n_1794919393861', subStageId: 'sstg_1794919254038', roleId: 'r_1_1794917283940', title: '执行故障恢复方案', description: '电站客户按方案完成现场或业务侧恢复操作', isKey: true, status: 'planned', emotion: 4, order: 31 },
  { id: 'n_1794919405278', subStageId: 'sstg_1794919261969', roleId: 'r_1_1794917283940', title: '确认故障恢复', description: '验证设备恢复正常状态并反馈确认', isKey: true, status: 'planned', emotion: 4, order: 32 },
  { id: 'n_1794992351059', subStageId: 'sstg_1794919261969', roleId: 'role_1794919058107', title: '关闭pcare单', description: '二线 TAC 完成 pcare 工单闭环关闭', isKey: true, status: 'planned', emotion: 4, order: 42 },
];

export const OP_CONNECTIONS: OpConnection[] = [
  { id: 'c_1794919523715', sourceNodeId: 'n_1794918082263', targetNodeId: 'n_1794918136765', label: '评估', style: 'dashed' },
  { id: 'c_1794919569233', sourceNodeId: 'n_1794918136765', targetNodeId: 'n_1794918159133', label: '销售', style: 'dashed' },
  { id: 'c_1794919587344', sourceNodeId: 'n_1794918159133', targetNodeId: 'n_1794918256763', label: '录入', style: 'dashed' },
  { id: 'c_1794919613128', sourceNodeId: 'n_1794918256763', targetNodeId: 'n_1794918493102', label: '监控', style: 'dashed' },
  { id: 'c_1794919626268', sourceNodeId: 'n_1794918386157', targetNodeId: 'n_1794918471224', label: '计算', style: 'dashed' },
  { id: 'c_1794919633540', sourceNodeId: 'n_1794918287872', targetNodeId: 'n_1794918471224', label: '计算', style: 'dashed' },
  { id: 'c_1794919644899', sourceNodeId: 'n_1794918367865', targetNodeId: 'n_1794918530370', label: '分析', style: 'dashed' },
  { id: 'c_1794919655518', sourceNodeId: 'n_1794918471224', targetNodeId: 'n_1794918509712', label: '下钻', style: 'dashed' },
  { id: 'c_1794919664040', sourceNodeId: 'n_1794918509712', targetNodeId: 'n_1794918530370', label: '下钻', style: 'dashed' },
  { id: 'c_1794919673517', sourceNodeId: 'n_1794918509712', targetNodeId: 'n_1794918631380', label: '下钻', style: 'dashed' },
  { id: 'c_1794919719887', sourceNodeId: 'n_1794918509712', targetNodeId: 'n_1794918706064', label: '导出', style: 'dashed' },
  { id: 'c_1794919917565', sourceNodeId: 'n_1794918831816', targetNodeId: 'n_1794918750814', label: '查看', style: 'dashed' },
  { id: 'c_1794919951364', sourceNodeId: 'n_1794918831816', targetNodeId: 'n_1794919938185', label: '计算', style: 'dashed' },
  { id: 'c_1794920020457', sourceNodeId: 'n_1794918860009', targetNodeId: 'n_1794918883171', label: '归档', style: 'dashed' },
  { id: 'c_1794920033070', sourceNodeId: 'n_1794918471224', targetNodeId: 'n_1794918904225', label: '查看', style: 'dashed' },
  { id: 'c_1794920053524', sourceNodeId: 'n_1794918904225', targetNodeId: 'n_1794918860009', label: '导出', style: 'dashed' },
  { id: 'c_1794986484811', sourceNodeId: 'n_1794918706064', targetNodeId: 'n_1794986423749', label: '导出查看', style: 'dashed' },
  { id: 'c_1794986461995', sourceNodeId: 'n_1794986423749', targetNodeId: 'n_1794986347181', label: '分析关联', style: 'dashed' },
  { id: 'c_1794986631228', sourceNodeId: 'n_1794986347181', targetNodeId: 'n_1794986619761', label: '输出报告', style: 'dashed' },
  { id: 'c_1794986640089', sourceNodeId: 'n_1794986619761', targetNodeId: 'n_1794920389673', label: '沟通', style: 'dashed' },
  { id: 'c_1794990904513', sourceNodeId: 'n_1794920389673', targetNodeId: 'n_1794918644054', label: '导入', style: 'dashed' },
  { id: 'c_1794991360698', sourceNodeId: 'n_1794986671910', targetNodeId: 'n_1794918860009', label: '导入', style: 'dashed' },
  // Solid real-time fault resolution flow
  { id: 'c_1794920103746', sourceNodeId: 'n_1794918953387', targetNodeId: 'n_1794919015490', label: '上报', style: 'solid' },
  { id: 'c_1794991730759', sourceNodeId: 'n_1794919015490', targetNodeId: 'n_1794991693637', label: '升级问题', style: 'solid' },
  { id: 'c_1794991739502', sourceNodeId: 'n_1794991693637', targetNodeId: 'n_1794919033195', label: '创建工单', style: 'solid' },
  { id: 'c_1794920238820', sourceNodeId: 'n_1794919033195', targetNodeId: 'n_1794919087116', label: '流转', style: 'solid' },
  { id: 'c_1794920270644', sourceNodeId: 'n_1794919051471', targetNodeId: 'n_1794919189515', label: '采集', style: 'solid' },
  { id: 'c_1794920289076', sourceNodeId: 'n_1794919189515', targetNodeId: 'n_1794919145889', label: '流转', style: 'solid' },
  { id: 'c_1794920292920', sourceNodeId: 'n_1794919145889', targetNodeId: 'n_1794919355163', label: '流转', style: 'solid' },
  { id: 'c_1794920297754', sourceNodeId: 'n_1794919355163', targetNodeId: 'n_1794919380306', label: '流转', style: 'solid' },
  { id: 'c_1794920301346', sourceNodeId: 'n_1794919380306', targetNodeId: 'n_1794919393861', label: '流转', style: 'solid' },
  { id: 'c_1794920304400', sourceNodeId: 'n_1794919393861', targetNodeId: 'n_1794919405278', label: '流转', style: 'solid' },
  { id: 'c_1794992357911', sourceNodeId: 'n_1794919405278', targetNodeId: 'n_1794992351059', label: '流转', style: 'solid' },
];
