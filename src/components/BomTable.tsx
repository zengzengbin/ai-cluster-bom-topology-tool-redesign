import type { BomItem } from "../domain/types";

export function BomTable({ items, emptyText = "未配置存储网" }: { items: BomItem[]; emptyText?: string }) {
  if (items.length === 0) {
    return <p className="empty-state">{emptyText}</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>网络</th><th>序号</th><th>产品名称</th><th>型号</th><th>描述</th><th>数量</th><th>计算依据</th></tr></thead>
        <tbody>
          {items.map((item) => <tr key={`${item.sequence}-${item.model}`}><td>{item.network}</td><td>{item.sequence}</td><td>{item.productName}</td><td>{item.model}</td><td>{item.description}</td><td>{item.quantity}</td><td>{item.calculation}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}
