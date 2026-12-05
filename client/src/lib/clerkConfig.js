/**
 * Shared Clerk appearance configurations:
 * - Suppresses the Clerk development mode banner across auth & profile views
 * - Hides Active devices and API keys inside UserProfile
 */
export const clerkBaseAppearance = {
  layout: {
    unsafe_disableDevelopmentModeWarnings: true,
  },
};

export const clerkProfileAppearance = {
  layout: {
    unsafe_disableDevelopmentModeWarnings: true,
  },
  elements: {
    profileSection__activeDevices: { display: 'none' },
    navbarButton__apiKeys: { display: 'none' },
  },
};
