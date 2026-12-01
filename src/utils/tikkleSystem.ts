import { Capacitor, registerPlugin } from '@capacitor/core'

// ── TikkleSystem native bridge (Android only) ────────────────────────────────
// Backed by android/.../TikkleSystemPlugin.java. Every call is a no-op /
// safe default on web so views can call these unconditionally.
interface TikkleSystemPlugin {
  isNotificationListenerEnabled(): Promise<{ enabled: boolean }>
  openNotificationAccessSettings(): Promise<void>
  isIgnoringBatteryOptimizations(): Promise<{ ignoring: boolean }>
  openBatteryOptimizationSettings(): Promise<void>
}

const TikkleSystem = registerPlugin<TikkleSystemPlugin>('TikkleSystem')

/** 리스너(알림 접근) 권한이 켜져 있는지. 웹에서는 항상 true (배너 미노출). */
export async function isListenerEnabled(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true
  try {
    return (await TikkleSystem.isNotificationListenerEnabled()).enabled
  } catch {
    return true
  }
}

/**
 * 시스템 알림 접근 설정 화면 열기.
 *
 * Play 사용자 데이터 정책상 이 화면을 열기 전에 수집 항목·목적을 앱 안에서 알리고
 * 동의를 받아야 한다. 뷰에서 직접 호출하지 말고 NotificationAccessNotice.vue 를
 * 띄울 것 — 그 컴포넌트가 유일한 호출자다.
 */
export async function openNotificationAccessSettings(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try { await TikkleSystem.openNotificationAccessSettings() } catch { /* no-op */ }
}

/** 배터리 최적화 예외가 적용되어 있는지. 웹에서는 항상 true. */
export async function isBatteryExempt(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true
  try {
    return (await TikkleSystem.isIgnoringBatteryOptimizations()).ignoring
  } catch {
    return true
  }
}

/**
 * 배터리 최적화 앱별 관리 목록 화면을 연다.
 *
 * 예외를 직접 요청하는 쪽(ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS)은 전용 권한이
 * 필요하고 Play 가 용도를 제한하므로 쓰지 않는다. 목록에서 앱을 직접 찾아야 하니
 * 뷰에서 직접 부르지 말고 BatteryOptimizationNotice.vue 로 안내를 먼저 띄울 것.
 */
export async function openBatteryOptimizationSettings(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try { await TikkleSystem.openBatteryOptimizationSettings() } catch { /* no-op */ }
}
