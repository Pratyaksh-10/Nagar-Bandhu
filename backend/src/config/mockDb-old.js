// Mock database implementation for development when PostgreSQL is not available
const users = [];
const issues = [];
let userIdCounter = 1;
let issueIdCounter = 1;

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
          created_at: new Date(),
          updated_at: new Date()
        };
        users.push(user);
        return { rows: [user] };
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
          user_id: user_id || 1,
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
          title,
          description,
          category,
          priority: priority || 'medium',
          status: 'open',
          location_lat: parseFloat(location_lat),
          location_lng: parseFloat(location_lng),
          location_address,
          citizen_id: parseInt(citizen_id),
          created_at: new Date(),
          updated_at: new Date()
        };
        issues.push(issue);
        return { rows: [issue] };
      }
      
      // Handle get issues
      if (text.includes('SELECT i.*, u.full_name as citizen_name FROM issues i')) {
        const issuesWithCitizen = issues.map(issue => {
          const citizen = users.find(u => u.id === issue.citizen_id);
          return {
            ...issue,
            citizen_name: citizen ? citizen.full_name : 'Unknown'
          };
        });
        return { rows: issuesWithCitizen };
      }
      
      // Handle get single issue
      if (text.includes('SELECT * FROM issues WHERE id')) {
        const id = params[0];
        const issue = issues.find(i => i.id === parseInt(id));
        return { rows: issue ? [issue] : [] };
      }
      
      // Handle update issue status
      if (text.includes('UPDATE issues SET status')) {
        const [status, id] = params;
        const issue = issues.find(i => i.id === parseInt(id));
        if (issue) {
          issue.status = status;
          issue.updated_at = new Date();
          return { rows: [issue], rowCount: 1 };
        }
        return { rows: [], rowCount: 0 };
      }
      
      // Handle get issues by citizen
      if (text.includes('SELECT * FROM issues WHERE citizen_id')) {
        const citizen_id = params[0];
        const userIssues = issues.filter(i => i.citizen_id === parseInt(citizen_id));
        return { rows: userIssues };
      }
      
      // Handle count queries
      if (text.includes('SELECT COUNT(*) as count FROM issues')) {
        if (text.includes("WHERE status = 'open'")) {
          const count = issues.filter(i => i.status === 'open').length;
          return { rows: [{ count: count.toString() }] };
        }
        if (text.includes("WHERE status = 'resolved'")) {
          const count = issues.filter(i => i.status === 'resolved').length;
          return { rows: [{ count: count.toString() }] };
        }
        return { rows: [{ count: issues.length.toString() }] };
      }
      
      // Handle health check or any other query
      if (text.includes('SELECT NOW()') || text.includes('SELECT 1')) {
        return { rows: [{ now: new Date() }] };
      }
      
      // Default response for unhandled queries
      console.log('Unhandled mock query:', text);
      return { rows: [] };
      
    } catch (error) {
      console.error('Mock DB Error:', error);
      throw error;
    }
  },
  
  // Mock pool methods
  connect: async () => {
    return {
      query: mockPool.query,
      release: () => {}
    };
  },
  
  end: () => {
    console.log('Mock database connection closed');
  }
};

// Add some sample data for testing
const sampleUser = {
  id: userIdCounter++,
  email: 'demo@example.com',
  password_hash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBKWCyTNW8K4Ge', // 'password123'
  role: 'citizen',
  full_name: 'Demo User',
  created_at: new Date(),
  updated_at: new Date()
};
users.push(sampleUser);

const sampleAuthority = {
  id: userIdCounter++,
  email: 'authority@demo.com',
  password_hash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBKWCyTNW8K4Ge', // 'password123'
  role: 'authority',
  full_name: 'Authority User',
  created_at: new Date(),
  updated_at: new Date()
};
users.push(sampleAuthority);

// Add sample issues
const sampleIssue = {
  id: issueIdCounter++,
  title: 'Pothole on Main Street',
  description: 'Large pothole causing traffic issues',
  category: 'infrastructure',
  priority: 'high',
  status: 'open',
  location_lat: 40.7128,
  location_lng: -74.0060,
  location_address: '123 Main Street, New York, NY',
  citizen_id: sampleUser.id,
  created_at: new Date(),
  updated_at: new Date()
};
issues.push(sampleIssue);

module.exports = mockPool;
