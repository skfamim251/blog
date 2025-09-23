// User entity for backend API integration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class User {
  static async me() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token');
      }

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }

      const user = await response.json();
      return {
        id: user._id,
        email: user.email,
        full_name: user.name,
        avatar_url: user.avatar,
        created_at: user.createdAt
      };
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  }

  static async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Store token
      localStorage.setItem('token', data.token);
      
      return {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.name,
        avatar_url: data.user.avatar
      };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  static async register(name, email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Store token
      localStorage.setItem('token', data.token);
      
      return {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.name,
        avatar_url: data.user.avatar
      };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  static async loginWithRedirect(redirectUrl) {
    // For now, redirect to a login page
    window.location.href = `/login?redirect=${encodeURIComponent(redirectUrl)}`;
  }

  static async logout() {
    try {
      localStorage.removeItem('token');
      return true;
    } catch (error) {
      console.error('Logout error:', error);
      return false;
    }
  }
}

export { User }
