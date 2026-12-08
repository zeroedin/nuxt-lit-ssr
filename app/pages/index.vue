<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { getDashboardStats } from '~/data/api';
import type { ActivityItem } from '~/lib/types';

const { data } = await useAsyncData('dashboard', () => getDashboardStats());
const stats = data.value!.stats;
const activity = data.value!.activity;

const lateActivity = ref<ActivityItem[] | null>(null);

onMounted(() => {
  setTimeout(() => {
    lateActivity.value = activity;
  }, 2000);
});

const activityColor: Record<ActivityItem['type'], string> = {
  order: 'blue',
  product: 'green',
  user: 'purple',
  system: 'teal',
};

function byType(type: ActivityItem['type']) {
  return activity.filter((item) => item.type === type).length;
}
</script>

<template>
  <div class="page-grid">
    <div class="page-header">
      <h1>Dashboard</h1>
    </div>

    <div class="dashboard-stats">
      <rh-tile compact>
        <rh-icon slot="icon" set="standard" icon="box" />
        <NuxtLink slot="headline" to="/products">{{ stats.totalProducts }} Products</NuxtLink>
        <p>in catalog</p>
      </rh-tile>
      <rh-tile compact>
        <rh-icon slot="icon" set="standard" icon="cart" />
        <NuxtLink slot="headline" to="/orders">{{ stats.ordersThisMonth }} Orders</NuxtLink>
        <p>this month</p>
      </rh-tile>
      <rh-tile compact>
        <rh-icon slot="icon" set="standard" icon="credit-card" />
        <NuxtLink slot="headline" to="/orders">${{ stats.revenue.toLocaleString() }}</NuxtLink>
        <p>revenue this month</p>
      </rh-tile>
      <rh-tile compact>
        <rh-icon slot="icon" set="standard" icon="user" />
        <NuxtLink slot="headline" to="/users">{{ stats.activeUsers }} Users</NuxtLink>
        <p>active accounts</p>
      </rh-tile>
    </div>

    <rh-card>
      <h3 slot="header">Recent Activity</h3>
      <rh-table v-if="lateActivity">
        <table>
          <thead>
            <tr>
              <th scope="col" data-label="Type">Type</th>
              <th scope="col" data-label="Description">Description</th>
              <th scope="col" data-label="Time">Time</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, i) in lateActivity" :key="i">
              <td data-label="Type">
                <rh-tag :color="activityColor[item.type]">{{ item.type }}</rh-tag>
              </td>
              <td data-label="Description">{{ item.description }}</td>
              <td data-label="Time">
                <rh-timestamp :date="item.timestamp" date-format="medium" time-format="short" />
              </td>
            </tr>
          </tbody>
        </table>
      </rh-table>
      <div v-else style="display: flex; justify-content: center; padding: 48px 0">
        <rh-spinner size="lg" />
      </div>
      <rh-cta slot="footer" href="/orders">View all orders</rh-cta>
    </rh-card>

    <div class="dashboard-summary">
      <rh-card>
        <h3 slot="header">Quick Actions</h3>
        <div style="display: flex; flex-direction: column; gap: 16px">
          <rh-cta variant="primary" href="/products">Browse Products</rh-cta>
          <rh-cta variant="secondary" href="/orders">View Orders</rh-cta>
          <rh-cta variant="secondary" href="/settings">Manage Settings</rh-cta>
        </div>
      </rh-card>

      <rh-card>
        <h3 slot="header">Activity by Type</h3>
        <div style="display: flex; flex-direction: column; gap: 12px">
          <div
            v-for="type in (['order', 'product', 'user', 'system'] as const)"
            :key="type"
            style="display: flex; align-items: center; justify-content: space-between"
          >
            <span style="text-transform: capitalize">{{ type }}</span>
            <rh-badge :number="byType(type)" />
          </div>
        </div>
      </rh-card>

      <rh-card>
        <h3 slot="header">System Status</h3>
        <div style="display: flex; flex-direction: column; gap: 12px">
          <div
            v-for="service in ['API Gateway', 'Container Registry', 'Automation Hub', 'SSO Provider']"
            :key="service"
            style="display: flex; align-items: center; justify-content: space-between"
          >
            <span>{{ service }}</span>
            <span
              style="
                display: flex;
                align-items: center;
                gap: 6px;
                color: var(--rh-color-status-success);
              "
            >
              <rh-icon
                set="ui"
                icon="check-circle-fill"
                style="color: var(--rh-color-status-success)"
              />
              Operational
            </span>
          </div>
        </div>
      </rh-card>
    </div>
  </div>
</template>
