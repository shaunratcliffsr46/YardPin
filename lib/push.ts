import webpush from "web-push";

if (process.env.VAPID_PRIVATE_KEY && process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:team@yardpin.app",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

export async function sendPush(sub: any, payload: { title: string; body: string; url?: string }) {
  try {
    await webpush.sendNotification(sub, JSON.stringify(payload));
  } catch (e) {
    console.error("push error", e);
  }
}

export { webpush };
