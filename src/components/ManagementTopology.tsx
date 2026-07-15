import type { ManagementNetworkResult } from "../domain/types";

export function ManagementTopology({ title, result, layers }: { title: string; result: ManagementNetworkResult; layers: Array<{ label: string; detail: string }> }) {
  const width = 920;
  const positions = layers.map((_, index) => 110 + index * ((width - 220) / Math.max(layers.length - 1, 1)));
  return <div className="topology-scroll"><svg className="management-topology" viewBox={`0 0 ${width} 310`} role="img" aria-label={`${title}拓扑`}>
    <text x="38" y="38" className="zone-heading">{title}</text><text x="38" y="62" className="zone-sub">代表节点与链路，真实数量以摘要为准</text>
    {layers.slice(0, -1).map((_, index) => <path key={`link-${index}`} d={`M ${positions[index] + 64} 160 C ${positions[index] + 118} 160, ${positions[index + 1] - 118} 160, ${positions[index + 1] - 64} 160`} className="topology-link" />)}
    {layers.map((layer, index) => <g key={layer.label} role="group" aria-label={layer.label}><rect x={positions[index] - 64} y="124" width="128" height="72" rx="10" className="topology-node" /><text x={positions[index]} y="153" textAnchor="middle" className="topology-node-label">{layer.label}</text><text x={positions[index]} y="177" textAnchor="middle" className="topology-node-detail">{layer.detail}</text></g>)}
    <text x="38" y="270" className="device-sublabel">{result.notes[0]}</text>
  </svg><div className="topology-summary">{result.summary.map((item) => <span key={item}>{item}</span>)}</div></div>;
}
