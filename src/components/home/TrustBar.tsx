const ITEMS = [
  { title: "UK's Best Lifting Equipment Supplier", subtitle: "Trusted across the UK" },
  { title: "Fast UK Delivery", subtitle: "Nationwide" },
  { title: "Certified Products", subtitle: "Safety assured" },
  { title: "Expert Support", subtitle: "Always here" },
];

export function TrustBar() {
  return (
    <section className="border-b border-navy-border/10 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
        {ITEMS.map((item) => (
          <div key={item.title} className="text-center md:text-left">
            <p className="text-sm font-semibold text-navy">{item.title}</p>
            <p className="text-xs text-graphite-muted">{item.subtitle}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
