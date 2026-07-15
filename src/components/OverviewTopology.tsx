import type { OverviewTopologyModel } from "../domain/overviewTopology";

export function OverviewTopology({ topology }: { topology: OverviewTopologyModel }) {
  const byId = new Map(topology.nodes.map((node) => [node.id, node]));
  const path = (from: string, to: string) => { const source = byId.get(from)!; const target = byId.get(to)!; return `M ${source.x + 78} ${source.y} C ${source.x + 150} ${source.y}, ${target.x - 150} ${target.y}, ${target.x - 78} ${target.y}`; };
  return <div className="topology-scroll"><svg className="overview-topology" viewBox="0 0 760 430" role="img" aria-label="统一大拓扑">
    <text x="32" y="36" className="zone-heading">统一大拓扑</text><text x="32" y="60" className="zone-sub">四网使用同一份当前输入计算；连线为代表关系</text>
    {topology.links.map((link) => <g key={`${link.from}-${link.to}`}><path d={path(link.from, link.to)} className="topology-link" /><text x={(byId.get(link.from)!.x + byId.get(link.to)!.x) / 2} y={(byId.get(link.from)!.y + byId.get(link.to)!.y) / 2 - 8} textAnchor="middle" className="topology-link-label">{link.label}</text></g>)}
    {topology.nodes.map((node) => <g key={node.id} role="group" aria-label={node.label}><rect x={node.x - 78} y={node.y - 33} width="156" height="66" rx="10" className="topology-node" /><text x={node.x} y={node.y - 4} textAnchor="middle" className="topology-node-label">{node.label}</text><text x={node.x} y={node.y + 18} textAnchor="middle" className="topology-node-detail">{node.detail}</text></g>)}
  </svg><div className="topology-summary">{topology.summary.map((item) => <span key={item}>{item}</span>)}</div></div>;
}
