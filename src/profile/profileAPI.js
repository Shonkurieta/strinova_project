// profileAPI.js

export const fetchProfileData = async (token) => {
  try {
    const response = await fetch('http://localhost:3001/api/profile', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch profile data');
    }

    const profileData = await response.json();
    return profileData;
  } catch (error) {
    console.error('Error fetching profile data:', error);
    throw error;
  }
};

export const updateProfile = async (profileData, token) => {
  try {
    const response = await fetch('http://localhost:3001/api/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(profileData)
    });

    if (!response.ok) {
      throw new Error('Failed to update profile');
    }

    const updatedProfileData = await response.json();
    return updatedProfileData;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
};

export const checkNicknameAvailability = async (nickname, token) => {
  try {
    const response = await fetch('http://localhost:3001/api/check-nickname', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ nickname })
    });

    if (!response.ok) {
      throw new Error('Failed to check nickname');
    }

    return await response.json();
  } catch (error) {
    console.error('Error checking nickname:', error);
    throw error;
  }
};