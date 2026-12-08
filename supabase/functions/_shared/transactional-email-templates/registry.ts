/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as waitlistNotification } from './waitlist-notification.tsx'
import { template as welcomeFromSanj } from './welcome-from-sanj.tsx'
import { template as workshopBookingConfirmation } from './workshop-booking-confirmation.tsx'
import { template as workshopBookingAdminNotification } from './workshop-booking-admin-notification.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'waitlist-notification': waitlistNotification,
  'welcome-from-sanj': welcomeFromSanj,
  'workshop-booking-confirmation': workshopBookingConfirmation,
  'workshop-booking-admin-notification': workshopBookingAdminNotification,
}
