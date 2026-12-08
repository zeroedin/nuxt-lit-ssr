<script setup lang="ts">
const route = useRoute();

const sections = [
  { href: '/resources', label: 'Documentation' },
  { href: '/resources/video', label: 'Video' },
  { href: '/resources/podcast', label: 'Podcast' },
];
</script>

<template>
  <rh-subnav>
    <rh-navigation-link
      v-for="section in sections"
      :key="section.href"
      :current-page="route.path === section.href || undefined"
    >
      <NuxtLink :to="section.href">{{ section.label }}</NuxtLink>
    </rh-navigation-link>
  </rh-subnav>
</template>
