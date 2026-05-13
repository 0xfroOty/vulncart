import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [addrForm, setAddrForm] = useState({ label: 'Home', street: '', city: '', state: '', zip: '', is_default: false });
  const [addingAddr, setAddingAddr] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    axios.get('/api/users/profile').then(res => {
      setProfile(res.data);
      setForm({ name: res.data.name, phone: res.data.phone || '' });
    }).catch(() => {});
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    setMsg('');
    try {
      await axios.put('/api/users/profile', form);
      setMsg('Profile updated successfully!');
      setUser(u => ({ ...u, ...form }));
    } catch (err) {
      setMsg(err.response?.data?.error || 'Update failed');
    } finally { setSaving(false); }
  };

  const savePassword = async () => {
    setSaving(true);
    try {
      await axios.put('/api/users/password', passwords);
      setMsg('Password updated!');
      setPasswords({ current_password: '', new_password: '' });
    } catch (err) {
      setMsg(err.response?.data?.error || 'Password update failed');
    } finally { setSaving(false); }
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const res = await axios.post('/api/upload/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile(p => ({ ...p, avatar: res.data.avatar_url }));
      setMsg('Avatar updated!');
    } catch (err) {
      setMsg(err.response?.data?.error || 'Upload failed');
    }
  };

  const addAddress = async () => {
    try {
      await axios.post('/api/users/addresses', addrForm);
      const res = await axios.get('/api/users/addresses');
      setProfile(p => ({ ...p, addresses: res.data }));
      setAddrForm({ label: 'Home', street: '', city: '', state: '', zip: '', is_default: false });
      setAddingAddr(false);
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed to add address');
    }
  };

  const removeAddress = async (id) => {
    try {
      await axios.delete(`/api/users/addresses/${id}`);
      setProfile(p => ({ ...p, addresses: p.addresses.filter(a => a.id !== id) }));
    } catch {}
  };

  if (!profile) return <div className="max-w-2xl mx-auto px-4 py-12"><div className="card h-64 animate-pulse" /></div>;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter space-y-6">
      <h1 className="font-display text-2xl font-bold text-gray-900">My Profile</h1>

      {msg && (
        <div className={`p-3 rounded-lg text-sm ${msg.includes('success') || msg.includes('updated') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {msg}
        </div>
      )}

      {/* Avatar */}
      <div className="card p-6 flex items-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center overflow-hidden">
            {profile.avatar ? (
              <img src={profile.avatar} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl font-bold text-indigo-600">{profile.name?.[0]?.toUpperCase()}</span>
            )}
          </div>
          <button onClick={() => fileRef.current?.click()}
            className="absolute -bottom-1 -right-1 w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs shadow">
            ✏️
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
        </div>
        <div>
          <p className="font-semibold text-gray-900">{profile.name}</p>
          <p className="text-sm text-gray-500">{profile.email}</p>
          <p className="text-xs text-gray-400 mt-1">Member since {new Date(profile.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Personal Info */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Personal Information</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
            <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input type="email" value={profile.email} disabled className="input bg-gray-50 text-gray-500 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
            <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input" />
          </div>
          <button onClick={saveProfile} disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Password */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Change Password</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Password</label>
            <input type="password" value={passwords.current_password}
              onChange={e => setPasswords(p => ({ ...p, current_password: e.target.value }))} className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
            <input type="password" value={passwords.new_password}
              onChange={e => setPasswords(p => ({ ...p, new_password: e.target.value }))} className="input" />
          </div>
          <button onClick={savePassword} disabled={saving} className="btn-primary">Update Password</button>
        </div>
      </div>

      {/* Addresses */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Saved Addresses</h2>
          <button onClick={() => setAddingAddr(!addingAddr)} className="text-sm text-indigo-600 font-medium hover:underline">
            {addingAddr ? 'Cancel' : '+ Add New'}
          </button>
        </div>

        {addingAddr && (
          <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Label</label>
                <input type="text" value={addrForm.label} onChange={e => setAddrForm(a => ({ ...a, label: e.target.value }))} className="input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Street</label>
                <input type="text" value={addrForm.street} onChange={e => setAddrForm(a => ({ ...a, street: e.target.value }))} className="input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">City</label>
                <input type="text" value={addrForm.city} onChange={e => setAddrForm(a => ({ ...a, city: e.target.value }))} className="input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">State</label>
                <input type="text" value={addrForm.state} onChange={e => setAddrForm(a => ({ ...a, state: e.target.value }))} className="input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">ZIP</label>
                <input type="text" value={addrForm.zip} onChange={e => setAddrForm(a => ({ ...a, zip: e.target.value }))} className="input text-sm" />
              </div>
            </div>
            <button onClick={addAddress} className="btn-primary text-sm py-2">Save Address</button>
          </div>
        )}

        <div className="space-y-3">
          {profile.addresses?.map(addr => (
            <div key={addr.id} className="flex items-start justify-between p-3 border border-gray-200 rounded-lg">
              <div className="text-sm">
                <p className="font-medium text-gray-900">{addr.label} {addr.is_default ? <span className="badge bg-indigo-50 text-indigo-700 ml-1">Default</span> : null}</p>
                <p className="text-gray-600">{addr.street}, {addr.city}, {addr.state} {addr.zip}</p>
              </div>
              <button onClick={() => removeAddress(addr.id)} className="text-xs text-red-500 hover:text-red-700">Remove</button>
            </div>
          ))}
          {!profile.addresses?.length && !addingAddr && (
            <p className="text-sm text-gray-400">No addresses saved yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
