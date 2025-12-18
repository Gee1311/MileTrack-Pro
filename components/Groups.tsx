import React, { useState, useEffect } from 'react';
import { Group, AppSettings, GroupMember } from '../types';
import { getGroups, saveGroup, updateGroup, deleteGroup } from '../services/storageService';
import { useAuth } from '../contexts/AuthContext';
import { formatDistance, downloadCSV } from '../utils/geo';
import { Users, Plus, Copy, Trash2, ArrowRight, UserPlus, Check, X, Shield, ChevronLeft, QrCode, Share2, Link, FileText } from 'lucide-react';

interface GroupsProps {
  settings: AppSettings;
}

const Groups: React.FC<GroupsProps> = ({ settings }) => {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [view, setView] = useState<'list' | 'create' | 'details'>('list');
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  
  // Create Form State
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  // Invite State
  const [copied, setCopied] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = () => {
    setGroups(getGroups());
  };

  const handleCreate = () => {
    if (!newGroupName.trim()) return;

    const newGroup: Group = {
      id: crypto.randomUUID(),
      name: newGroupName,
      description: newGroupDesc,
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      members: [
        { 
          id: user?.id || 'unknown', 
          name: user?.name || 'You', 
          role: 'admin', 
          joinedAt: Date.now(), 
          contributionDistance: 0 
        }
      ],
      createdBy: user?.id || 'unknown',
      totalDistance: 0,
      createdAt: Date.now()
    };

    saveGroup(newGroup);
    setNewGroupName('');
    setNewGroupDesc('');
    setView('list');
    loadGroups();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this group?')) {
      deleteGroup(id);
      if (selectedGroup?.id === id) {
        setView('list');
        setSelectedGroup(null);
      }
      loadGroups();
    }
  };

  const openGroup = (group: Group) => {
    setSelectedGroup(group);
    setView('details');
  };

  const copyInviteCode = () => {
    if (selectedGroup) {
      navigator.clipboard.writeText(selectedGroup.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Share Logic
  const getShareUrl = () => {
    if (!selectedGroup) return '';
    return `${window.location.origin}${window.location.pathname}?invite=${selectedGroup.inviteCode}`;
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getShareUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share && selectedGroup) {
      try {
        await navigator.share({
          title: `Join ${selectedGroup.name}`,
          text: `Join my group "${selectedGroup.name}" on MileTrack using code: ${selectedGroup.inviteCode}`,
          url: getShareUrl()
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
        handleCopyLink();
    }
  };

  const handleExportGroup = () => {
    if (!selectedGroup) return;

    const headers = "Rank,Member Name,Role,Joined Date,Distance,Unit\n";
    // Sort members by distance desc for the export
    const sortedMembers = [...selectedGroup.members].sort((a, b) => b.contributionDistance - a.contributionDistance);
    
    const rows = sortedMembers.map((m, index) => {
        const date = new Date(m.joinedAt).toLocaleDateString();
        const dist = formatDistance(m.contributionDistance, settings.unit);
        // Sanitize name for CSV
        const name = m.name.replace(/"/g, '""');
        return `${index + 1},"${name}",${m.role},${date},${dist},${settings.unit}`;
    }).join("\n");

    downloadCSV(headers + rows, `group_${selectedGroup.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_export.csv`);
  };

  // Simulate adding a member for demo purposes
  const simulateAddMember = () => {
    if (!selectedGroup) return;
    
    const names = ['Sarah J.', 'Mike R.', 'Alex T.', 'Emily W.', 'David K.'];
    const existingNames = selectedGroup.members.map(m => m.name);
    const availableNames = names.filter(n => !existingNames.includes(n));
    
    if (availableNames.length === 0) {
        alert("Max demo members added!");
        return;
    }

    const randomName = availableNames[Math.floor(Math.random() * availableNames.length)];
    const randomDist = Math.floor(Math.random() * 500000); // Random distance up to 500km/miles equivalent meters

    const newMember: GroupMember = {
      id: crypto.randomUUID(),
      name: randomName,
      role: 'member',
      joinedAt: Date.now(),
      contributionDistance: randomDist
    };

    const updatedGroup = {
      ...selectedGroup,
      members: [...selectedGroup.members, newMember],
      totalDistance: selectedGroup.totalDistance + randomDist
    };

    updateGroup(updatedGroup);
    setSelectedGroup(updatedGroup);
    loadGroups();
  };

  // Renders
  if (view === 'create') {
    return (
      <div className="max-w-md mx-auto py-6 px-4">
        <div className="flex items-center mb-6">
          <button onClick={() => setView('list')} className="text-slate-400 hover:text-slate-600 mr-2 p-1 rounded-full hover:bg-slate-100">
             <ChevronLeft size={24} />
          </button>
          <h2 className="text-2xl font-bold text-slate-800">Create New Group</h2>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Group Name</label>
            <input 
              type="text" 
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="e.g. Sales Team Alpha"
              className="block w-full px-4 py-3 border-slate-200 rounded-xl focus:ring-slate-500 focus:border-slate-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Description (Optional)</label>
            <textarea 
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
              placeholder="What is this group for?"
              className="block w-full px-4 py-3 border-slate-200 rounded-xl focus:ring-slate-500 focus:border-slate-500"
              rows={3}
            />
          </div>
          
          <button 
            onClick={handleCreate}
            disabled={!newGroupName.trim()}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-slate-800 disabled:opacity-50 mt-4"
          >
            Create Group
          </button>
        </div>
      </div>
    );
  }

  if (view === 'details' && selectedGroup) {
      const sortedMembers = [...selectedGroup.members].sort((a, b) => b.contributionDistance - a.contributionDistance);

      return (
        <div className="pb-20 space-y-6">
            {/* Share Modal */}
            {showShareModal && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
                    onClick={() => setShowShareModal(false)}
                >
                    <div 
                        className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl scale-100" 
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-slate-800">Invite Members</h3>
                            <button onClick={() => setShowShareModal(false)} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
                                <X size={20} className="text-slate-600" />
                            </button>
                        </div>
                        
                        <div className="flex flex-col items-center space-y-6">
                            <div className="bg-white p-4 rounded-2xl border-2 border-slate-100 shadow-sm">
                                 <img 
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(getShareUrl())}`} 
                                    alt="QR Code" 
                                    className="w-48 h-48 rounded-lg"
                                 />
                            </div>
                            
                            <div className="text-center">
                                <p className="text-sm text-slate-500 mb-1">Scan to join</p>
                                <p className="font-bold text-slate-900 text-lg">{selectedGroup.name}</p>
                            </div>

                            <div className="w-full space-y-3">
                                <div className="flex items-center space-x-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs text-slate-400 mb-0.5">Share Link</div>
                                        <div className="text-sm font-medium text-slate-700 truncate">{getShareUrl()}</div>
                                    </div>
                                    <button onClick={handleCopyLink} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                                        {copied ? <Check size={20} /> : <Copy size={20} />}
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <button onClick={handleCopyLink} className="flex items-center justify-center space-x-2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors">
                                        <Link size={18} />
                                        <span>Copy</span>
                                    </button>
                                    <button onClick={handleNativeShare} className="flex items-center justify-center space-x-2 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors">
                                        <Share2 size={18} />
                                        <span>Share</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="bg-slate-900 text-white p-6 rounded-b-3xl -mx-4 -mt-4 shadow-lg mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                        <button onClick={() => setView('list')} className="text-white/70 hover:text-white mr-3">
                            <ChevronLeft size={24} />
                        </button>
                        <h2 className="text-xl font-bold">{selectedGroup.name}</h2>
                    </div>
                    <div className="flex space-x-2">
                         <button 
                            onClick={handleExportGroup}
                            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                            title="Export to CSV"
                        >
                            <FileText size={20} />
                        </button>
                        <button 
                            onClick={() => setShowShareModal(true)}
                            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                        >
                            <QrCode size={20} />
                        </button>
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                        <div className="text-xs text-white/60 uppercase font-semibold">Total Distance</div>
                        <div className="text-2xl font-bold">{formatDistance(selectedGroup.totalDistance, settings.unit)} <span className="text-sm font-normal">{settings.unit}</span></div>
                    </div>
                    <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                        <div className="text-xs text-white/60 uppercase font-semibold">Members</div>
                        <div className="text-2xl font-bold">{selectedGroup.members.length}</div>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-between bg-white/5 p-3 rounded-lg border border-white/10">
                    <div>
                        <div className="text-xs text-white/50 mb-1">Invite Code</div>
                        <div className="font-mono text-lg tracking-wider font-bold text-emerald-400">{selectedGroup.inviteCode}</div>
                    </div>
                    <div className="flex space-x-2">
                        <button 
                            onClick={copyInviteCode}
                            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                        >
                            {copied ? <Check size={20} className="text-emerald-400" /> : <Copy size={20} />}
                        </button>
                        <button 
                            onClick={() => setShowShareModal(true)}
                            className="p-2 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 rounded-lg transition-colors"
                        >
                            <Share2 size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Members List */}
            <div className="px-1">
                <div className="flex justify-between items-center mb-4 px-1">
                    <h3 className="font-bold text-slate-800 text-lg">Leaderboard</h3>
                    <button 
                        onClick={simulateAddMember}
                        className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors flex items-center"
                    >
                        <UserPlus size={14} className="mr-1" />
                        Add Demo Member
                    </button>
                </div>

                <div className="space-y-3">
                    {sortedMembers.map((member, index) => (
                        <div key={member.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {index + 1}
                                </div>
                                <div>
                                    <div className="font-semibold text-slate-800 flex items-center">
                                        {member.name}
                                        {member.role === 'admin' && <Shield size={12} className="ml-1 text-slate-400" fill="currentColor" />}
                                    </div>
                                    <div className="text-xs text-slate-400">
                                        Joined {new Date(member.joinedAt).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-slate-900">
                                    {formatDistance(member.contributionDistance, settings.unit)}
                                </div>
                                <div className="text-xs text-slate-500">{settings.unit}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            
            <div className="pt-8 px-4">
                 <button 
                    onClick={() => handleDelete(selectedGroup.id)}
                    className="w-full py-3 text-red-500 font-medium text-sm flex items-center justify-center space-x-2 opacity-60 hover:opacity-100"
                 >
                    <Trash2 size={16} />
                    <span>Delete Group</span>
                 </button>
            </div>
        </div>
      );
  }

  // List View
  return (
    <div className="py-6 space-y-6">
        <div className="flex justify-between items-center mb-2 px-1">
            <h2 className="text-2xl font-bold text-slate-800">Your Groups</h2>
            <button 
                onClick={() => setView('create')}
                className="bg-slate-900 text-white p-2 rounded-xl shadow-md hover:bg-slate-800 transition-colors"
            >
                <Plus size={24} />
            </button>
        </div>

        {groups.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                <Users size={48} className="mx-auto text-slate-300 mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-1">No groups yet</h3>
                <p className="text-slate-500 text-sm mb-6">Create a group to track mileage with your team.</p>
                <button 
                    onClick={() => setView('create')}
                    className="text-indigo-600 font-semibold text-sm hover:underline"
                >
                    Create your first group
                </button>
            </div>
        ) : (
            <div className="space-y-4">
                {groups.map(group => (
                    <div 
                        key={group.id} 
                        onClick={() => openGroup(group)}
                        className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all cursor-pointer group"
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-lg text-slate-800">{group.name}</h3>
                                {group.description && <p className="text-sm text-slate-500 line-clamp-1">{group.description}</p>}
                                <div className="flex items-center space-x-4 mt-3">
                                    <div className="flex items-center text-xs text-slate-400">
                                        <Users size={14} className="mr-1" />
                                        {group.members.length} members
                                    </div>
                                    <div className="flex items-center text-xs text-emerald-600 font-medium">
                                        {formatDistance(group.totalDistance, settings.unit)} {settings.unit} total
                                    </div>
                                </div>
                            </div>
                            <div className="text-slate-300 group-hover:text-indigo-600 transition-colors">
                                <ArrowRight size={20} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default Groups;