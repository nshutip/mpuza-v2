import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProfileForm from '../../components/patient/ProfileForm';

const Profile = () => {
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('/api/patient/profile');
        setPatientData(res.data);
      } catch (err) {
        setMessage({ type: 'error', text: 'Failed to load profile.' });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSubmit = async (updatedData) => {
    setSaving(true);
    setMessage(null);
    try {
      await axios.put('/api/patient/profile', updatedData);
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Update failed. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-gray-600">Loading profile...</div>;

  return (
    <div className="max-w-xl mx-auto p-4">
      <h2 className="text-xl font-semibold mb-4 text-center">My Profile</h2>

      {message && (
        <div
          className={`mb-4 p-3 rounded ${
            message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}

      <ProfileForm data={patientData} onSubmit={handleSubmit} loading={saving} />
    </div>
  );
};

export default Profile;
