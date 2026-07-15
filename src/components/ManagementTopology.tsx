import type { ManagementNetworkResult, ProjectInput } from "../domain/types";

type Props = {
  title: string;
  result: ManagementNetworkResult;
  mode: "inband" | "outofband";
  input: ProjectInput;
  managedDevices?: number;
};

const PALETTE = { blue: "#2f6fed", cyan: "#00a7b5", orange: "#d97706", gray: "#708090", red: "#c2413b" };

function Switch({ x, y, label, tone = "blue", detail }: { x: number; y: number; label: string; tone?: "blue" | "cyan" | "gray" | "orange"; detail?: string }) {
  const color = tone === "cyan" ? "#00a7b5" : tone === "gray" ? "#718096" : tone === "orange" ? "#d97706" : "#2f6fed";
  const fill = tone === "cyan" ? "#e8fbfc" : tone === "gray" ? "#f1f4f7" : tone === "orange" ? "#fff4e8" : "#eaf2ff";
  return <g>
    <rect x={x} y={y} width="92" height="46" rx="8" fill={fill} stroke={color} strokeWidth="1.5" />
    <rect x={x + 12} y={y + 12} width="68" height="15" rx="3" fill="none" stroke={color} strokeWidth="1" />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x + 20 + i * 13} cy={y + 35} r="1.6" fill={color} />)}
    <text x={x + 46} y={y + 22} textAnchor="middle" className="topology-node-label">{label}</text>
    {detail && <text x={x + 46} y={y + 61} textAnchor="middle" className="management-detail">{detail}</text>}
  </g>;
}

function ServerGroup({ x, y, title, detail, ports = "25G×2" }: { x: number; y: number; title: string; detail: string; ports?: string }) {
  return <g>
    <rect x={x} y={y} width="210" height="74" rx="9" className="management-server-card" />
    <rect x={x + 13} y={y + 28} width="184" height="18" rx="4" fill="#e8edf1" stroke="#98a5b1" />
    {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={x + 27 + i * 26} cy={y + 37} r="2" fill="#607080" />)}
    <text x={x + 12} y={y + 18} className="management-server-name">{title}</text>
    <text x={x + 198} y={y + 18} textAnchor="end" className="management-detail">{detail}</text>
    <text x={x + 12} y={y + 64} className="management-detail">{ports}</text>
    <circle cx={x + 180} cy={y + 62} r="5" fill="#16a7b8" /><circle cx={x + 195} cy={y + 62} r="5" fill="#16a7b8" />
  </g>;
}

const Path = ({ points, color, dashed = false }: { points: string; color: string; dashed?: boolean }) => <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? "6 4" : undefined} />;

function Inband({ result, input }: Pick<Props, "result" | "input">) {
  const pairs = Math.max(1, Math.ceil(result.metrics.leaf / 2));
  const visiblePairs = pairs <= 4 ? Array.from({ length: pairs }, (_, i) => i) : [0, 1, -1, pairs - 1];
  const groups = [
    ["GPU Servers", `${input.b300Servers} 台 B300`], ["Flash Storage", `${input.allFlashServers} 台全闪`],
    ["Hybrid Storage", `${input.hybridStorageServers} 台混闪`], ["Management", `${input.managementServers} 台管理`]
  ];
  return <svg className="management-topology" viewBox="0 0 1120 900" role="img" aria-label="带内管理网拓扑">
    <text x="36" y="36" className="zone-heading">带内管理网拓扑</text><text x="36" y="58" className="zone-sub">代表设备、链路与编号范围；实际设备数量以当前计算结果为准</text>
    <rect x="28" y="78" width="1064" height="110" rx="12" className="management-zone" /><text x="48" y="104" className="topology-region-label">边界交换层</text>
    <rect x="28" y="198" width="1064" height="110" rx="12" className="management-zone" /><text x="48" y="224" className="topology-region-label">安全服务层</text>
    <rect x="28" y="318" width="1064" height="110" rx="12" className="management-zone" /><text x="48" y="344" className="topology-region-label">Border 汇聚层</text>
    <rect x="28" y="438" width="1064" height="110" rx="12" className="management-zone" /><text x="48" y="464" className="topology-region-label">带内核心层</text>
    {[{ y: 116, a: "Edge 1", b: "Edge 2", tone: "gray" as const, d: "边界交换机 2 台 · M-LAG" }, { y: 236, a: "FW 1", b: "FW 2", tone: "orange" as const, d: "防火墙 2 台 · HA" }, { y: 356, a: "Border 1", b: "Border 2", tone: "gray" as const, d: "Border 2 台 · M-LAG" }, { y: 476, a: "Core 1", b: "Core 2", tone: "blue" as const, d: "核心 2 台 · M-LAG" }].map((row) => <g key={row.y}><Switch x={454} y={row.y} label={row.a} tone={row.tone} /><Switch x={574} y={row.y} label={row.b} tone={row.tone} /><Path points={`${546},${row.y + 17} ${574},${row.y + 17}`} color={PALETTE.orange} /><Path points={`${546},${row.y + 29} ${574},${row.y + 29}`} color={PALETTE.orange} /><text x="560" y={row.y + 67} textAnchor="middle" className="management-detail">{row.d}</text></g>)}
    {[0, 1].map((i) => <Path key={`fw-${i}`} points={`${500 + i * 120},162 ${500 + i * 120},198`} color="#7c3aed" />)}
    {[0, 1].map((i) => <Path key={`border-${i}`} points={`${500 + i * 120},282 ${500 + i * 120},318`} color="#7c3aed" />)}
    {[0, 1].map((i) => <Path key={`core-${i}`} points={`${500 + i * 120},402 ${500 + i * 120},438`} color={PALETTE.blue} />)}
    <text x="642" y="420" className="management-link-label">100G 双归</text>
    <rect x="100" y="566" width="920" height="144" rx="12" className="management-access-zone" /><text x="126" y="592" className="topology-region-label">带内接入 M-LAG</text><text x="126" y="614" className="management-detail">{result.metrics.leaf} 台接入交换机 · 按两台一组 · 服务器 25G 双归</text>
    {visiblePairs.map((pair, index) => pair === -1 ? <text key="more" x={530} y="666" textAnchor="middle" className="ellipsis-text">···</text> : <g key={pair}><Switch x={156 + index * 206} y={634} label={`Access ${pair * 2 + 1}`} tone="blue" /><Switch x={260 + index * 206} y={634} label={`Access ${pair * 2 + 2}`} tone="blue" /><Path points={`${248 + index * 206},650 ${260 + index * 206},650`} color={PALETTE.orange} /></g>)}
    {[0, 1].map((i) => <Path key={`to-access-${i}`} points={`${500 + i * 120},522 ${500 + i * 120},566`} color={PALETTE.blue} />)}
    <rect x="28" y="734" width="1064" height="128" rx="12" className="management-server-zone" /><text x="48" y="760" className="topology-region-label">服务器 25G 带内接入</text>
    {groups.map(([title, detail], i) => <ServerGroup key={title} x={54 + i * 264} y={776} title={title} detail={detail} />)}
    {[160, 424, 688, 952].map((x, i) => <Path key={i} points={`${x},708 ${x},748 ${x},776`} color={PALETTE.cyan} />)}
    <text x="716" y="738" className="management-link-label">25G 双归接入</text>
    <text x="36" y="886" className="management-legend">图例：紫色 40G 安全链路 / 蓝色 100G 核心与接入互联 / 青色 25G 服务器接入 / 橙色短线 M-LAG 或 HA 横联</text>
  </svg>;
}

function Oob({ result, input, managedDevices = 0 }: Pick<Props, "result" | "input" | "managedDevices">) {
  const access = result.metrics.access;
  const visible = access <= 4 ? Array.from({ length: access }, (_, i) => i + 1) : [1, 2, -1, access];
  const objects = [["服务器管理口", `${result.metrics.totalServers} 个`], ["计算网设备", `${managedDevices} 个管理口`], ["存储网设备", "存储交换机管理口"], ["带内管理网", "边界/安全/核心管理口"]];
  return <svg className="management-topology" viewBox="0 0 1120 760" role="img" aria-label="带外管理网拓扑">
    <text x="36" y="36" className="zone-heading">带外管理网拓扑</text><text x="36" y="58" className="zone-sub">带外管理口统一汇聚；接入数量与端口数由当前四网计算结果生成</text>
    <rect x="28" y="78" width="1064" height="178" rx="12" className="management-zone oob" /><text x="48" y="106" className="topology-region-label">带外汇聚层</text>
    <Switch x={452} y={142} label="Aggregation 1" tone="blue" /><Switch x={576} y={142} label="Aggregation 2" tone="blue" /><Path points="544,159 576,159" color={PALETTE.red} /><Path points="544,171 576,171" color={PALETTE.red} /><text x="560" y="210" textAnchor="middle" className="management-detail">带外汇聚 2 台 · 双机冗余</text>
    <rect x="110" y="282" width="900" height="226" rx="12" className="management-access-zone" /><text x="136" y="310" className="topology-region-label">带外接入层</text><text x="136" y="332" className="management-detail">{access} 台接入交换机 · 每台最多承载 44 个管理口 · 当前带外接口 {result.metrics.oobPorts} 个</text>
    {visible.map((number, index) => number === -1 ? <text key="more" x="560" y="405" textAnchor="middle" className="ellipsis-text">···</text> : <g key={number}><Switch x={182 + index * 230} y={374} label={`OOB Access ${number}`} tone="gray" /><Path points={`${228 + index * 230},374 ${498},256`} color={PALETTE.gray} /><Path points={`${228 + index * 230},374 ${622},256`} color={PALETTE.gray} /></g>)}
    <rect x="28" y="534" width="1064" height="164" rx="12" className="management-server-zone" /><text x="48" y="562" className="topology-region-label">服务器与四网设备管理口</text>
    {objects.map(([title, detail], i) => <ServerGroup key={title} x={54 + i * 264} y={584} title={title} detail={detail} ports="GE 管理口" />)}
    {[160, 424, 688, 952].map((x, i) => <Path key={i} points={`${x},508 ${x},552 ${x},584`} color={PALETTE.red} dashed />)}
    <text x="690" y="548" className="management-link-label">千兆管理口接入</text>
    <text x="36" y="728" className="management-legend">图例：红色＝双机堆叠与管理口接入 / 灰色＝接入交换机 10G 双上联 / 接入与汇聚设备以代表编号表达</text>
  </svg>;
}

export function ManagementTopology(props: Props) {
  return <div className="topology-scroll">{props.mode === "inband" ? <Inband result={props.result} input={props.input} /> : <Oob result={props.result} input={props.input} managedDevices={props.managedDevices} />}<div className="topology-summary">{props.result.summary.map((item) => <span key={item}>{item}</span>)}</div></div>;
}
