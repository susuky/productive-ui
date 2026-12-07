import { enBackupExport } from './en-backup-export.ts';
import { enProactive } from './en-proactive.ts';
import { enTraining } from './en-training.ts';
import { enCore } from './en-core.ts';
import { enBody } from './en-body.ts';
import { enPlans } from './en-plans.ts';
import { enData } from './en-data.ts';
import { enExercises } from './en-exercises.ts';
import { enInsights } from './en-insights.ts';
import { enJournalReading } from './en-journal-reading.ts';
import { enMemoryPeriod } from './en-memory-period.ts';
import { enOverviewReading } from './en-overview-reading.ts';
import { enExerciseSettings } from './en-exercise-settings.ts';
import { enBodyQuestions } from './en-body-questions.ts';
import { enNativeStorage } from './en-native-storage.ts';
import { enHealthImport } from './en-health-import.ts';
import { enAnalysisTargets } from './en-analysis-targets.ts';
import { enMemoryLifecycle } from './en-memory-lifecycle.ts';
import { enSourceReferences } from './en-source-references.ts';
import { enAnalysisReading } from './en-analysis-reading.ts';
import { enAnalysisUpdates } from './en-analysis-updates.ts';
import { enAnalysisRequests } from './en-analysis-requests.ts';
export const en: Record<string, string> = {
    'Samsung 活力分數': 'Samsung Energy Score',
    '活力分數': 'Energy Score',
    "習慣": "Habits",
    "淺眠": "Light",
    "深眠": "Deep",
    "未分期": "Unstaged",
    "紀錄已同步": "Records synced", ...enBackupExport, ...enCore, ...enBody, ...enPlans, ...enTraining, ...enProactive, ...enData, ...enExercises, ...enInsights, ...enJournalReading, ...enMemoryPeriod, ...enOverviewReading, ...enExerciseSettings, ...enBodyQuestions, ...enNativeStorage, ...enHealthImport, ...enAnalysisTargets, ...enMemoryLifecycle, ...enSourceReferences, ...enAnalysisReading, ...enAnalysisUpdates, ...enAnalysisRequests,
    '使用八週、停用兩週': 'Eight weeks on, two weeks off',
    '帳號': 'Account', '密碼': 'Password', '登入': 'Sign in', '登入帳號': 'Sign in',
    '帳號密碼登入': 'Sign in with a password', '帳號或密碼不正確。': 'The account or password is incorrect.',
    '透過 Health Connect': 'Via Health Connect', '尚未授權': 'Permission not granted', '尚未提供': 'Not available yet',
    '返回設定': 'Back to settings', '請選擇每個動作。': 'Choose an exercise for each entry.',
    '還沒有分析報告': 'No analysis reports yet',
    '還沒有訊息': 'No messages yet',
    '需要 Android App': 'Requires Android app',
    '載入中…': 'Loading…',
    '輸入訊息…': 'Message…',
    '尚無訓練紀錄': 'No workouts yet',
    "{0} 組待儲存": "{0} sets unsaved",
    "加入 {0} 組": "Add {0} sets",
    "尚無課表": "No plans",
    "帶入前次數值": "Use previous values",
    "新增組": "New sets",
    "新增組 {0}": "New sets {0}",
    "新增組更多設定": "New set options",
    "更多設定": "More options",
    "清空輸入": "Clear inputs",
    "組數請填 1 到 50。": "Enter between 1 and 50 sets.",
    "確定要新增 {0} 組？": "Add {0} sets?",
    "刪除第 {0} 組？": "Delete set {0}?",
    "刪除第 {0} 組": "Delete set {0}",
    "這一組尚未刪除，請重試。": "This set could not be deleted. Try again.",
    "這次訓練已關閉。": "This workout is closed.",
    "RPE／RIR · 筆記": "RPE/RIR · Note",
    "Warmup 暖身組": "Warmup",
    "請選擇另一個動作。": "Choose another exercise.",
    "Superset 尚未儲存，請重試。": "The superset could not be saved. Try again.",
    "搭配動作": "Pair with",
    "建立 Superset": "Create superset",
    "Superset 尚未解除，請重試。": "The superset could not be unlinked. Try again.",
    "解除 Superset {0}": "Unlink superset {0}",
    "解除": "Unlink",
    "將 {0} 加入 Superset": "Pair {0} in a superset",
    "新增 Superset": "New superset",
    "上次備份要求尚未確認。": "The previous backup request has not been confirmed.",
    "訓練月曆": "Workout calendar",
    "上一個月": "Previous month",
    "下一個月": "Next month",
    "{0} 場訓練": "{0} workouts",
    "訓練模板": "Based on",
    "空白訓練": "Empty workout",
    "訓練名稱（選填）": "Name (optional)",
    "新增時間": "Add time",
    "移除時間": "Remove time",
    "時間出現兩次": "This time occurs twice",
    "選擇時段": "Choose an occurrence",
    "較早": "Earlier",
    "較晚": "Later",
    "其他設定": "Other settings",
    "建立中…": "Creating…",
    "訓練紀錄尚未儲存，請再試一次。": "The workout could not be saved. Try again.",
    "動作尚未刪除完成，請重試。": "The exercise could not be fully deleted. Try again.",
    "刪除「{0}」及其組數？": "Delete “{0}” and its sets?",
    "刪除動作{0}": "Delete exercise {0}",
    "刪除中…": "Deleting…",
    "儲存訓練": "Save workout",
    "全部紀錄": "All workouts",
    "當天沒有訓練紀錄": "No workouts on this date",
    "新增{0}": "Add {0}",
    "多選": "Select multiple",
    "批次新增": "Add multiple sets",
    "訓練名稱尚未更新，請重試。": "The workout name could not be updated. Try again.",
    "暫停動作動畫": "Pause exercise animations",
    "播放動作動畫": "Play exercise animations",
    "請先恢復保留的組數。": "Restore the retained sets first.",
    "恢復 {0} 組": "Restore {0} sets",
    "恢復組數": "Sets to restore",
    "恢復輸入": "Restore input",
    "在床時間需涵蓋整段睡眠，並在 48 小時以內": "Time in bed must include the whole sleep interval and stay within 48 hours.",
    "整堂 RPE 需為 0–10。": "Session RPE must be between 0 and 10.",
    "暫停時段格式無效。": "The pause intervals are invalid.",
    "暫停時段需按時間排列且位於活動內。": "Pauses must be chronological and within the activity.",
    "最大心率需高於靜息心率。": "Maximum heart rate must exceed resting heart rate.",
    "活動已結束。": "This activity has ended.",
    "活動時間無效。": "The activity time is invalid.",
    "活動狀態無效。": "The activity status is invalid.",
    "活動程度需選擇 0–7。": "Choose an activity rating from 0 to 7.",
    "行為時間": "Time of behavior",
    "請確認出生日期。": "Check your date of birth.",
    "請確認暫停與結束狀態。": "Check the pause and finish status.",
    "請確認活動起訖時間。": "Check the activity start and end times.",
    "請選擇活動類型。": "Choose an activity type.",
    "請選擇生理性別。": "Choose the sex used in the equation.",
    "距離需為有效公尺數。": "Enter a valid distance in metres.",
    "需要活動日期。": "An activity date is required.",
    "食物熱效應設定無效。": "The thermic effect setting is invalid.",
    "WHOOP 匯出": "WHOOP export",
};
