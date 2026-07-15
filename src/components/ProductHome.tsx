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
      </section>
    </main>
  );
}
