<script setup lang="ts">
import { getUsers } from '~/data/api';
import type { User } from '~/lib/types';

const { data } = await useAsyncData('users', () => getUsers());
const users = data.value!;

const statusColor: Record<User['status'], string> = {
  active: 'green',
  pending: 'yellow',
  inactive: 'red',
};

const roleColor: Record<User['role'], string> = {
  admin: 'purple',
  developer: 'blue',
  operator: 'teal',
  viewer: 'orange',
};

function avatarProps(user: User) {
  if (user.avatar.type === 'photo') {
    return { plain: true, src: user.avatar.src, name: user.name };
  }
  return { plain: true, pattern: user.avatar.type, name: user.name };
}
</script>

<template>
  <div class="page-grid">
    <div class="page-header">
      <h1>Users</h1>
    </div>

    <rh-table>
      <table>
        <thead>
          <tr>
            <th scope="col" data-label="Avatar" />
            <th scope="col" data-label="Name">Name</th>
            <th scope="col" data-label="Email">Email</th>
            <th scope="col" data-label="Role">Role</th>
            <th scope="col" data-label="Status">Status</th>
            <th scope="col" data-label="Joined">Joined</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td data-label="Avatar">
              <rh-avatar v-bind="avatarProps(user)" />
            </td>
            <td data-label="Name"><strong>{{ user.name }}</strong></td>
            <td data-label="Email">{{ user.email }}</td>
            <td data-label="Role"><rh-tag :color="roleColor[user.role]">{{ user.role }}</rh-tag></td>
            <td data-label="Status">
              <rh-tag :color="statusColor[user.status]">{{ user.status }}</rh-tag>
            </td>
            <td data-label="Joined">
              <rh-timestamp :date="user.joinDate" date-format="medium" />
            </td>
          </tr>
        </tbody>
      </table>
    </rh-table>
  </div>
</template>
