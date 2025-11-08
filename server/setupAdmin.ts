import { storage } from './storage';

export async function makeUserAdmin(userEmailOrId: string): Promise<void> {
  try {
    // Try to find user by ID first, then by email
    let user = await storage.getUser(userEmailOrId);
    
    if (!user) {
      // Try finding by email
      const allUsers = await storage.getAllUsers();
      user = allUsers.find(u => u.email === userEmailOrId);
    }

    if (!user) {
      console.error(`[ERROR] User not found: ${userEmailOrId}`);
      console.log('Available users:');
      const allUsers = await storage.getAllUsers();
      allUsers.forEach(u => {
        console.log(`  - ${u.email} (ID: ${u.id}) ${u.isAdmin ? '(ADMIN)' : ''}`);
      });
      return;
    }

    if (user.isAdmin) {
      console.log(`[OK] User ${user.email} is already an admin`);
      return;
    }

    await storage.updateUser(user.id, { isAdmin: true });
    console.log(`[SUCCESS] Made ${user.email} an admin!`);
    console.log(`          User can now access the admin panel at /admin`);
  } catch (error) {
    console.error('[ERROR] Error making user admin:', error);
    throw error;
  }
}

// Run this script with: tsx server/setupAdmin.ts <email-or-id>
if (import.meta.url === `file://${process.argv[1]}`) {
  const userInput = process.argv[2];
  
  if (!userInput) {
    console.log('=== Listing all users in the database ===\n');
    storage.getAllUsers()
      .then((users) => {
        if (users.length === 0) {
          console.log('No users found. Have users logged in at least once?');
        } else {
          users.forEach(u => {
            console.log(`  ${u.isAdmin ? '[ADMIN]' : '[USER] '} ${u.email}`);
            console.log(`          ID: ${u.id}`);
            console.log(`          Name: ${u.firstName || ''} ${u.lastName || ''}`);
            console.log('');
          });
          console.log(`\nTotal: ${users.length} user(s)`);
          console.log('\nTo make a user admin, run:');
          console.log('  tsx server/setupAdmin.ts <email-or-id>');
        }
        process.exit(0);
      })
      .catch((error) => {
        console.error('Error fetching users:', error);
        process.exit(1);
      });
    return;
  }

  makeUserAdmin(userInput)
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
