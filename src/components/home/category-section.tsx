"use client";

import { CategoryImage } from "./category-image";
import { Icon } from "@/components/ui/icon";
import { categories } from "./home-data";

interface CategorySectionProps {
  onCategorySelect: (category: string) => void;
}

export function CategorySection({ onCategorySelect }: CategorySectionProps) {
  return (
    <section className="section site-container" id="categories">
      <div className="section-heading">
        <div><span className="eyebrow">WHAT ARE YOU LOOKING FOR?</span><h2>Shop by <span>category</span></h2><p>Everything fresh, all in one place.</p></div>
        <a href="#products" className="text-link">Explore all categories <Icon name="arrow" size={17} /></a>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <button
            className="category-card"
            key={category.name}
            onClick={() => {
              onCategorySelect(category.name);
              document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <span className="category-illustration" style={{ backgroundColor: category.color }}>
              <CategoryImage name={category.name} />
            </span>
            <strong>{category.name}</strong>
            <small>{category.count}</small>
            <span className="category-arrow"><Icon name="arrow" size={16} /></span>
          </button>
        ))}
      </div>
    </section>
  );
}