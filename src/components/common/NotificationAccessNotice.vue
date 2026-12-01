<script setup lang="ts">
import { Preferences } from '@capacitor/preferences'
import { useRouter } from 'vue-router'
import { useModalBackHandler } from '@/composables/useAndroidBack'
import { openNotificationAccessSettings } from '@/utils/tikkleSystem'

// Google Play 사용자 데이터 정책: 다른 앱의 알림처럼 민감한 데이터를 읽기 전에
// 앱 안에서 수집 항목·목적·백그라운드 동작을 알리고 동의를 받아야 한다. 시스템
// 알림 접근 설정을 여는 경로는 전부 이 시트를 먼저 거친다.
const open = defineModel<boolean>('open', { required: true })

const router = useRouter()

useModalBackHandler(() => open.value, close)

function close() {
  open.value = false
}

async function handleAgree() {
  // 동의 기록은 기기에 남긴다. 서버 저장은 별도로 정한다.
  await Preferences.set({ key: 'notificationAccessNoticeAgreed', value: 'true' }).catch(() => {})
  close()
  await openNotificationAccessSettings()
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
            aria-labelledby="na-notice-title"
            class="w-full max-w-mobile bg-white rounded-t-3xl px-6 pt-6 pb-8 flex flex-col gap-5 max-h-[88vh] overflow-y-auto"
          >
            <h2 id="na-notice-title" class="text-xl font-bold text-text-primary leading-snug">
              잔돈 적립을 위해<br>알림 접근 권한을 허용해 주세요
            </h2>

            <p class="text-base text-text-secondary leading-relaxed">
              앱을 사용 중이지 않을 때도 케이뱅크 카드 결제 알림을 확인해 잔돈을
              계산하고 매수 승인 알림을 보내드려요.
            </p>

            <!-- 수집 항목 · 이용 목적 -->
            <div class="bg-brand-bg rounded-xl p-4 flex flex-col gap-3">
              <div class="flex flex-col gap-1">
                <span class="text-sm font-semibold text-brand">수집 항목</span>
                <p class="text-sm text-brand-300 leading-relaxed">
                  케이뱅크 카드 결제 알림 정보 (결제 금액, 가맹점명, 카드사, 카드번호 끝 4자리)
                </p>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-sm font-semibold text-brand">이용 목적</span>
                <p class="text-sm text-brand-300 leading-relaxed">
                  결제 내역 확인, 소비 카테고리 분류 및 잔돈 적립 안내
                </p>
              </div>
            </div>

            <!-- 유의사항 -->
            <ul class="flex flex-col gap-2">
              <li class="flex gap-2 text-sm text-text-tertiary leading-relaxed">
                <span class="shrink-0">•</span>
                <span>케이뱅크 결제 알림 외 다른 앱의 알림이나 개인 메시지는 읽거나 저장하지 않아요.</span>
              </li>
              <li class="flex gap-2 text-sm text-text-tertiary leading-relaxed">
                <span class="shrink-0">•</span>
                <span>허용하지 않아도 앱 이용은 가능하지만, 결제 감지와 잔돈 적립 기능은 사용할 수 없어요.</span>
              </li>
              <li class="flex gap-2 text-sm text-text-tertiary leading-relaxed">
                <span class="shrink-0">•</span>
                <span>기기의 [설정 &gt; 알림 접근 권한]에서 언제든 변경할 수 있어요.</span>
              </li>
            </ul>

            <button
              class="text-sm text-brand font-medium underline underline-offset-2 self-start"
              @click="close(); router.push('/legal/privacy')"
            >
              개인정보처리방침 보기
            </button>

            <div class="flex flex-col gap-2 pt-1">
              <button
                class="w-full py-4 rounded-xl text-md font-semibold text-white bg-brand active:bg-brand-hover transition-colors"
                @click="handleAgree"
              >
                동의하고 설정하기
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
