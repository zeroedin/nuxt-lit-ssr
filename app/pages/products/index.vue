<script setup lang="ts">
import { computed, ref } from 'vue';
import { getProducts } from '~/data/api';

const { data } = await useAsyncData('products', () => getProducts());
const products = data.value!;

const selectedCategories = ref<Set<string>>(new Set());

const categories = computed(() => Array.from(new Set(products.map((p) => p.category))).sort());

const filtered = computed(() => {
  if (selectedCategories.value.size === 0) return products;
  return products.filter((p) => selectedCategories.value.has(p.category));
});

function toggleCategory(category: string) {
  const next = new Set(selectedCategories.value);
  if (next.has(category)) next.delete(category);
  else next.add(category);
  selectedCategories.value = next;
}
</script>

<template>
  <div class="page-grid">
    <div class="page-header">
      <h1 style="display: flex; align-items: center; gap: 12px; line-height: 0">
        Products <rh-badge :number="filtered.length" />
      </h1>
    </div>

    <div class="filter-bar">
      <rh-chip-group>
        <rh-chip
          v-for="cat in categories"
          :key="cat"
          :checked="selectedCategories.has(cat) || undefined"
          @change="toggleCategory(cat)"
        >
          {{ cat }}
        </rh-chip>
      </rh-chip-group>
    </div>

    <div class="product-grid">
      <rh-card v-for="product in filtered" :key="product.id">
        <h3 slot="header">{{ product.name }}</h3>
        <div style="display: flex; flex-direction: column; gap: 12px">
          <p>{{ product.description }}</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap">
            <rh-tag>{{ product.category }}</rh-tag>
            <rh-tag v-if="!product.inStock" color="red">Out of Stock</rh-tag>
          </div>
          <strong style="font-size: 1.25rem">
            {{ product.price === 0 ? 'Free' : `$${product.price.toLocaleString()}` }}
          </strong>
        </div>
        <div slot="footer" style="display: flex; gap: 8px">
          <rh-cta variant="primary" :href="`/products/${product.id}`">View Details</rh-cta>
        </div>
      </rh-card>
    </div>

    <p
      v-if="filtered.length === 0"
      style="text-align: center; padding: 48px 0; color: var(--rh-color-text-secondary, #666)"
    >
      No products found matching the selected filters.
    </p>
  </div>
</template>
