import type { ComputeTopologyModel } from "../domain/computeTopology";

type VisibleIndex = number | "ellipsis";

const CANVAS_HEIGHT = 790;
const POD_WIDTH = 540;
const POD_GAP = 60;
const POD_START_X = 40;

function visibleIndexes(count: number, fullLimit: number): VisibleIndex[] {
  if (count <= fullLimit) return Array.from({ length: count }, (_, index) => index);
  return [0, 1, "ellipsis", count - 1];
}

function podRange(b300Servers: number, podIndex: number, serversPerPod: number) {
  const start = podIndex * serversPerPod + 1;
  const end = Math.min(b300Servers, start + serversPerPod - 1);
  return { start, end, serverCount: Math.max(end - start + 1, 0) };
}

function DevicePanel({ x, y, label, color, detail }: { x: number; y: number; label: string; color: string; detail?: string }) {
  return (
    <g role="group" aria-label={label} transform={`translate(${x} ${y})`}>
      <rect width="96" height="42" rx="4" fill={color} className="compute-device" />
      <rect x="5" y="6" width="86" height="8" rx="2" className="device-faceplate" />
      {Array.from({ length: 8 }, (_, index) => <circle key={index} cx={12 + index * 11} cy="29" r="2" className="port-dot" />)}
      <text x="48" y="21" textAnchor="middle" className="device-name">{label}</text>
      {detail && <text x="48" y="55" textAnchor="middle" className="device-sublabel">{detail}</text>}
    </g>
  );
}

function ServerPanel({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g role="group" aria-label={label} transform={`translate(${x} ${y})`}>
      <rect width="92" height="46" rx="4" className="server-base" />
      <rect x="8" y="8" width="76" height="5" rx="2" className="device-faceplate" />
      {Array.from({ length: 4 }, (_, index) => <rect key={index} x={12 + index * 18} y="31" width="10" height="5" rx="1" className="port-row" />)}
      <text x="46" y="25" textAnchor="middle" className="server-label">{label}</text>
      <text x="46" y="62" textAnchor="middle" className="device-sublabel">8×CX8 · NIC 0/1/7</text>
    </g>
  );
}

function LeafPair({ x, y, index, podNumber }: { x: number; y: number; index: number; podNumber: number }) {
  return (
    <>
      <g role="group" aria-label={`POD ${podNumber} P1 Leaf ${index}`} transform={`translate(${x} ${y})`}>
        <rect width="44" height="28" rx="2" className="leaf-p1" />
        <text x="22" y="18" textAnchor="middle" className="leaf-text">L1-{index}</text>
      </g>
      <g role="group" aria-label={`POD ${podNumber} P2 Leaf ${index}`} transform={`translate(${x + 50} ${y})`}>
        <rect width="44" height="28" rx="2" className="leaf-p2" />
        <text x="22" y="18" textAnchor="middle" className="leaf-text leaf-p2-text">L2-{index}</text>
      </g>
    </>
  );
}

function WarningTopology({ b300Servers, maximumServers }: { b300Servers: number; maximumServers: number }) {
  return (
    <div className="topology-scroll">
      <svg className="compute-topology detailed-topology" viewBox="0 0 800 360" role="img" aria-label="计算网拓扑">
        <rect x="40" y="40" width="720" height="280" rx="18" className="zone-warning" />
        <text x="400" y="160" textAnchor="middle" className="topology-title-large">B300数量超过{maximumServers}台</text>
        <text x="400" y="208" textAnchor="middle" className="topology-note">三层组网后续支持。</text>
        <text x="400" y="248" textAnchor="middle" className="topology-info">当前 B300 = {b300Servers} 台</text>
        <text x="400" y="286" textAnchor="middle" className="topology-note">B300数量超过{maximumServers}台，三层组网后续支持。</text>
      </svg>
    </div>
  );
}

function DirectTopology({ topology }: { topology: ComputeTopologyModel }) {
  const canvasWidth = 1220;
  const serverLabels = topology.b300Servers <= 1 ? [1] : topology.b300Servers === 2 ? [1, 2] : [1, 2, topology.b300Servers];
  const serverXs = compactCenters(330, 560, serverLabels.length);
  return (
    <div className="topology-scroll">
      <svg className="compute-topology compact-compute-topology" viewBox={`0 0 ${canvasWidth} 510`} role="img" aria-label="计算网拓扑">
        <rect x="24" y="24" width={canvasWidth - 48} height="178" rx="12" className="compact-zone" />
        <text x="44" y="56" className="zone-heading">双 Spine 直连</text><text x={canvasWidth - 44} y="56" textAnchor="end" className="zone-sub">B300 在 1–{topology.product === "th5" ? 8 : 4} 台时不再单独设置 Leaf 层</text>
        {[{ x: 388, label: "Spine 1" }, { x: 736, label: "Spine 2" }].map((spine) => <g key={spine.label} role="group" aria-label={spine.label}><rect x={spine.x - 52} y="98" width="44" height="36" className="compact-plane-p1" /><rect x={spine.x - 4} y="98" width="44" height="36" className="compact-plane-p2" /><rect x={spine.x - 58} y="90" width="104" height="56" className="compact-plane-frame" /><text x={spine.x - 30} y="121" textAnchor="middle" className="compact-plane-text">P1</text><text x={spine.x + 18} y="121" textAnchor="middle" className="compact-plane-text">P2</text><text x={spine.x - 6} y="160" textAnchor="middle" className="device-sublabel">{spine.label}</text></g>)}
        <path d="M 434 116 C 512 82, 636 82, 714 116" className="compact-vrf-link" /><text x="574" y="82" textAnchor="middle" className="compact-vrf-text">Spine 横联：{topology.cx8}×400G</text>
        <rect x="24" y="236" width={canvasWidth - 48} height="220" rx="12" className="pod-frame" /><text x="44" y="268" className="pod-label">POD 1</text><text x={canvasWidth - 44} y="268" textAnchor="end" className="device-sublabel">{topology.b300Servers} 台 / 8xCX8</text>
        {serverXs.flatMap((x, index) => [<path key={`direct-p1-${index}`} data-server-leaf-link="true" data-pod="1" d={`M ${x} 332 C ${x} 250, 382 188, 382 134`} className="compact-server-link" />, <path key={`direct-p2-${index}`} data-server-leaf-link="true" data-pod="1" d={`M ${x} 332 C ${x} 250, 730 188, 730 134`} className="compact-server-link" />])}
        {serverXs.map((x, index) => <CompactServer key={`direct-server-${serverLabels[index]}`} x={x - 33} y={332} label={String(serverLabels[index])} />)}
        <text x="44" y="430" className="device-sublabel">服务器 1~{topology.b300Servers}；每台 8 张 CX8</text><text x={canvasWidth - 44} y="430" textAnchor="end" className="device-sublabel">每台 Spine 下行 32 个接口到服务器（图中仅画代表链路）</text>
        <rect x="24" y="472" width={canvasWidth - 48} height="24" rx="6" className="compact-footer" /><text x="40" y="489" className="device-sublabel">蓝色连线为服务器到双 Spine 的代表链路；紫色细线为 Spine 横联</text><text x={canvasWidth - 40} y="489" textAnchor="end" className="device-sublabel">B300={topology.b300Servers} 台；CX8={topology.cx8}；POD=1；Leaf=0；Spine=2</text>
      </svg>
      <TopologySummary topology={topology} />
    </div>
  );
}

function TopologySummary({ topology }: { topology: ComputeTopologyModel }) {
  return <div className="topology-summary"><span>POD {topology.mode === "双Spine直连" ? 0 : topology.pods.length} 个</span><span>Leaf {topology.leaf} 台</span><span>Spine {topology.spine} 台</span><span>B300 {topology.b300Servers} 台 / CX8 {topology.cx8} 张</span></div>;
}

type CompactIndex = number | "gap";

function compactIndexes(count: number): CompactIndex[] {
  return count <= 4 ? Array.from({ length: count }, (_, index) => index) : [0, 1, 2, "gap", count - 1];
}

function compactLabels(count: number): CompactIndex[] {
  return count <= 2 ? Array.from({ length: count }, (_, index) => index + 1) : [1, "gap", count];
}

function compactCenters(start: number, width: number, count: number): number[] {
  if (count === 1) return [start + width / 2];
  return Array.from({ length: count }, (_, index) => start + index * (width / (count - 1)));
}

function CompactSpinePair({ x, y, label }: { x: number; y: number; label: string }) {
  return <g role="group" aria-label={label}>
    <path d={`M ${x + 20} ${y - 12} C ${x + 36} ${y - 26}, ${x + 58} ${y - 26}, ${x + 74} ${y - 12}`} className="compact-vrf-link" />
    <text x={x + 46} y={y - 31} textAnchor="middle" className="compact-vrf-text">P1/P2 互指</text>
    <rect x={x} y={y} width="44" height="36" className="compact-plane-p1" />
    <rect x={x + 48} y={y} width="44" height="36" className="compact-plane-p2" />
    <rect x={x - 6} y={y - 8} width="104" height="56" className="compact-plane-frame" />
    <text x={x + 22} y={y + 23} textAnchor="middle" className="compact-plane-text">P1</text>
    <text x={x + 70} y={y + 23} textAnchor="middle" className="compact-plane-text">P2</text>
    <text x={x + 46} y={y + 58} textAnchor="middle" className="device-sublabel">{label}</text>
  </g>;
}

function CompactServer({ x, y, label }: { x: number; y: number; label: string }) {
  const colors = ["#ff0f0f", "#ff7a1a", "#7c2dd6", "#f5cf00", "#1e90ff", "#38bdf8", "#67c23a", "#f9b4bd"];
  return <g role="group" aria-label={`B300-${label}`}>
    {colors.map((color, index) => <g key={color}><rect x={x + index * 8} y={y} width="7" height="28" fill={color} /><text x={x + index * 8 + 3.5} y={y + 18} textAnchor="middle" className="compact-nic-text">{index + 1}</text></g>)}
    <rect x={x - 4} y={y + 28} width="74" height="20" className="server-base" />
    <text x={x + 33} y={y + 42} textAnchor="middle" className="server-label">{label}</text>
  </g>;
}

function CompactVirtualTopology({ topology }: { topology: ComputeTopologyModel }) {
  const canvasW = 1220;
  const canvasH = 660;
  const podWidth = 260;
  const podGap = 16;
  const gapWidth = 42;
  const podIndexes = compactIndexes(topology.pods.length);
  const contentW = podIndexes.reduce<number>((sum, item, index) => sum + (item === "gap" ? gapWidth : podWidth) + (index ? podGap : 0), 0);
  const left = (canvasW - contentW) / 2;
  const spineLabels = topology.pods.length <= 2 ? compactLabels(topology.spine) : compactIndexes(topology.spine).map((item) => item === "gap" ? "gap" : item + 1);
  const slots = spineLabels.map((item) => item === "gap" ? 60 : 116);
  const slotsWidth = slots.reduce((sum, item) => sum + item, 0);
  let slotCursor = canvasW / 2 - slotsWidth / 2;
  const spineEntries = spineLabels.map((label, index) => { const x = slotCursor + slots[index] / 2; slotCursor += slots[index]; return { label, x }; });
  const pods: Array<{ index: number; x: number; start: number; end: number; actual: number; leaf: number }> = [];
  let cursor = left;
  podIndexes.forEach((item) => {
    if (item === "gap") { cursor += gapWidth + podGap; return; }
    const start = item * topology.serversPerPod + 1;
    const end = Math.min(topology.b300Servers, start + topology.serversPerPod - 1);
    pods.push({ index: item, x: cursor, start, end, actual: Math.max(0, end - start + 1), leaf: topology.pods[item] });
    cursor += podWidth + podGap;
  });
  const leafPairs = (pod: typeof pods[number]) => {
    if (pod.leaf === 1) return [{ label: 1, left: pod.x + podWidth / 2, right: pod.x + podWidth / 2, single: true }];
    const perPlane = Math.max(1, pod.leaf / 2);
    const labels = perPlane <= 2 ? Array.from({ length: perPlane }, (_, index) => index + 1) : [1, 2, perPlane];
    const centers = labels.length === 3 ? [pod.x + 44, pod.x + podWidth / 2, pod.x + podWidth - 44] : compactCenters(pod.x + podWidth / 2 - 56, 112, labels.length);
    return labels.map((label, index) => ({ label, left: centers[index] - 22, right: centers[index] + 22, single: false }));
  };
  return <div className="topology-scroll">
    <svg className="compute-topology compact-compute-topology" viewBox={`0 0 ${canvasW} ${canvasH}`} role="img" aria-label="计算网拓扑">
      <rect x="24" y="24" width={canvasW - 48} height="158" rx="12" className="compact-zone" />
      <text x="44" y="56" className="zone-heading">核心层 Spine</text><text x={canvasW - 44} y="56" textAnchor="end" className="zone-sub">虚拟双平面：每台 Spine 内 P1 与 P2 互指</text>
      {spineEntries.map((entry, index) => entry.label === "gap" ? <text key={`gap-${index}`} x={entry.x} y="136" textAnchor="middle" className="ellipsis-text">...</text> : <CompactSpinePair key={`spine-${entry.label}`} x={entry.x - 48} y={112} label={`Spine ${entry.label}`} />)}
      <rect x="24" y="222" width={canvasW - 48} height="126" rx="12" className="compact-zone" />
      <text x="44" y="254" className="zone-heading">接入层 Leaf</text><text x={canvasW - 44} y="254" textAnchor="end" className="zone-sub">共 {topology.leaf} 台 Leaf；按清单数量分配到各 POD</text>
      {pods.map((pod) => <g key={`leaf-access-${pod.index}`} role="group" aria-label={`POD ${pod.index + 1} · Leaf ${pod.leaf} 台`} />)}
      {pods.flatMap((pod) => leafPairs(pod).flatMap((pair) => pair.single ? [<g key={`p1-access-${pod.index}-${pair.label}`} role="group" aria-label={`POD ${pod.index + 1} P1 Leaf ${pair.label}`} />] : [<g key={`p1-access-${pod.index}-${pair.label}`} role="group" aria-label={`POD ${pod.index + 1} P1 Leaf ${pair.label}`} />, <g key={`p2-access-${pod.index}-${pair.label}`} role="group" aria-label={`POD ${pod.index + 1} P2 Leaf ${pair.label}`} />]))}
      {pods.flatMap((pod) => leafPairs(pod).map((pair) => <g key={`leaf-${pod.index}-${pair.label}`}><rect x={pair.left - 16} y="312" width="32" height="30" className="leaf-p1" />{!pair.single && <rect x={pair.right - 16} y="312" width="32" height="30" className="leaf-p2" />}<text x={pair.left} y="331" textAnchor="middle" className="compact-leaf-text">P1-L{pair.label}</text>{!pair.single && <text x={pair.right} y="331" textAnchor="middle" className="compact-leaf-text dark">P2-L{pair.label}</text>}</g>))}
      {spineEntries.filter((entry): entry is { label: number; x: number } => typeof entry.label === "number").flatMap((spine) => pods.flatMap((pod) => leafPairs(pod).flatMap((pair) => [<path key={`sl1-${spine.label}-${pod.index}-${pair.label}`} d={`M ${spine.x} 162 C ${spine.x} 220, ${pair.left} 228, ${pair.left} 312`} className="compact-link" />, <path key={`sl2-${spine.label}-${pod.index}-${pair.label}`} d={`M ${spine.x} 162 C ${spine.x} 220, ${pair.right} 228, ${pair.right} 312`} className="compact-link" />])))}
      {podIndexes.map((item, position) => {
        const x = left + podIndexes.slice(0, position).reduce<number>((sum, value, index) => sum + (value === "gap" ? gapWidth : podWidth) + (index ? podGap : 0), 0);
        if (item === "gap") return <g key={`pod-gap-${position}`}><rect x={x} y="404" width={gapWidth} height="170" rx="10" className="pod-frame" /><text x={x + gapWidth / 2} y="486" textAnchor="middle" className="ellipsis-text">...</text></g>;
        const pod = pods.find((entry) => entry.index === item)!;
        const labels = pod.actual <= 1 ? [pod.start] : pod.actual === 2 ? [pod.start, pod.end] : [pod.start, Math.min(pod.start + 1, pod.end), pod.end];
        const serverXs = compactCenters(pod.x + 58, podWidth - 116, labels.length);
        const pairs = leafPairs(pod);
        return <g key={`pod-${item}`} role="group" aria-label={`POD ${item + 1}：B300 ${pod.start}–${pod.end}，Leaf ${pod.leaf} 台`}><rect x={pod.x} y="404" width={podWidth} height="170" rx="10" className="pod-frame" /><text x={pod.x + 16} y="432" className="pod-label">POD {item + 1}</text><text x={pod.x + podWidth - 16} y="432" textAnchor="end" className="device-sublabel">{pod.actual} 台 / 8xCX8</text>{serverXs.map((x, serverIndex) => <g key={`server-${labels[serverIndex]}`}>{pairs.flatMap((pair) => [pair.left, pair.right].map((leafX, planeIndex) => <path key={`server-link-${pod.index}-${serverIndex}-${pair.label}-${planeIndex}`} data-server-leaf-link="true" data-pod={pod.index + 1} d={`M ${x - 33 + (pair.label - 1) * 8 + 3.5} 458 C ${x - 33 + (pair.label - 1) * 8 + 3.5} 414, ${leafX} 366, ${leafX} 342`} className="compact-server-link" />))}<CompactServer x={x - 33} y={458} label={String(labels[serverIndex])} /></g>)}<text x={pod.x + 16} y="540" className="device-sublabel">服务器 {pod.start}~{pod.end}；每台 8 张 CX8</text><text x={pod.x + 16} y="558" className="device-sublabel">本 POD Leaf {pod.leaf} 台；P1/P2 各 {pod.leaf / 2} 台</text></g>;
      })}
      <rect x="24" y="596" width={canvasW - 48} height="32" rx="6" className="compact-footer" /><text x="40" y="617" className="device-sublabel">蓝色连线示意 Spine 到代表 Leaf；服务器链路按 POD 内代表网卡展示</text><text x={canvasW - 40} y="617" textAnchor="end" className="device-sublabel">B300={topology.b300Servers} 台；POD={topology.pods.length}；Leaf={topology.leaf} 台；Spine={topology.spine} 台</text>
    </svg><TopologySummary topology={topology} />
  </div>;
}

function CompactPhysicalTopology({ topology }: { topology: ComputeTopologyModel }) {
  const canvasW = 1280;
  const canvasH = 720;
  const perPlane = topology.spine / 2;
  const podIndexes = compactIndexes(topology.pods.length);
  const podW = 260;
  const gapW = 42;
  const gap = 20;
  const contentW = podIndexes.reduce<number>((sum, item, index) => sum + (item === "gap" ? gapW : podW) + (index ? gap : 0), 0);
  const left = (canvasW - contentW) / 2;
  const spineLabels = [1, 2, "gap", perPlane] as CompactIndex[];
  const spineXs = [220, 340, 460, 530];
  const podX = (index: number) => left + podIndexes.slice(0, index).reduce<number>((sum, item, position) => sum + (item === "gap" ? gapW : podW) + (position ? gap : 0), 0);
  const pairs = (pod: number, x: number) => [1, 2, 8].map((label, index) => ({ label, left: x + [46, 130, 214][index] - 20, right: x + [46, 130, 214][index] + 20 }));
  return <div className="topology-scroll"><svg className="compute-topology compact-compute-topology" viewBox={`0 0 ${canvasW} ${canvasH}`} role="img" aria-label="计算网拓扑">
    <rect x="24" y="24" width={canvasW - 48} height="212" rx="12" className="compact-zone" /><text x="44" y="56" className="zone-heading">核心层 Spine</text><text x={canvasW - 44} y="56" textAnchor="end" className="zone-sub">物理双平面：P1 与 P2 各 {perPlane} 台 Spine；同号 Spine 之间保留逃生链路</text>
    <rect x="120" y="78" width="480" height="128" rx="10" className="compact-plane-frame" /><rect x="680" y="78" width="480" height="128" rx="10" className="compact-plane-frame" /><text x="138" y="102" className="device-sublabel">平面 1：P1-S1 ~ P1-S{perPlane}</text><text x="698" y="102" className="device-sublabel">平面 2：P2-S1 ~ P2-S{perPlane}</text>
    {spineLabels.map((label, index) => label === "gap" ? <text key={`p1-gap-${index}`} x={spineXs[index] + 265} y="136" textAnchor="middle" className="ellipsis-text">...</text> : <g key={`spine-${label}`}><path d={`M ${spineXs[index] + 29} 126 C ${spineXs[index] + 180} 82, ${spineXs[index] + 380} 82, ${spineXs[index] + 501} 126`} className="compact-vrf-link" /><rect x={spineXs[index] - 29} y="114" width="58" height="30" className="leaf-p1" /><rect x={spineXs[index] + 530 - 29} y="114" width="58" height="30" className="leaf-p2" /><text x={spineXs[index]} y="133" textAnchor="middle" className="compact-leaf-text">P1-S{label}</text><text x={spineXs[index] + 530} y="133" textAnchor="middle" className="compact-leaf-text dark">P2-S{label}</text></g>)}
    <rect x="24" y="270" width={canvasW - 48} height="126" rx="12" className="compact-zone" /><text x="44" y="302" className="zone-heading">接入层 Leaf</text><text x={canvasW - 44} y="302" textAnchor="end" className="zone-sub">共 {topology.leaf} 台 Leaf；P1 Leaf 上联 P1 Spine，P2 Leaf 上联 P2 Spine</text>
    {podIndexes.map((item, index) => { if (item === "gap") return <text key={`pod-gap-${index}`} x={podX(index) + gapW / 2} y="374" textAnchor="middle" className="ellipsis-text">...</text>; const x = podX(index); return <g key={`leaf-${item}`}>{pairs(item, x).map((pair) => <g key={pair.label}><rect x={pair.left - 16} y="354" width="32" height="30" className="leaf-p1" /><rect x={pair.right - 16} y="354" width="32" height="30" className="leaf-p2" /><text x={pair.left} y="373" textAnchor="middle" className="compact-leaf-text">P1-L{pair.label}</text><text x={pair.right} y="373" textAnchor="middle" className="compact-leaf-text dark">P2-L{pair.label}</text></g>)}</g>; })}
    {spineLabels.flatMap((label, index) => label === "gap" ? [] : podIndexes.flatMap((podItem, podIndex) => podItem === "gap" ? [] : pairs(podItem, podX(podIndex)).flatMap((pair) => [<path key={`physical-p1-${label}-${podItem}-${pair.label}`} d={`M ${spineXs[index]} 144 C ${spineXs[index]} 250, ${pair.left} 300, ${pair.left} 354`} className="compact-link" />, <path key={`physical-p2-${label}-${podItem}-${pair.label}`} d={`M ${spineXs[index] + 530} 144 C ${spineXs[index] + 530} 250, ${pair.right} 300, ${pair.right} 354`} className="compact-link" />]))) }
    {podIndexes.map((item, index) => { const x = podX(index); if (item === "gap") return <g key={`pod-box-gap-${index}`}><rect x={x} y="462" width={gapW} height="170" className="pod-frame" /></g>; const start = item * topology.serversPerPod + 1; const end = Math.min(topology.b300Servers, start + topology.serversPerPod - 1); const serverCount = end - start + 1; const labels = serverCount === 1 ? [start] : serverCount === 2 ? [start, end] : [start, start + 1, end]; const centers = compactCenters(x + 58, podW - 116, labels.length); return <g key={`pod-${item}`} role="group" aria-label={`POD ${item + 1}：B300 ${start}–${end}，Leaf ${topology.pods[item]} 台`}><rect x={x} y="462" width={podW} height="170" rx="10" className="pod-frame" /><text x={x + 16} y="490" className="pod-label">POD {item + 1}</text><text x={x + podW - 16} y="490" textAnchor="end" className="device-sublabel">{serverCount} 台 / 8xCX8</text>{centers.flatMap((center, serverIndex) => pairs(item, x).flatMap((pair) => [pair.left, pair.right].map((leafX, planeIndex) => <path key={`server-link-${item}-${serverIndex}-${pair.label}-${planeIndex}`} data-server-leaf-link="true" data-pod={item + 1} d={`M ${center - 33 + (pair.label - 1) * 8 + 3.5} 516 C ${center - 33 + (pair.label - 1) * 8 + 3.5} 470, ${leafX} 422, ${leafX} 384`} className="compact-server-link" />)))}{centers.map((center, serverIndex) => <CompactServer key={labels[serverIndex]} x={center - 33} y={516} label={String(labels[serverIndex])} />)}<text x={x + 16} y="598" className="device-sublabel">服务器 {start}~{end}；每台 8 张 CX8</text><text x={x + 16} y="616" className="device-sublabel">本 POD Leaf {topology.pods[item]} 台；P1/P2 各 {topology.pods[item] / 2} 台</text></g>; })}
    <rect x="24" y="654" width={canvasW - 48} height="32" rx="6" className="compact-footer" /><text x="40" y="675" className="device-sublabel">蓝色线表示同平面代表链路；紫色细线表示同号 P1/P2 Spine 间 8 条逃生链路</text><text x={canvasW - 40} y="675" textAnchor="end" className="device-sublabel">B300={topology.b300Servers} 台；POD={topology.pods.length}；Leaf={topology.leaf} 台；Spine={topology.spine} 台</text>
  </svg><TopologySummary topology={topology} /><div className="topology-legend"><span>图中仅展示代表设备，数量以摘要为准</span></div></div>;
}

export function ComputeTopology({ topology }: { topology: ComputeTopologyModel }) {
  if (!topology.supported) return <WarningTopology b300Servers={topology.b300Servers} maximumServers={topology.maximumServers} />;
  if (topology.mode === "双Spine直连") return <DirectTopology topology={topology} />;
  if (topology.mode === "虚拟双平面") return <CompactVirtualTopology topology={topology} />;
  if (topology.mode === "物理双平面") return <CompactPhysicalTopology topology={topology} />;

  const visiblePods = visibleIndexes(topology.pods.length, 5);
  const canvasWidth = Math.max(1200, POD_START_X * 2 + visiblePods.reduce<number>((width, item) => width + (item === "ellipsis" ? 100 : POD_WIDTH), 0) + Math.max(0, visiblePods.length - 1) * POD_GAP);
  const spineIndexes = visibleIndexes(topology.spine, 4);

  return (
    <div className="topology-scroll">
      <svg className="compute-topology detailed-topology" viewBox={`0 0 ${canvasWidth} ${CANVAS_HEIGHT}`} role="img" aria-label="计算网拓扑">
        <rect x="40" y="30" width={canvasWidth - 80} height="200" rx="12" className="zone zone-compute" />
        <rect x="40" y="30" width={canvasWidth - 80} height="62" rx="12" fill="#4d7f2c" />
        <text className="zone-heading-white" x="68" y="58">{`核心层（Spine）- ${topology.mode} [${topology.spine} 台]`}</text>
        <text className="zone-sub-white" x="68" y="80">Spine 与 Leaf 采用代表设备和曲线链路表达，真实数量以 POD 说明为准</text>
        {spineIndexes.map((item, index) => {
          const x = 120 + index * ((canvasWidth - 240) / Math.max(spineIndexes.length - 1, 1));
          if (item === "ellipsis") return <g key={`spine-gap-${index}`}><text x={x} y="170" textAnchor="middle" className="ellipsis-text">···</text><text x={x} y="192" textAnchor="middle" className="device-sublabel">省略 {topology.spine - 3} 台</text></g>;
          return <DevicePanel key={`spine-${item}`} x={x - 48} y={148} label={`P${item % 2 === 0 ? 1 : 2} Spine ${item + 1}`} color="#7aa05b" />;
        })}
        <rect x="40" y="270" width={canvasWidth - 80} height="190" rx="12" className="zone zone-leaf" />
        <text x="68" y="302" className="zone-heading">接入层（Leaf）- POD 双平面</text>
        <text x="68" y="324" className="zone-sub">红色 P1 与黄色 P2 分别代表两平面 Leaf；仅展示首、次、末代表设备</text>
        <line x1="48" y1="296" x2="48" y2="430" className="zone-accent accent-leaf" />
        {visiblePods.map((podItem, podPosition) => {
          const podX = POD_START_X + visiblePods.slice(0, podPosition).reduce<number>((x, item) => x + (item === "ellipsis" ? 100 : POD_WIDTH) + POD_GAP, 0);
          if (podItem === "ellipsis") return <g key={`pod-gap-${podPosition}`}><text x={podX + 50} y="385" textAnchor="middle" className="ellipsis-text">···</text><text x={podX + 50} y="408" textAnchor="middle" className="device-sublabel">省略 POD</text></g>;
          const leafCount = topology.pods[podItem];
          const leafIndexes = visibleIndexes(Math.max(1, leafCount / 2), 3);
          const range = podRange(topology.b300Servers, podItem, topology.serversPerPod);
          return <g key={`leaf-pod-${podItem}`} role="group" aria-label={`POD ${podItem + 1} · Leaf ${leafCount} 台`}>
            <g>
              <text x={podX + 18} y="354" className="pod-label">POD {podItem + 1}</text>
              {leafIndexes.map((leafItem, index) => {
                const leafX = podX + 70 + index * 150;
                if (leafItem === "ellipsis") return <g key={`leaf-gap-${index}`}><text x={leafX + 40} y="394" textAnchor="middle" className="ellipsis-text">···</text><text x={leafX + 40} y="417" textAnchor="middle" className="device-sublabel">省略 Leaf</text></g>;
                return <g key={`leaf-${leafItem}`}><LeafPair x={leafX} y={374} index={leafItem + 1} podNumber={podItem + 1} /><path d={`M ${podX + 118} 220 C ${podX + 118} 280, ${leafX + 22} 330, ${leafX + 22} 374`} className="compute-link" /><path d={`M ${podX + 160} 220 C ${podX + 160} 280, ${leafX + 72} 330, ${leafX + 72} 374`} className="compute-link" /></g>;
              })}
            </g>
          </g>;
        })}
        <line x1="48" y1="548" x2="48" y2="720" className="zone-accent accent-pod" />
        {visiblePods.map((podItem, podPosition) => {
          const podX = POD_START_X + visiblePods.slice(0, podPosition).reduce<number>((x, item) => x + (item === "ellipsis" ? 100 : POD_WIDTH) + POD_GAP, 0);
          if (podItem === "ellipsis") return <g key={`server-gap-${podPosition}`}><rect x={podX} y="540" width="100" height="190" rx="10" className="pod-frame" /><text x={podX + 50} y="630" textAnchor="middle" className="ellipsis-text">···</text></g>;
          const range = podRange(topology.b300Servers, podItem, topology.serversPerPod);
          const leafCount = topology.pods[podItem];
          const serverIndexes = visibleIndexes(range.serverCount, 3);
          return <g key={`server-pod-${podItem}`} role="group" aria-label={`POD ${podItem + 1}：B300 ${range.start}–${range.end}，Leaf ${leafCount} 台`}>
            <rect x={podX} y="540" width={POD_WIDTH} height="190" rx="10" className="pod-frame" />
            <text x={podX + 24} y="570" className="pod-label">POD {podItem + 1}</text>
            <text x={podX + 24} y="592" className="zone-sub">B300 {range.start}–{range.end} · {range.serverCount} 台 · Leaf {leafCount} 台</text>
            {serverIndexes.map((serverItem, index) => {
              const serverX = podX + 52 + index * 150;
              if (serverItem === "ellipsis") return <text key={`server-gap-${index}`} x={serverX + 40} y="660" textAnchor="middle" className="ellipsis-text">···</text>;
              const serverNumber = range.start + serverItem;
              return <g key={`server-${serverItem}`}><ServerPanel x={serverX} y={632} label={`B300-${serverNumber}`} /><path d={`M ${serverX + 46} 632 C ${serverX + 46} 570, ${podX + 118} 500, ${podX + 118} 402`} className="compute-link" /></g>;
            })}
          </g>;
        })}
      </svg>
      <TopologySummary topology={topology} />
      <div className="topology-legend"><span>红色 P1 / 黄色 P2 为双平面 Leaf；曲线为代表链路</span><span>图中仅展示代表设备，数量以摘要为准</span></div>
    </div>
  );
}
