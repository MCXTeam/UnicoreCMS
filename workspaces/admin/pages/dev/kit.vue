<template>
  <div class="kit">
    <UPageHeader
      title="Набор компонентов"
      subtitle="Все презентационные элементы панели в каждом состоянии"
      :count="18"
      :crumbs="[{ label: 'Разработка', to: '/' }, { label: 'Набор компонентов' }]"
    >
      <template #meta><UPill tone="info" label="dev" icon="pi pi-code" /></template>
      <template #actions>
        <Button label="Экспорт" icon="pi pi-download" severity="secondary" size="small" />
        <Button label="Создать" icon="pi pi-plus" size="small" />
      </template>
    </UPageHeader>

    <UPanel flush title="Выручка" subtitle="Метрики, график и сводка за неделю">
      <template #actions>
        <UKbd>G</UKbd>
        <UKbd>D</UKbd>
      </template>
      <UMetricBand>
        <UMetric
          v-for="metric in metrics"
          :key="metric.key"
          :label="metric.label"
          :value="metric.value"
          :delta="metric.delta"
          :delta-tone="metric.tone"
          :hint="metric.hint"
          :icon="metric.icon"
          :selected="selectedMetric === metric.key"
          @select="selectedMetric = metric.key"
        />
      </UMetricBand>
      <UBarChart :labels="days" :values="series[selectedMetric]" :format="formatSeries" label="График за 7 дней" />
      <UFigures>
        <UFigure label="За неделю" value="48 320 ₽" sub="+12% к прошлой" />
        <UFigure label="Средний чек" value="612 ₽" sub="79 покупок" />
        <UFigure label="Возвраты" value="0 ₽" sub="за 30 дней" />
      </UFigures>
    </UPanel>

    <div class="kit__grid">
      <UPanel flush title="Серверы" subtitle="Статусы, индикаторы и теги">
        <template #header-meta>312 игроков онлайн</template>
        <UListRow v-for="server in servers" :key="server.name" :title="server.name" :meta="server.meta" to="/dev/kit">
          <template #leading><i class="pi pi-server kit__ico" aria-hidden="true" /></template>
          <template #end>
            <UStatus :tone="server.tone" :label="server.status" />
            <div class="kit__meter">
              <UMeter :value="server.online" :max="server.slots" :mark="server.record" :tone="server.meter" :label="server.name" />
            </div>
          </template>
        </UListRow>
        <template #footer>Обновлено только что</template>
      </UPanel>

      <UPanel flush title="Требует внимания">
        <UAttentionItem tone="error" icon="pi pi-exclamation-circle" title="SkyTech не отвечает" meta="Нет связи 14 минут">
          <template #action><Button label="Проверить" size="small" severity="secondary" /></template>
        </UAttentionItem>
        <UAttentionItem tone="wait" icon="pi pi-clock" title="3 платежа ждут подтверждения" meta="Сумма 5 400 ₽" />
        <UAttentionItem tone="info" icon="pi pi-info-circle" title="Доступно обновление 2.27" meta="Рекомендуется установить" />
      </UPanel>
    </div>

    <UPanel flush title="Таблица заказов" subtitle="Панель инструментов и выбор">
      <UToolbar>
        <USearch v-model="query" placeholder="Поиск по заказам" />
        <template #end><UPill tone="done" label="48 320 ₽" /></template>
      </UToolbar>
      <USelectionBar :count="selected" clear-label="Снять выбор" @clear="selected = 0">
        <Button label="Подтвердить" size="small" />
        <Button label="Удалить" size="small" severity="danger" />
      </USelectionBar>
      <UListRow v-for="order in orders" :key="order.id" :title="order.title" :meta="order.meta">
        <template #end><UPill :tone="order.tone" :label="order.status" /></template>
      </UListRow>
      <template #footer>
        <Button :label="`Выбрать ${selected + 2}`" size="small" severity="secondary" @click="selected += 2" />
      </template>
    </UPanel>

    <div class="kit__grid">
      <UPanel title="Статусы и пилюли">
        <div class="kit__stack">
          <div class="kit__row">
            <UStatus v-for="tone in statusTones" :key="tone" :tone="tone" :label="statusLabels[tone]" />
          </div>
          <div class="kit__row">
            <UPill v-for="tone in pillTones" :key="tone" :tone="tone" :label="pillLabels[tone]" icon="pi pi-circle-fill" />
          </div>
          <div class="kit__row">
            <UPill tone="info" label="Без иконки" />
            <UKbd>Ctrl</UKbd><UKbd>K</UKbd>
          </div>
        </div>
      </UPanel>

      <UPanel title="Индикаторы">
        <div class="kit__stack">
          <UMeter :value="128" :max="200" :mark="171" label="HiTech" />
          <UMeter :value="150" :max="150" :mark="150" label="SkyTech" />
          <UMeter :value="0" :max="120" tone="off" label="TechnoMagic" />
          <UMeter :value="40" :max="100" tone="warn" label="Предупреждение" />
        </div>
      </UPanel>
    </div>

    <div class="kit__grid">
      <UPanel title="Подсказки">
        <div class="kit__stack">
          <UCallout tone="info">Сервер перезапустится в 04:00 по москве.</UCallout>
          <UCallout tone="warn">Баланс магазина ниже порога в 5 000 ₽.</UCallout>
          <UCallout tone="danger">Не удалось связаться с RCON на SkyTech.</UCallout>
          <UCallout tone="ok" icon="pi pi-verified">Платёж 1 250 ₽ зачислен.</UCallout>
        </div>
      </UPanel>

      <UPanel title="Свёртки и данные">
        <div class="kit__stack">
          <UCollapse title="Дополнительные параметры" meta="3 поля" default-open>
            <UKeyValue :items="details">
              <template #value-1><UStatus tone="done" label="Онлайн" /></template>
            </UKeyValue>
          </UCollapse>
          <UCollapse v-model="open" meta="управляется снаружи">
            <template #title><i class="pi pi-cog" aria-hidden="true" /> Ядро и плагины</template>
            Paper 1.20.1, 14 плагинов, Java 21.
          </UCollapse>
        </div>
      </UPanel>
    </div>

    <div class="kit__grid">
      <UPanel title="Флажки">
        <div class="kit__stack">
          <UCheck v-model="checkA" label="Показывать на сайте" />
          <UCheck v-model="checkB" label="Скрытый товар" hint="Товар не виден в каталоге, но доступен по ссылке." />
          <UCheck v-model="checkA" toggle label="Переключатель" />
          <UCheck :modelValue="true" disabled label="Недоступно" />
        </div>
      </UPanel>

      <UPanel title="Сетка формы">
        <UFormGrid>
          <UField label="Название" v-slot="{ id }"><InputText :id="id" model-value="Стартовый набор" /></UField>
          <UField label="Цена" v-slot="{ id }"><InputText :id="id" model-value="1 250" /></UField>
          <UField class="is-wide" label="Описание" v-slot="{ id }"><InputText :id="id" model-value="Занимает всю ширину" /></UField>
        </UFormGrid>
      </UPanel>
    </div>

    <div class="kit__grid">
      <UPanel title="Пустое состояние">
        <UEmpty title="Покупок пока нет" text="Когда игроки начнут покупать товары, они появятся здесь.">
          <template #actions><Button label="Добавить товар" icon="pi pi-plus" size="small" /></template>
        </UEmpty>
      </UPanel>

      <UPanel title="Загрузка">
        <div class="kit__stack">
          <div class="kit__row"><USkeleton width="40px" height="40px" radius="10px" /><USkeleton width="60%" height="16px" /></div>
          <USkeleton height="14px" />
          <USkeleton width="80%" height="14px" />
          <USkeleton height="96px" radius="10px" />
        </div>
      </UPanel>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StatusTone, PillTone, DeltaTone, MeterTone } from '~/types/ui'

definePageMeta({
  middleware: [
    () => {
      if (!import.meta.dev) return abortNavigation({ statusCode: 404 })
    },
  ],
})

type MetricKey = 'income' | 'purchases' | 'players' | 'online'

const statusTones: StatusTone[] = ['done', 'wait', 'progress', 'error', 'active', 'new', 'off']
const statusLabels: Record<StatusTone, string> = {
  done: 'Выдано',
  wait: 'Ожидает',
  progress: 'В процессе',
  error: 'Ошибка',
  active: 'Активно',
  new: 'Новый',
  off: 'Отключён',
}
const pillTones: PillTone[] = ['done', 'wait', 'error', 'info', 'off']
const pillLabels: Record<PillTone, string> = {
  done: 'Оплачен',
  wait: 'Ожидает',
  error: 'Отклонён',
  info: 'Новый',
  off: 'Архив',
}

const days = ['пн 8', 'вт 9', 'ср 10', 'чт 11', 'пт 12', 'сб 13', 'вс 14']
const series: Record<MetricKey, number[]> = {
  income: [5120, 6480, 4210, 7350, 6890, 9870, 8400],
  purchases: [38, 44, 31, 52, 49, 71, 47],
  players: [96, 104, 88, 131, 119, 164, 128],
  online: [402, 431, 388, 456, 470, 540, 388],
}

const selectedMetric = ref<MetricKey>('income')

const metrics: { key: MetricKey; label: string; value: string; delta: string; tone: DeltaTone; hint: string; icon: string }[] = [
  { key: 'income', label: 'Доход', value: '48 320 ₽', delta: '+12%', tone: 'up', hint: 'к прошлой неделе', icon: 'pi pi-wallet' },
  { key: 'purchases', label: 'Покупки', value: '332', delta: '+4%', tone: 'up', hint: 'за неделю', icon: 'pi pi-shopping-cart' },
  { key: 'players', label: 'Новые игроки', value: '830', delta: '-6%', tone: 'down', hint: 'за неделю', icon: 'pi pi-users' },
  { key: 'online', label: 'Онлайн', value: '388', delta: '0%', tone: 'neutral', hint: 'сейчас', icon: 'pi pi-globe' },
]

const formatSeries = (value: number, short: boolean) => {
  const rounded = Math.round(value)
  if (selectedMetric.value !== 'income') return short ? formatCompact(rounded) : formatInteger(rounded)
  return short ? formatCompact(rounded) : `${formatInteger(rounded)} ₽`
}

const servers: {
  name: string
  meta: string
  tone: StatusTone
  status: string
  online: number
  slots: number
  record: number
  meter: MeterTone | undefined
}[] = [
  { name: 'HiTech', meta: 'hitech · 1.12.2', tone: 'done', status: 'Онлайн', online: 128, slots: 200, record: 171, meter: undefined },
  { name: 'SkyTech', meta: 'skytech · 1.7.10', tone: 'wait', status: 'Перезапуск', online: 150, slots: 150, record: 150, meter: undefined },
  { name: 'TechnoMagic', meta: 'technomagic · 1.20.1', tone: 'off', status: 'Выключен', online: 0, slots: 120, record: 98, meter: 'off' },
]

const orders: { id: number; title: string; meta: string; status: string; tone: PillTone }[] = [
  { id: 1, title: 'Набор «Стартовый»', meta: 'Steve · HiTech · 1 250 ₽', status: 'Оплачен', tone: 'done' },
  { id: 2, title: 'Привилегия VIP на 30 дней', meta: 'Alex_77 · SkyTech · 890 ₽', status: 'Ожидает', tone: 'wait' },
  { id: 3, title: 'Кейс «Механизмы»', meta: 'Notch · TechnoMagic · 320 ₽', status: 'Отклонён', tone: 'error' },
]

const details = [
  { label: 'Версия', value: '1.12.2' },
  { label: 'Статус', value: null },
  { label: 'Адрес', value: 'play.hitech.example:25565' },
  { label: 'Слотов', value: 200 },
]

const query = ref('')
const selected = ref(2)
const open = ref(false)
const checkA = ref(true)
const checkB = ref(false)
</script>

<style scoped>
.kit {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px 28px 40px;
  min-width: 0;
}

.kit__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
  gap: 16px;
  align-items: start;
}

.kit__stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.kit__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 16px;
}

.kit__meter {
  width: 120px;
}

.kit__ico {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--u-neutral-soft);
  color: var(--u-ink-2);
}

@media (max-width: 900px) {
  .kit {
    padding: 16px 14px 40px;
  }
}
</style>
