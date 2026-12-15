import React, { useEffect, useState } from 'react'

export function notify(message, type = 'success') {
  window.dispatchEvent(new CustomEvent('cart-notification', {
    detail: { message, type }
  }))
}

export default function NotificationToast() {
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    const handleNotification = (event) => {
      setNotification(event.detail)
    }

    window.addEventListener('cart-notification', handleNotification)
    return () => window.removeEventListener('cart-notification', handleNotification)
  }, [])

  useEffect(() => {
    if (!notification) return
    const timeoutId = window.setTimeout(() => setNotification(null), 3000)
    return () => window.clearTimeout(timeoutId)
  }, [notification])

  if (!notification) return null

  return (
    <div
      className={`cart-toast cart-toast-${notification.type}`}
      role="alert"
      aria-live="polite"
    >
      <span className="cart-toast-icon" aria-hidden="true">
        {notification.type === 'success' ? '✓' : '−'}
      </span>
      <span>{notification.message}</span>
      <button
        type="button"
        className="cart-toast-close"
        aria-label="Dismiss notification"
        onClick={() => setNotification(null)}
      >
        ×
      </button>
    </div>
  )
}
