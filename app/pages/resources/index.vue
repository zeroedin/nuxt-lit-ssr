<template>
  <div style="display: flex; flex-direction: column; gap: 24px">
    <rh-card>
      <h3 slot="header">Getting Started Guide</h3>
      <div style="display: flex; flex-direction: column; gap: 12px">
        <!-- `rh-readtime` reads its light DOM text in connectedCallback and uses
             `%t` as the minutes placeholder. The patched nuxt-ssr-lit server
             wrapper passes static light DOM text to the SSR element instance,
             so the server output already reads "6 min read". -->
        <rh-readtime :word-count="1200">%t min read</rh-readtime>
        <p>
          Learn how to set up your Product Hub environment, configure your first
          products, and start managing orders. This guide covers installation,
          authentication, and basic configuration.
        </p>
        <rh-blockquote>
          Product Hub integrates seamlessly with existing Red Hat infrastructure,
          reducing setup time by up to 60%.
          <span slot="author">Platform Engineering Team</span>
        </rh-blockquote>
      </div>
      <rh-cta slot="footer" href="#">Read the full guide</rh-cta>
    </rh-card>

    <rh-card>
      <h3 slot="header">API Reference</h3>
      <p>
        Complete API documentation for integrating Product Hub with your existing
        tools and workflows. Includes authentication, rate limits, and endpoint
        specifications.
      </p>
      <rh-cta slot="footer" href="#">View API docs</rh-cta>
    </rh-card>

    <rh-card>
      <h3 slot="header">Best Practices</h3>
      <p>
        Recommended patterns for organizing products, managing orders at scale,
        and setting up notifications for your team.
      </p>
      <rh-cta slot="footer" href="#">Explore best practices</rh-cta>
    </rh-card>
  </div>
</template>
