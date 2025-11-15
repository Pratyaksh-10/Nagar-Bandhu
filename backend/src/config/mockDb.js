// Mock database implementation for development when PostgreSQL is not available
const users = [];
const issues = [];
let userIdCounter = 1;
let issueIdCounter = 1;

// Add some default users
users.push({
  id: 1,
  email: 'admin@city.gov',
  password_hash: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/UnzaOnhpE5UvKZ3iS',
  full_name: 'City Admin',
  role: 'admin',
  created_at: new Date(),
  updated_at: new Date()
});

users.push({
  id: 2,
  email: 'authority@city.gov',
  password_hash: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/UnzaOnhpE5UvKZ3iS',
  full_name: 'Authority User',
  role: 'authority',
  created_at: new Date(),
  updated_at: new Date()
});

userIdCounter = 3;

const mockPool = {
  query: async (text, params = []) => {
    console.log('Mock DB Query:', text, params);
    
    try {
      // Handle user registration
      if (text.includes('INSERT INTO users') && text.includes('RETURNING')) {
        const [email, password_hash, role, full_name] = params;
        const user = {
          id: userIdCounter++,
          email,
          password_hash,
          role: role || 'citizen',
          full_name,
          phone: null,
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
          last_login: null
        };
        users.push(user);
        return { rows: [user] };
      }
      
      // Handle user existence check (registration)
      if (text.includes('SELECT id FROM users WHERE email')) {
        const email = params[0];
        const user = users.find(u => u.email === email);
        return { rows: user ? [{ id: user.id }] : [] };
      }
      
      // Handle user login check
      if (text.includes('SELECT * FROM users WHERE email')) {
        const email = params[0];
        const user = users.find(u => u.email === email);
        return { rows: user ? [user] : [] };
      }
      
      // Handle get user by ID
      if (text.includes('SELECT id, email, role, full_name FROM users WHERE id')) {
        const id = params[0];
        const user = users.find(u => u.id === parseInt(id));
        if (user) {
          const { password_hash, ...userWithoutPassword } = user;
          return { rows: [userWithoutPassword] };
        }
        return { rows: [] };
      }
      
      // Handle create issue
      if (text.includes('INSERT INTO issues') && text.includes('RETURNING')) {
        const [title, description, category, priority, latitude, longitude, address, user_id] = params;
        const issue = {
          id: issueIdCounter++,
          user_id: parseInt(user_id) || 1,
          title,
          description: description || '',
          category,
          priority: priority || 'medium',
          status: 'pending',
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          address,
          resolution_notes: null,
          resolution_image_url: null,
          assigned_to: null,
          assignment_notes: null,
          resolved_by: null,
          created_at: new Date(),
          updated_at: new Date()
        };
        issues.push(issue);
        return { rows: [issue] };
      }
      
      // Handle get all issues (for authority dashboard)
      if (text.includes('SELECT i.*, u.full_name, u.email') && !text.includes('WHERE i.user_id')) {
        const issuesWithUser = issues.map(issue => {
          const user = users.find(u => u.id === issue.user_id);
          return {
            ...issue,
            full_name: user ? user.full_name : 'Unknown User',
            email: user ? user.email : 'unknown@email.com',
            image_url: null // Mock - no images for now
          };
        });
        return { rows: issuesWithUser };
      }
      
      // Handle get user's own issues (my-issues endpoint)
      if (text.includes('SELECT i.*, u.full_name, u.email') && text.includes('WHERE i.user_id')) {
        const userId = params[0];
        const userIssues = issues.filter(issue => issue.user_id === parseInt(userId));
        const issuesWithUser = userIssues.map(issue => {
          const user = users.find(u => u.id === issue.user_id);
          return {
            ...issue,
            full_name: user ? user.full_name : 'Unknown User',
            email: user ? user.email : 'unknown@email.com',
            image_url: null // Mock - no images for now
          };
        });
        return { rows: issuesWithUser };
      }
      
      // Handle update issue
      if (text.includes('UPDATE issues SET') && text.includes('WHERE id')) {
        const issueId = params[params.length - 1]; // ID is usually the last parameter
        const issueIndex = issues.findIndex(issue => issue.id === parseInt(issueId));
        
        if (issueIndex !== -1) {
          // Extract update values from query - this is a simplified version
          if (params[0]) issues[issueIndex].status = params[0];
          if (params[1]) issues[issueIndex].assigned_to = params[1];
          if (params[2]) issues[issueIndex].resolution_notes = params[2];
          issues[issueIndex].updated_at = new Date();
          
          return { rows: [issues[issueIndex]] };
        }
        return { rows: [] };
      }
      
      // Handle get single issue
      if (text.includes('SELECT * FROM issues WHERE id')) {
        const id = params[0];
        const issue = issues.find(i => i.id === parseInt(id));
        return { rows: issue ? [issue] : [] };
      }
      
      // Handle delete issue
      if (text.includes('DELETE FROM issues WHERE id')) {
        const id = params[0];
        const issueIndex = issues.findIndex(i => i.id === parseInt(id));
        if (issueIndex !== -1) {
          const deleted = issues.splice(issueIndex, 1);
          return { rows: deleted };
        }
        return { rows: [] };
      }
      
      // Default response for unhandled queries
      console.log('Unhandled mock query:', text);
      return { rows: [] };
      
    } catch (error) {
      console.error('Mock DB Error:', error);
      throw error;
    }
  },
  
  connect: () => {
    console.log('Mock database connected');
    return Promise.resolve();
  },
  
  end: () => {
    console.log('Mock database connection closed');
    return Promise.resolve();
  }
};

module.exports = mockPool;
