<script setup lang="ts">
import { useModalBackHandler } from '@/composables/useAndroidBack'
import { openBatteryOptimizationSettings } from '@/utils/tikkleSystem'

// 예외를 직접 요청하는 ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS 는
// REQUEST_IGNORE_BATTERY_OPTIMIZATIONS 권한이 필요하고, Play 는 앱 핵심 기능이
// 막히는 경우에만 허용한다. 대신 권한이 필요 없는 목록 화면을 연다. 목록에서
// 티끌을 직접 찾아야 하므로 열기 전에 경로를 안내한다.
const open = defineModel<boolean>('open', { required: true })

useModalBackHandler(() => open.value, close)

function close() {
  open.value = false
}

async function handleOpen() {
  close()
  await openBatteryOptimizationSettings()
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
        @click.self="close"
      >
        <Transition
          enter-active-class="transition-transform duration-200 ease-out"
          enter-from-class="translate-y-full"
          leave-active-class="transition-transform duration-150 ease-in"
          leave-to-class="translate-y-full"
        >
          <div
            v-if="open"
            role="dialog"
            aria-modal="true"
            aria-labelledby="battery-notice-title"
            class="w-full max-w-mobile bg-white rounded-t-3xl px-6 pt-6 pb-8 flex flex-col gap-5"
          >
            <h2 id="battery-notice-title" class="text-xl font-bold text-text-primary leading-snug">
              배터리 최적화에서<br>티끌을 빼 주세요
            </h2>

            <p class="text-base text-text-secondary leading-relaxed">
              결제 알림을 놓치지 않으려면 배터리 최적화 대상에서 티끌을 제외해야 해요.
            </p>

            <div class="bg-brand-bg rounded-xl p-4 flex flex-col gap-2">
              <span class="text-sm font-semibold text-brand">다음 화면에서</span>
              <div class="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-sm text-brand-300">
                <span class="font-semibold">모든 앱</span>
                <span class="text-text-disabled">→</span>
                <span class="font-semibold">티끌</span>
                <span class="text-text-disabled">→</span>
                <span class="font-semibold">최적화 안 함</span>
              </div>
              <p class="text-xs2 text-text-tertiary leading-relaxed">
                기기에 따라 메뉴 이름이 달라요. 삼성은 [배터리 → 백그라운드 사용 제한]에
                있을 수 있어요.
              </p>
            </div>

            <div class="flex flex-col gap-2 pt-1">
              <button
                class="w-full py-4 rounded-xl text-md font-semibold text-white bg-brand active:bg-brand-hover transition-colors"
                @click="handleOpen"
              >
                설정 열기
              </button>
              <button
                class="w-full py-4 rounded-xl text-md font-medium text-text-secondary active:bg-surface transition-colors"
                @click="close"
              >
                나중에 하기
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
