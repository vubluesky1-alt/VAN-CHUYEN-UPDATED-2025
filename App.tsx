import React, { useState, useEffect, useCallback } from 'react';
import { ShippingRequest, UserPermission, Team } from './types';
import Header from './components/Header';
import ShippingForm from './components/ShippingForm';
import RequestSummary from './components/RequestSummary';
import PermissionsModal from './components/PermissionsModal';
import Login from './components/Login';
import Notification from './components/Notification';

// Mock current user - in a real app, this would come from an auth context
const ADMIN_EMAIL = 'vu@blueskycorp.com.vn';

const App: React.FC = () => {
    const [requests, setRequests] = useState<ShippingRequest[]>([]);
    const [view, setView] = useState<'form' | 'summary'>('summary');
    const [editingRequest, setEditingRequest] = useState<ShippingRequest | null>(null);
    const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState<UserPermission | null>(null);
    const [notification, setNotification] = useState<string | null>(null);
    
    const [permissions, setPermissions] = useState<UserPermission[]>(() => {
        try {
            const storedPerms = localStorage.getItem('userPermissions');
            if (storedPerms) return JSON.parse(storedPerms);
        } catch (error) {
            console.error("Failed to parse permissions from localStorage", error);
        }
        return [
             { id: '1', email: ADMIN_EMAIL, name: 'Admin Vu', role: 'Admin', canCreate: true, canEdit: true, canDelete: true, canExport: true, canGrant: true },
             { id: '2', email: 'loan@bsc.com', name: 'Trần Thị Loan', role: 'User', assignedTeam: 'Loan', canCreate: true, canEdit: true, canDelete: false, canExport: true, canGrant: false },
             { id: '3', email: 'lap@bsc.com', name: 'Nguyễn Văn Lập', role: 'User', assignedTeam: 'Lập', canCreate: true, canEdit: false, canDelete: false, canExport: false, canGrant: false },
        ];
    });

    useEffect(() => {
        try {
            const storedRequests = localStorage.getItem('shippingRequests');
            if (storedRequests) {
                setRequests(JSON.parse(storedRequests));
            }
        } catch (error) {
            console.error("Failed to parse shipping requests from localStorage", error);
        }
    }, []);

    const updateLocalStorage = (updatedRequests: ShippingRequest[]) => {
        localStorage.setItem('shippingRequests', JSON.stringify(updatedRequests));
    };

    const updatePermissionsLocalStorage = (updatedPermissions: UserPermission[]) => {
        localStorage.setItem('userPermissions', JSON.stringify(updatedPermissions));
    }
    
    const handleSaveRequest = (request: ShippingRequest) => {
        let updatedRequests;
        let notificationMessage = '';
        const audio = new Audio('data:audio/mpeg;base64,SUQzBAAAAAABEVRYWFgAAAAtAAADY29tbWVudABCaWdTb3VuZEJhbmsuY29tIC8gUmVjb3JkZWQtLCxtYWRlLHdpdGgsbW96aWxsYS9maXJlZm94lACZAAYANEMAAAAATEFNRTMuOTkuNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV');
        audio.play();
        if (editingRequest) {
            updatedRequests = requests.map(r => r.id === request.id ? {
                ...request, 
                updatedAt: new Date().toISOString(),
                history: [...r.history, { action: 'edited', user: currentUser?.name || 'Unknown', timestamp: new Date().toISOString()}]
            } : r);
            notificationMessage = `Yêu cầu cho dự án "${request.projectName}" đã được cập nhật.`;
        } else {
            updatedRequests = [...requests, {
                ...request, 
                id: Date.now().toString(), 
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                history: [{ action: 'created', user: currentUser?.name || 'Unknown', timestamp: new Date().toISOString()}]
            }];
             notificationMessage = `Yêu cầu mới cho dự án "${request.projectName}" đã được tạo.`;
        }
        setRequests(updatedRequests);
        updateLocalStorage(updatedRequests);
        setEditingRequest(null);
        setView('summary');
        setNotification(notificationMessage);
    };

    const handleEditRequest = (id: string) => {
        if (!currentUser?.canEdit) {
            alert('Bạn không có quyền sửa yêu cầu này.');
            return;
        }
        const requestToEdit = requests.find(r => r.id === id);
        if (requestToEdit) {
            setEditingRequest(requestToEdit);
            setView('form');
        }
    };
    
    const handleDeleteRequest = (id: string) => {
        if (!currentUser?.canDelete) {
            alert('Bạn không có quyền xoá yêu cầu này.');
            return;
        }
        if (window.confirm('Bạn có chắc chắn muốn xoá yêu cầu này không?')) {
            const updatedRequests = requests.map((r): ShippingRequest => r.id === id ? {
                ...r,
                status: 'deleted',
                updatedAt: new Date().toISOString(),
                history: [...r.history, { action: 'deleted', user: currentUser?.name || 'Unknown', timestamp: new Date().toISOString()}]
            } : r);
            setRequests(updatedRequests);
            updateLocalStorage(updatedRequests);
            setNotification(`Một yêu cầu đã được xoá.`);
        }
    };

    const handleCreateNew = () => {
        if (!currentUser?.canCreate) {
            alert('Bạn không có quyền tạo yêu cầu mới.');
            return;
        }
        setEditingRequest(null);
        setView('form');
    }
    
    const handleLogin = (email: string) => {
        const user = permissions.find(p => p.email.toLowerCase() === email.toLowerCase());
        if (user) {
            setCurrentUser(user);
        } else {
            alert('Email không hợp lệ hoặc bạn không có quyền truy cập.');
        }
    };

    const handleLogout = () => {
        setCurrentUser(null);
        setView('summary');
    };

    const handleSavePermissions = (newPermissions: UserPermission[]) => {
        setPermissions(newPermissions);
        updatePermissionsLocalStorage(newPermissions);
        setIsPermissionsModalOpen(false);
        alert('Cập nhật quyền thành công!');
    };

    if (!currentUser) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <div className="min-h-screen bg-sky-100 text-gray-800">
            <Header onLogout={handleLogout} currentUser={currentUser} />
            <main className="container mx-auto p-4 md:p-8">
                {view === 'summary' && (
                    <div className="flex justify-end mb-4 gap-4">
                        {currentUser.canGrant && (
                            <button 
                                onClick={() => setIsPermissionsModalOpen(true)}
                                className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                            >
                                Trao Quyền
                            </button>
                        )}
                        {currentUser.canCreate && (
                            <button 
                                onClick={handleCreateNew}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                            >
                                + Tạo Yêu Cầu Mới
                            </button>
                        )}
                    </div>
                )}

                {view === 'form' ? (
                    <ShippingForm 
                        onSave={handleSaveRequest} 
                        initialData={editingRequest}
                        onCancel={() => setView('summary')}
                        currentUser={currentUser}
                    />
                ) : (
                    <RequestSummary 
                        requests={requests} 
                        onEdit={handleEditRequest} 
                        onDelete={handleDeleteRequest}
                        currentUser={currentUser}
                    />
                )}
            </main>
            {isPermissionsModalOpen && currentUser.canGrant && (
                <PermissionsModal 
                    permissions={permissions}
                    onSave={handleSavePermissions}
                    onClose={() => setIsPermissionsModalOpen(false)} 
                />
            )}
            <Notification message={notification} onDismiss={() => setNotification(null)} />
        </div>
    );
};

export default App;