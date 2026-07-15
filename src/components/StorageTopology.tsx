import type { StorageTopologyModel } from "../domain/storageTopology";

type DisplayItem = number | "gap";

function Switch({ x, y, label, tone }: { x: number; y: number; label: string; tone: "core" | "leaf" }) {
  return <g role="group" aria-label={label}><rect x={x} y={y} width="74" height="34" rx="3" className={tone === "core" ? "storage-switch-core" : "storage-switch-access"} /><rect x={x} y={y} width="74" height="6" className="device-faceplate" />{Array.from({ length: 6 }, (_, i) => <rect key={i} x={x + 7 + i * 10} y={y + 28} width="3" height="3" className="port-dot" />)}<text x={x + 37} y={y + 21} textAnchor="middle" className="storage-switch-label">{label}</text></g>;
}

function ServerInterface({ x, y, label, mode }: { x: number; y: number; label: string; mode: StorageTopologyModel["storageNicMode"] }) {
  const ports = mode === "2x200g" ? ["200G", "200G"] : ["400G"];
  return <g role="group" aria-label={label}><text x={x} y={y - 12} className="storage-server-label">{label}</text>{ports.map((port, i) => <g key={i}><rect x={x + i * 42} y={y} width="34" height="34" rx="3" className="storage-server-port" /><text x={x + 17 + i * 42} y={y + 21} textAnchor="middle" className="storage-port-text">{port}</text></g>)}<rect x={x - 5} y={y + 38} width={ports.length * 42 - 3} height="20" rx="2" className="server-base" /></g>;
}

function displayed(count: number): DisplayItem[] {
  if (count <= 4) return Array.from({ length: count }, (_, index) => index + 1);
  return [1, 2, "gap", count];
}

function positions(items: DisplayItem[], left = 220, right = 806) {
  if (items.length === 1) return [513];
  return items.map((_, index) => left + (right - left) * index / (items.length - 1));
}

function countFrom(detail: string) {
  return Number(detail.match(/\d+/)?.[0] ?? 0);
}

export function StorageTopology({ topology }: { topology: StorageTopologyModel }) {
  if (topology.nodes.length === 0) return <p className="empty-state">{topology.status}</p>;
  const spine = topology.nodes.find((node) => node.id === "spine");
  const leaf1 = topology.nodes.find((node) => node.id === "leaf-1")!;
  const hasSpine = Boolean(spine);
  const spineCount = spine ? countFrom(spine.detail) : 0;
  const leafCount = countFrom(leaf1.detail);
  const spineItems = displayed(spineCount);
  const leafItems = displayed(leafCount);
  const spineXs = positions(spineItems);
  const leafXs = positions(leafItems);
  const leafY = hasSpine ? 245 : 150;
  const serverY = hasSpine ? 470 : 360;
  const link = (x1: number, y1: number, x2: number, y2: number) => `M ${x1} ${y1} C ${x1} ${y1 + 64}, ${x2} ${y2 - 64}, ${x2} ${y2}`;
  const switchX = (center: number) => center - 37;
  const realSpines = spineItems.flatMap((item, index) => item === "gap" ? [] : [{ number: item, x: spineXs[index] }]);
  const realLeaves = leafItems.flatMap((item, index) => item === "gap" ? [] : [{ number: item, x: leafXs[index] }]);

  return <div className="topology-scroll"><svg className="storage-topology storage-detailed" viewBox="0 0 1100 660" role="img" aria-label="存储网拓扑">
    {hasSpine && <><rect x="20" y="30" width="1060" height="120" rx="10" className="storage-lane-frame" /><line x1="34" y1="54" x2="34" y2="126" className="storage-lane-accent" /><text x="48" y="58" className="storage-lane-title">Spine（存储核心）</text><text x="1040" y="58" textAnchor="end" className="storage-lane-meta">{spine?.detail} × {topology.portsPerLeaf}×400G</text>{spineItems.map((item, index) => item === "gap" ? <text key="spine-gap" x={spineXs[index]} y="106" textAnchor="middle" className="ellipsis-text">...</text> : <Switch key={`spine-${item}`} x={switchX(spineXs[index])} y={82} label={`Spine ${item}`} tone="core" />)}</>}
    <rect x="20" y={hasSpine ? 170 : 30} width="1060" height="150" rx="10" className="storage-lane-frame" /><line x1="34" y1={hasSpine ? 194 : 54} x2="34" y2={hasSpine ? 296 : 156} className="storage-lane-accent" /><text x="48" y={hasSpine ? 198 : 58} className="storage-lane-title">Leaf（存储接入）</text><text x="1040" y={hasSpine ? 198 : 58} textAnchor="end" className="storage-lane-meta">{leaf1.detail}</text>
    {hasSpine && realSpines.flatMap((spineEntry) => realLeaves.map((leafEntry) => <path key={`spine-leaf-${spineEntry.number}-${leafEntry.number}`} d={link(spineEntry.x, 116, leafEntry.x, leafY)} className="storage-link" />))}
    {leafItems.map((item, index) => item === "gap" ? <text key="leaf-gap" x={leafXs[index]} y={leafY + 24} textAnchor="middle" className="ellipsis-text">...</text> : <Switch key={`leaf-${item}`} x={switchX(leafXs[index])} y={leafY} label={`Leaf ${item}`} tone="leaf" />)}
    <rect x="20" y={hasSpine ? 340 : 220} width="1060" height="270" rx="10" className="storage-server-frame" /><text x="48" y={hasSpine ? 370 : 250} className="storage-lane-title">服务器存储接口</text><text x="48" y={hasSpine ? 396 : 276} className="storage-lane-meta">GPU 服务器接口</text><text x="650" y={hasSpine ? 396 : 276} className="storage-lane-meta">全闪服务器接口</text>
    {realLeaves.flatMap((leafEntry, index) => [<path key={`leaf-gpu-${leafEntry.number}`} d={link(leafEntry.x, leafY + 34, 210, serverY)} className="storage-link" />, <path key={`leaf-flash-${leafEntry.number}`} d={link(leafEntry.x, leafY + 34, 700, serverY)} className="storage-link" />])}
    <ServerInterface x={190} y={serverY} label="GPU 代表服务器" mode={topology.storageNicMode} /><ServerInterface x={680} y={serverY} label="全闪代表服务器" mode={topology.storageNicMode} />
    <text x="48" y="584" className="device-sublabel">首两台与最后一台为真实编号；省略号仅压缩中间同类设备</text>
  </svg><div className="topology-summary">{topology.summary.map((item) => <span key={item}>{item}</span>)}</div></div>;
}
