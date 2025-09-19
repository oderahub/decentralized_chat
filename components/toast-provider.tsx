"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { CheckCircle, AlertCircle, Info, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface Toast {
  id: string
  type: "success" | "error" | "info"
  title?: string
  message: string
  duration?: number
}

interface ToastContextType {
  showToast: (toast: Omit<Toast, "id">) => void
  hideToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = (toast: Omit<Toast, "id">) => {
    const id = Date.now().toString()
    const newToast = { ...toast, id }

    setToasts((prev) => [...prev, newToast])

    // Auto-hide after duration
    const duration = toast.duration || 5000
    setTimeout(() => {
      hideToast(id)
    }, duration)
  }

  const hideToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }

  const getIcon = (type: Toast["type"]) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-destructive" />
      case "info":
        return <Info className="h-4 w-4 text-blue-500" />
    }
  }

  const getVariant = (type: Toast["type"]) => {
    return type === "error" ? "destructive" : "default"
  }

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}

      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full">
        {toasts.map((toast) => (
          <Alert
            key={toast.id}
            variant={getVariant(toast.type)}
            className={cn("animate-in slide-in-from-right-full duration-300", "shadow-lg border")}
          >
            <div className="flex items-start space-x-2">
              {getIcon(toast.type)}
              <div className="flex-1 min-w-0">
                {toast.title && <p className="font-medium text-sm">{toast.title}</p>}
                <AlertDescription className="text-sm">{toast.message}</AlertDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => hideToast(toast.id)}
                className="h-6 w-6 p-0 hover:bg-transparent"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </Alert>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}
