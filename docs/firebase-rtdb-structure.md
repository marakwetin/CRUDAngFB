# Firebase Realtime Database Structure

This app is now designed around Firebase Authentication plus Realtime Database.

## Core structure

```text
users/
  {uid}/
    profile/
      uid
      fullName
      email
      provider
      createdAt
      updatedAt
    auth/
      lastLoginAt
      lastLoginProvider
      emailVerified
      rememberMe
    preferences/
      theme
      dashboardLayout
      notificationsEnabled

authEvents/
  {uid}/
    {eventId}/
      type
      provider
      email
      at

projects/
  {uid}/
    {projectId}/
      name
      description
      budget
      ownerId
      ownerEmail
      createdAt
      updatedAt

budgets/
  {uid}/
    {budgetId}/
      name
      amount
      category
      period
      createdAt
      updatedAt

activity/
  {uid}/
    {activityId}/
      type
      targetType
      targetId
      message
      at

appMeta/
  version
  maintenanceMode
```

## What belongs in RTDB

- `users/{uid}/profile`
  Store user profile details used by the UI.

- `users/{uid}/auth`
  Store login metadata and auth-related flags.

- `users/{uid}/preferences`
  Store per-user app settings.

- `authEvents/{uid}`
  Keep an audit-style log of registration and sign-in events.

- `projects/{uid}/{projectId}`
  Store project records scoped under their owner for simple secure reads/writes.

- `budgets/{uid}/{budgetId}`
  Good place for budgeting data if you add that feature next.

- `activity/{uid}/{activityId}`
  Optional activity stream for dashboards and audit trails.

## What should not be stored

- Raw passwords
- Confirm passwords
- Firebase ID tokens
- Provider secrets
- Sensitive auth credentials already managed by Firebase Authentication

## Why `projects/{uid}/{projectId}` was chosen

- Reads are naturally scoped to the signed-in user
- Deletes are simple and cheap
- Security rules are easier to write
- No secondary query/index is needed just to fetch a user's projects

## Suggested RTDB security rule shape

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "authEvents": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "projects": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "budgets": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "activity": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "appMeta": {
      ".read": true,
      ".write": false
    }
  }
}
```

