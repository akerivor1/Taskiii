import { supabase } from './supabase'

export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

/** iPhones allow notifications only for a site added to the Home Screen. */
export const needsInstall = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches

function toBytes(base64url: string) {
  const binary = atob(base64url.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

async function current() {
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

export async function isSubscribed() {
  return pushSupported() && Notification.permission === 'granted' && (await current()) !== null
}

export async function subscribe(): Promise<'ok' | 'denied'> {
  if ((await Notification.requestPermission()) !== 'granted') return 'denied'
  const { data, error } = await supabase.functions.invoke('reminders', { body: { action: 'key' } })
  if (error || !data?.publicKey) throw error ?? new Error('no key')
  await navigator.serviceWorker.register('/sw.js')
  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: toBytes(data.publicKey),
  })
  const { endpoint, keys } = subscription.toJSON()
  const saved = await supabase.from('push_subscriptions').upsert({ endpoint, p256dh: keys!.p256dh, auth: keys!.auth })
  if (saved.error) {
    await subscription.unsubscribe()
    throw saved.error
  }
  return 'ok'
}

export async function unsubscribe() {
  if (!pushSupported()) return
  const subscription = await current()
  if (!subscription) return
  await supabase.from('push_subscriptions').delete().eq('endpoint', subscription.endpoint)
  await subscription.unsubscribe()
}
