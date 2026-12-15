import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const ProfileContext = createContext(null);

export const ProfileProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/profile');
      if (response.data.success) {
        setProfile(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError(err.response?.data?.message || 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfile();
    } else {
      setProfile(null);
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Update Personal Details or Skills
  const updateGeneralProfile = async (type, data) => {
    try {
      const payload = { [type]: data };
      const response = await api.put('/profile', payload);
      if (response.data.success) {
        setProfile(response.data.data);
        return { success: true };
      }
    } catch (err) {
      console.error(`Error updating profile ${type}:`, err);
      return { success: false, message: err.response?.data?.message || `Failed to update ${type}` };
    }
  };

  // Generic helper for creating a sub-record (education, projects, etc.)
  const createSubRecord = async (endpoint, data) => {
    try {
      const response = await api.post(`/profile/${endpoint}`, data);
      if (response.data.success) {
        // Refetch complete profile to keep state unified
        await fetchProfile();
        return { success: true, data: response.data.data };
      }
    } catch (err) {
      console.error(`Error creating ${endpoint}:`, err);
      return { success: false, message: err.response?.data?.message || `Failed to add ${endpoint}` };
    }
  };

  // Generic helper for updating a sub-record
  const updateSubRecord = async (endpoint, id, data) => {
    try {
      const response = await api.put(`/profile/${endpoint}/${id}`, data);
      if (response.data.success) {
        await fetchProfile();
        return { success: true, data: response.data.data };
      }
    } catch (err) {
      console.error(`Error updating ${endpoint}:`, err);
      return { success: false, message: err.response?.data?.message || `Failed to update ${endpoint}` };
    }
  };

  // Generic helper for deleting a sub-record
  const deleteSubRecord = async (endpoint, id) => {
    try {
      const response = await api.delete(`/profile/${endpoint}/${id}`);
      if (response.data.success) {
        await fetchProfile();
        return { success: true };
      }
    } catch (err) {
      console.error(`Error deleting ${endpoint}:`, err);
      return { success: false, message: err.response?.data?.message || `Failed to delete ${endpoint}` };
    }
  };

  return (
    <ProfileContext.Provider
      value={{
        profile,
        loading,
        error,
        fetchProfile,
        updatePersonal: (data) => updateGeneralProfile('personal', data),
        updateSkills: (data) => updateGeneralProfile('skills', data),
        // Education
        addEducation: (data) => createSubRecord('education', data),
        editEducation: (id, data) => updateSubRecord('education', id, data),
        deleteEducation: (id) => deleteSubRecord('education', id),
        // Projects
        addProject: (data) => createSubRecord('projects', data),
        editProject: (id, data) => updateSubRecord('projects', id, data),
        deleteProject: (id) => deleteSubRecord('projects', id),
        // Experience
        addExperience: (data) => createSubRecord('experience', data),
        editExperience: (id, data) => updateSubRecord('experience', id, data),
        deleteExperience: (id) => deleteSubRecord('experience', id),
        // Internships
        addInternship: (data) => createSubRecord('internships', data),
        editInternship: (id, data) => updateSubRecord('internships', id, data),
        deleteInternship: (id) => deleteSubRecord('internships', id),
        // Certifications
        addCertification: (data) => createSubRecord('certifications', data),
        editCertification: (id, data) => updateSubRecord('certifications', id, data),
        deleteCertification: (id) => deleteSubRecord('certifications', id),
        // Achievements
        addAchievement: (data) => createSubRecord('achievements', data),
        editAchievement: (id, data) => updateSubRecord('achievements', id, data),
        deleteAchievement: (id) => deleteSubRecord('achievements', id),
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};
