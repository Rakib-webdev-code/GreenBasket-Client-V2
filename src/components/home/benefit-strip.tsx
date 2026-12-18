import { Icon } from "@/components/ui/icon";

export function BenefitStrip() {
  return (
    <section className="benefit-strip">
      <div className="site-container benefit-grid">
        <div className="benefit-item"><span className="benefit-icon"><Icon name="truck" /></span><div><strong>Fast delivery</strong><small>At your doorstep</small></div></div>
        <div className="benefit-item"><span className="benefit-icon"><Icon name="leaf" /></span><div><strong>100% fresh</strong><small>Quality you can trust</small></div></div>
        <div className="benefit-item"><span className="benefit-icon"><Icon name="shield" /></span><div><strong>Secure payment</strong><small>Safe checkout always</small></div></div>
        <div className="benefit-item"><span className="benefit-icon"><Icon name="clock" /></span><div><strong>Easy returns</strong><small>Hassle-free support</small></div></div>
      </div>
    </section>
  );
}