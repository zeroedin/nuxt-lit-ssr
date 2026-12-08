<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { getOrders } from '~/data/api';
import type { Order } from '~/lib/types';

const { data } = await useAsyncData('orders', () => getOrders());
const orders = data.value!;

const route = useRoute();
const showAlert = ref(false);

const statusColor: Record<Order['status'], string> = {
  pending: 'yellow',
  processing: 'blue',
  shipped: 'orange',
  delivered: 'green',
};

const PAGE_SIZE = 15;

const totalPages = computed(() => Math.ceil(orders.length / PAGE_SIZE));
const currentPage = computed(() =>
  Math.max(1, Math.min(totalPages.value, Number(route.query.page) || 1)),
);
const paginatedOrders = computed(() =>
  orders.slice((currentPage.value - 1) * PAGE_SIZE, currentPage.value * PAGE_SIZE),
);

function byStatus(status: Order['status']) {
  return orders.filter((o) => o.status === status).length;
}

const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

function pageOrdinal(page: number) {
  if (page === currentPage.value - 1) return 'previous';
  if (page === currentPage.value) return 'current';
  if (page === currentPage.value + 1) return 'next';
  return undefined;
}

// rh-menu-dropdown emits a `select` event on the document. When "View Details"
// was chosen, open the corresponding dialog imperatively.
function onSelect(event: Event) {
  const menu = (event.target as HTMLElement)?.closest?.('rh-menu-dropdown');
  if (!menu?.getAttribute('data-order-id')) return;
  const orderId = menu.getAttribute('data-order-id')!;
  queueMicrotask(() => {
    const selected = menu.querySelector('rh-menu-item[tabindex="0"]');
    if (selected?.getAttribute('data-value') === 'view') {
      const dialog = document.getElementById(`dialog-${orderId}`) as
        | (HTMLElement & { showModal?: () => void })
        | null;
      dialog?.showModal?.();
    }
  });
}

onMounted(() => document.addEventListener('select', onSelect, true));
onBeforeUnmount(() => document.removeEventListener('select', onSelect, true));
</script>

<template>
  <div class="page-grid">
    <div class="page-header">
      <h1>Orders</h1>
      <rh-button variant="secondary" @click="showAlert = true">Export Report</rh-button>
    </div>

    <rh-alert
      v-if="showAlert"
      variant="inline"
      state="success"
      dismissable
      @close="showAlert = false"
    >
      <h4 slot="header">Export initiated</h4>
      <p>Your order report is being generated and will be emailed to you shortly.</p>
    </rh-alert>

    <div class="stats-row">
      <rh-card>
        <rh-stat>
          <span slot="title">Total</span>
          <span slot="statistic">{{ orders.length }}</span>
        </rh-stat>
      </rh-card>
      <rh-card>
        <rh-stat>
          <span slot="title">Pending</span>
          <span slot="statistic">{{ byStatus('pending') }}</span>
        </rh-stat>
      </rh-card>
      <rh-card>
        <rh-stat>
          <span slot="title">Shipped</span>
          <span slot="statistic">{{ byStatus('shipped') }}</span>
        </rh-stat>
      </rh-card>
      <rh-card>
        <rh-stat>
          <span slot="title">Revenue</span>
          <span slot="statistic">${{ totalRevenue.toLocaleString() }}</span>
        </rh-stat>
      </rh-card>
    </div>

    <rh-table>
      <table>
        <thead>
          <tr>
            <th scope="col" data-label="Order ID">Order ID</th>
            <th scope="col" data-label="Customer">Customer</th>
            <th scope="col" data-label="Product">Product</th>
            <th scope="col" data-label="Date">Date</th>
            <th scope="col" data-label="Status">Status</th>
            <th scope="col" data-label="Total">Total</th>
            <th scope="col" data-label="Actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in paginatedOrders" :key="order.id">
            <td data-label="Order ID"><strong>{{ order.id }}</strong></td>
            <td data-label="Customer">{{ order.customerName }}</td>
            <td data-label="Product">{{ order.productName }}</td>
            <td data-label="Date">
              <rh-timestamp :date="order.date" date-format="medium" />
            </td>
            <td data-label="Status">
              <rh-tag :color="statusColor[order.status]">{{ order.status }}</rh-tag>
            </td>
            <td data-label="Total">
              {{ order.total === 0 ? 'Free' : `$${order.total.toLocaleString()}` }}
            </td>
            <td data-label="Actions">
              <rh-menu-dropdown
                :accessible-label="`Actions for ${order.id}`"
                layout="compact"
                :data-order-id="order.id"
              >
                <span slot="toggle-label">Actions</span>
                <rh-menu>
                  <rh-menu-item data-value="view">View Details</rh-menu-item>
                  <rh-menu-item data-value="export">Export</rh-menu-item>
                  <rh-menu-item data-value="cancel" :disabled="order.status === 'delivered'">
                    Cancel
                  </rh-menu-item>
                </rh-menu>
              </rh-menu-dropdown>
            </td>
          </tr>
        </tbody>
      </table>
    </rh-table>

    <rh-pagination :key="currentPage">
      <ol>
        <li
          v-for="page in totalPages"
          :key="page"
          :data-page="pageOrdinal(page)"
        >
          <a :href="`?page=${page}`" :aria-current="page === currentPage ? 'page' : undefined">
            {{ page }}
          </a>
        </li>
      </ol>
    </rh-pagination>

    <rh-dialog
      v-for="order in paginatedOrders"
      :key="order.id"
      :id="`dialog-${order.id}`"
      variant="medium"
      style="display: contents"
    >
      <h2 slot="header">Order {{ order.id }}</h2>
      <div style="display: flex; flex-direction: column; gap: 16px">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
          <div>
            <strong>Customer</strong>
            <p>{{ order.customerName }}</p>
          </div>
          <div>
            <strong>Product</strong>
            <p>{{ order.productName }}</p>
          </div>
          <div>
            <strong>Date</strong>
            <p><rh-timestamp :date="order.date" date-format="long" /></p>
          </div>
          <div>
            <strong>Total</strong>
            <p>{{ order.total === 0 ? 'Free' : `$${order.total.toLocaleString()}` }}</p>
          </div>
        </div>

        <h3>Fulfillment Progress</h3>
        <rh-progress-stepper>
          <rh-progress-step
            v-for="(step, i) in order.fulfillmentSteps"
            :key="i"
            :state="
              step.status === 'done'
                ? 'complete'
                : step.status === 'active'
                  ? 'active'
                  : 'inactive'
            "
          >
            {{ step.label }}
            <span v-if="step.date" slot="description">
              <rh-timestamp :date="step.date" date-format="medium" />
            </span>
          </rh-progress-step>
        </rh-progress-stepper>
      </div>
    </rh-dialog>
  </div>
</template>
