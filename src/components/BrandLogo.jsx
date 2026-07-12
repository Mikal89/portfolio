export default function BrandLogo({ brand }) {
  return (
    <span className={`brand-logo brand-${brand.tone}`}>
      <span className="brand-symbol">{brand.symbol}</span>
      <span>
        {brand.name}
        <small>{brand.label}</small>
      </span>
    </span>
  );
}
