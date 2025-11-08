# Admin Setup Guide

## Creating Your First Admin User

After deploying your application, you'll need to create at least one admin user to access the admin panel.

### Method 1: Using the Setup Script (Recommended)

1. **First, log in to your application** at least once using Replit Auth. This creates your user account.

2. **Run the admin setup script** with your email or user ID:

```bash
tsx server/setupAdmin.ts your-email@example.com
```

Or using your user ID:

```bash
tsx server/setupAdmin.ts user-id-123
```

3. **Verify admin access** by visiting `/admin` in your browser.

### Method 2: Direct Database Update

If you prefer to use SQL directly:

```sql
UPDATE users 
SET is_admin = true 
WHERE email = 'your-email@example.com';
```

## Admin Panel Features

Once you have admin access, you can:

- **Content Management**: Create/edit chapters, lessons, and quizzes
- **User Management**: Enroll users, view progress, manage accounts
- **Analytics**: Track engagement, quiz performance, and progress
- **XP Multipliers**: Create limited-time bonus XP events
- **Student Feedback**: Review and grade assignments, provide quiz feedback

## Security Notes

- Admin status is stored in the `is_admin` boolean field
- All admin routes are protected by the `isAdmin` middleware
- Admin panel is accessible at `/admin`
- Only users with `is_admin = true` can access admin features

## Troubleshooting

**Can't find your user?**

Run the setup script without any arguments to list all users:

```bash
tsx server/setupAdmin.ts
```

This will show all users with their emails, IDs, and admin status ([ADMIN] = admin user, [USER] = regular user).

**Already an admin?**

The script will confirm if a user is already an admin. No action needed!

**Script errors?**

Make sure you've logged in at least once to create your user account in the database.
