package com.tikkle.app;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;

import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;

import com.getcapacitor.BridgeActivity;

import java.util.concurrent.TimeUnit;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(TikkleSystemPlugin.class);
        super.onCreate(savedInstanceState);
        scheduleListenerCheck();
        requestPostNotificationsIfNeeded();
    }

    /**
     * Phase 2-②: daily WorkManager job that re-checks Notification Access and
     * posts a local recovery notification if it has been revoked.
     * ExistingPeriodicWorkPolicy.KEEP → scheduling is idempotent across launches.
     */
    private void scheduleListenerCheck() {
        PeriodicWorkRequest request =
            new PeriodicWorkRequest.Builder(ListenerCheckWorker.class, 1, TimeUnit.DAYS).build();
        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "tikkle_listener_check", ExistingPeriodicWorkPolicy.KEEP, request);
    }

    /**
     * On Android 13+ (API 33), posting our own result notifications requires the
     * runtime POST_NOTIFICATIONS permission. Request it once if not yet granted.
     *
     * Notification-listener access is NOT requested here. Google Play's user data
     * policy requires an in-app disclosure before reading other apps' notifications,
     * so that flow lives in NotificationAccessNotice.vue and is reached from
     * onboarding, the home banner and settings — never automatically on launch.
     */
    private void requestPostNotificationsIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
            && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{ Manifest.permission.POST_NOTIFICATIONS }, 1001);
        }
    }
}
