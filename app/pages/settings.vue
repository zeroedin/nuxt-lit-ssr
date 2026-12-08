<script setup lang="ts">
import { ref } from 'vue';
import { getUserProfile } from '~/data/api';

const { data } = await useAsyncData('user-profile', () => getUserProfile());
const profile = data.value!;

const emailNotif = ref(profile.preferences.emailNotifications);
const smsNotif = ref(profile.preferences.smsNotifications);
const pushNotif = ref(profile.preferences.pushNotifications);
const showDialog = ref(false);
const showSuccess = ref(false);

function reset() {
  emailNotif.value = profile.preferences.emailNotifications;
  smsNotif.value = profile.preferences.smsNotifications;
  pushNotif.value = profile.preferences.pushNotifications;
}

function handleSave() {
  showDialog.value = false;
  showSuccess.value = true;
  setTimeout(() => {
    showSuccess.value = false;
  }, 3000);
}
</script>

<template>
  <div class="page-grid">
    <div class="page-header">
      <h1>Settings</h1>
    </div>

    <rh-alert
      v-if="showSuccess"
      variant="inline"
      state="success"
      dismissable
      @close="showSuccess = false"
    >
      <h4 slot="header">Settings saved</h4>
      <p>Your preferences have been updated successfully.</p>
    </rh-alert>

    <div
      style="
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: var(--rh-space-xl, 24px);
        width: 100%;
      "
    >
      <rh-card>
        <h3 slot="header">Profile</h3>
        <div style="display: flex; flex-direction: column; gap: 16px">
          <rh-avatar :name="profile.name">
            {{ profile.name }}
            <span slot="subtitle">{{ profile.role }}</span>
          </rh-avatar>
          <div
            style="display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; font-size: 0.9rem"
          >
            <strong>Email</strong>
            <span>{{ profile.email }}</span>
            <strong>Member since</strong>
            <rh-timestamp :date="profile.joinDate" date-format="long" />
            <strong>Timezone</strong>
            <span>{{ profile.preferences.timezone.replace('_', ' ').split('/').pop() }}</span>
          </div>
          <rh-button variant="tertiary">Edit Profile</rh-button>
        </div>
      </rh-card>

      <rh-card>
        <h3 slot="header">Notifications</h3>
        <div style="display: flex; flex-direction: column; gap: 16px">
          <div style="display: flex; align-items: center; justify-content: space-between">
            <div>
              <strong>Email notifications</strong>
              <p style="color: var(--rh-color-text-secondary, #666); font-size: 0.9rem">
                Receive order updates and product alerts via email
              </p>
            </div>
            <rh-switch
              :checked="emailNotif || undefined"
              accessible-label="Email notifications"
              @change="emailNotif = !emailNotif"
            />
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between">
            <div>
              <strong>SMS notifications</strong>
              <p style="color: var(--rh-color-text-secondary, #666); font-size: 0.9rem">
                Receive critical alerts via text message
              </p>
            </div>
            <rh-switch
              :checked="smsNotif || undefined"
              accessible-label="SMS notifications"
              @change="smsNotif = !smsNotif"
            />
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between">
            <div>
              <strong>Push notifications</strong>
              <p style="color: var(--rh-color-text-secondary, #666); font-size: 0.9rem">
                Browser push notifications for real-time updates
              </p>
            </div>
            <rh-switch
              :checked="pushNotif || undefined"
              accessible-label="Push notifications"
              @change="pushNotif = !pushNotif"
            />
          </div>
        </div>
      </rh-card>

      <rh-card>
        <h3 slot="header">Locale</h3>
        <div style="display: flex; flex-direction: column; gap: 16px">
          <div>
            <strong>Language</strong>
            <rh-select accessible-label="Language" :value="profile.preferences.language">
              <rh-option value="en-US">English (US)</rh-option>
              <rh-option value="en-GB">English (UK)</rh-option>
              <rh-option value="es">Español</rh-option>
              <rh-option value="fr">Français</rh-option>
              <rh-option value="de">Deutsch</rh-option>
              <rh-option value="ja">日本語</rh-option>
            </rh-select>
          </div>
          <div>
            <strong>Timezone</strong>
            <rh-select accessible-label="Timezone" :value="profile.preferences.timezone">
              <rh-option value="America/New_York">Eastern Time (ET)</rh-option>
              <rh-option value="America/Chicago">Central Time (CT)</rh-option>
              <rh-option value="America/Denver">Mountain Time (MT)</rh-option>
              <rh-option value="America/Los_Angeles">Pacific Time (PT)</rh-option>
              <rh-option value="Europe/London">Greenwich Mean Time (GMT)</rh-option>
              <rh-option value="Europe/Berlin">Central European Time (CET)</rh-option>
              <rh-option value="Asia/Tokyo">Japan Standard Time (JST)</rh-option>
            </rh-select>
          </div>
        </div>
      </rh-card>

      <rh-card>
        <h3 slot="header">API Access</h3>
        <div style="display: flex; flex-direction: column; gap: 12px">
          <p>Your API key for programmatic access:</p>
          <rh-code-block>
            <code>{{ profile.apiKey }}</code>
          </rh-code-block>
          <p style="color: var(--rh-color-text-secondary, #666); font-size: 0.9rem">
            Keep this key secret. Do not share it in public repositories.
          </p>
        </div>
      </rh-card>
    </div>

    <div
      style="
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: var(--rh-space-xl, 24px);
      "
    >
      <rh-disclosure>
        <h3 slot="summary">Danger Zone</h3>
        <div style="display: flex; flex-direction: column; gap: 16px">
          <p style="color: var(--rh-color-text-secondary, #666)">
            These actions are destructive and cannot be undone.
          </p>
          <div style="display: flex; gap: 12px">
            <rh-button variant="secondary" danger>Reset All Data</rh-button>
            <rh-button variant="secondary" danger>Delete Account</rh-button>
          </div>
        </div>
      </rh-disclosure>

      <div style="display: flex; gap: 12px; justify-content: flex-end">
        <rh-button variant="secondary" @click="reset">Reset</rh-button>
        <rh-button variant="primary" @click="showDialog = true">Save Changes</rh-button>
      </div>
    </div>

    <rh-dialog v-if="showDialog" open variant="small" @close="showDialog = false">
      <h2 slot="header">Save changes?</h2>
      <p>Are you sure you want to update your settings? This will take effect immediately.</p>
      <div slot="footer" style="display: flex; gap: 8px; justify-content: flex-end">
        <rh-button variant="secondary" @click="showDialog = false">Cancel</rh-button>
        <rh-button variant="primary" @click="handleSave">Confirm</rh-button>
      </div>
    </rh-dialog>
  </div>
</template>
