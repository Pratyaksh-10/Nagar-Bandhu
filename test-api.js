// Quick test script to check issues API
const fetch = require('node-fetch');

async function testIssuesAPI() {
  try {
    // Test login first
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'john.doe@city.gov',
        password: 'password123'
      })
    });

    if (!loginResponse.ok) {
      console.log('Login failed:', await loginResponse.text());
      return;
    }

    const loginData = await loginResponse.json();
    console.log('Login successful');
    
    // Test issues API
    const issuesResponse = await fetch('http://localhost:5000/api/issues', {
      headers: {
        'Authorization': `Bearer ${loginData.token}`,
        'Content-Type': 'application/json',
      }
    });

    if (!issuesResponse.ok) {
      console.log('Issues API failed:', await issuesResponse.text());
      return;
    }

    const issuesData = await issuesResponse.json();
    console.log('Issues found:', issuesData.data.length);
    console.log('Sample issue:', JSON.stringify(issuesData.data[0], null, 2));

  } catch (error) {
    console.error('Test error:', error.message);
  }
}

testIssuesAPI();
