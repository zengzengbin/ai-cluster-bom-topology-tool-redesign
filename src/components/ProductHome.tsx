import type { ComputeProduct } from "../domain/types";

interface ProductHomeProps {
  onSelect: (product: ComputeProduct) => void;
}

const products: Array<{ id: ComputeProduct; title: string; model: string; scale: string; description: string }> = [
  { id: "th5t", title: "TH5T", model: "64口 400G", scale: "最高 224 台 B300", description: "适用于中小规模集群的计算网配置。" },
  { id: "th5", title: "TH5", model: "128口 400G", scale: "最高 960 台 B300", description: "适用于大规模集群的高密度计算网配置。" }
];

export function ProductHome({ onSelect }: ProductHomeProps) {
  return (
    <main className="product-home">
      <div className="home-orb orb-one" /><div className="home-orb orb-two" /><div className="home-orb orb-three" /><div className="home-orb orb-four" />
      <section className="home-content" aria-label="计算网产品选择">
        <p className="home-eyebrow">AI CLUSTER CONFIGURATOR</p>
        <h1>智算配置工具</h1>
        <p className="home-intro">选择计算网产品，进入离线配置工作台。</p>
        <div className="product-grid">
          {products.map((product) => (
            <button key={product.id} className="product-card" type="button" onClick={() => onSelect(product.id)}>
              <span className="product-card-glow" /><span className="product-card-title">{product.title}</span><strong>{product.model}</strong><span>{product.scale}</span><small>{product.description}</small><span className="product-card-action">进入工作台 <b>→</b></span>
            </button>
          ))}
        </div>
        <div className="home-notices">
          <p><strong>限制说明：</strong>本工具只适用于 B300 智算组网计算，支持TH5T与TH5两组设备选择，即 GPU 最大规模不能超过 960 台。</p>
          <p><strong>免责声明：</strong>本工具仅供参考，生成结果可能存在误差。正式对外输出前请自行复核确认；因直接采信本工具结果造成的相关损失，由使用方自行承担。</p>
        </div>
      </section>
    </main>
  );
}
