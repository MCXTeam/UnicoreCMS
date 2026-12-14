<template>
  <div class="users-header">
    <SkinView2D class="users-header__head" :width="64" :height="64" :skin="user.skin" />
    <div class="users-header__main">
      <UPageHeader :title="user.username" :subtitle="user.email ?? undefined" :crumbs="crumbs">
        <template #meta>
          <UStatus :tone="user.ban ? 'error' : 'done'" :label="t(user.ban ? 'admin.user_account_banned' : 'admin.user_account_active')" />
        </template>
        <template #actions>
          <UCan perm="panel.logs.read">
            <Button
              as="router-link"
              :to="{ path: '/logs', query: { player: user.uuid } }"
              :label="t('admin.logs_open_for_player')"
              icon="pi pi-history"
              severity="secondary"
              outlined
            />
          </UCan>
        </template>
      </UPageHeader>
      <div class="users-header__meta u-muted">
        <span
          >{{ t('admin.registered_date') }}: <span class="u-num">{{ dateTime(user.created) }}</span></span
        >
        <span
          >ID <span class="u-mono">{{ user.uuid }}</span></span
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Crumb } from '~/types/ui'
import type { UserProfile } from '~/types/users'

const props = defineProps<{ user: UserProfile }>()

const { t } = useI18n()
const { dateTime } = useFormat()

const crumbs = computed<Crumb[]>(() => [{ label: t('admin.menu_users'), to: '/users' }, { label: props.user.username }])
</script>

<style scoped>
.users-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.users-header__head {
  flex: none;
  width: 64px;
  height: 64px;
  border-radius: var(--u-r-panel);
  overflow: hidden;
  image-rendering: pixelated;
}

.users-header__head :deep(canvas) {
  width: 100%;
  height: 100%;
}

.users-header__main {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 8px;
  min-width: 0;
}

.users-header__main :deep(.u-page-head__text),
.users-header__main :deep(.u-page-head__sub) {
  min-width: 0;
  overflow-wrap: anywhere;
}

.users-header__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  font-size: var(--u-t-sm);
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .users-header {
    align-items: flex-start;
  }

  .users-header__head {
    width: 48px;
    height: 48px;
  }
}
</style>
