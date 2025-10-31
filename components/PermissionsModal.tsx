import React, { useState } from 'react';
import type { UserPermission, Team } from '../types';
import { TEAMS_OPTIONS } from '../constants';

interface PermissionsModalProps {
    permissions: UserPermission[];
    onSave: (permissions: UserPermission[]) => void;
    onClose: () => void;
}

const emptyNewUser: Omit<UserPermission, 'id' | 'role'> = {
    email: '',
    name: '',
    assignedTeam: 'Lập',
    canCreate: true,
    canEdit: false,
    canDelete: false,
    canExport: false,
    canGrant: false,
};

const PermissionsModal: React.FC<PermissionsModalProps> = ({ permissions: initialPermissions, onSave, onClose }) => {
    const [permissions, setPermissions] = useState<UserPermission[]>(initialPermissions);
    const [newUser, setNewUser] = useState(emptyNewUser);
    
    const handlePermissionChange = (userId: string, permission: keyof Omit<UserPermission, 'id' | 'name' | 'role' | 'email' | 'assignedTeam'>, value: boolean) => {
        setPermissions(prev => prev.map(user => 
            user.id === userId ? { ...user, [permission]: value } : user
        ));
    };

    const handleAddUserChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            setNewUser(prev => ({...prev, [name]: checked }));
        } else {
            setNewUser(prev => ({...prev, [name]: value }));
        }
    };
    
    const handleAddNewUser = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUser.email || !newUser.name) {
            alert('Vui lòng nhập email và tên người dùng.');
            return;
        }
        if (permissions.some(p => p.email.toLowerCase() === newUser.email.toLowerCase())) {
            alert('Email này đã tồn tại.');
            return;
        }

        const userToAdd: UserPermission = {
            ...newUser,
            id: Date.now().toString(),
            role: 'User',
        };
        setPermissions(prev => [...prev, userToAdd]);
        setNewUser(emptyNewUser);
    };

    const handleDeleteUser = (userId: string) => {
        if (window.confirm('Bạn có chắc muốn xoá quyền của người dùng này?')) {
            setPermissions(prev => prev.filter(user => user.id !== userId));
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
                <div className="p-6 border-b">
                    <h2 className="text-2xl font-bold text-blue-700">Quản Lý Quyền Truy Cập</h2>
                </div>

                {/* Add New User Form */}
                <form onSubmit={handleAddNewUser} className="p-6 border-b bg-gray-50">
                    <h3 className="text-lg font-semibold mb-3">Thêm người dùng mới</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4 items-end">
                        <input name="name" value={newUser.name} onChange={handleAddUserChange} placeholder="Tên người dùng" className="p-2 border rounded"/>
                        <input name="email" value={newUser.email} onChange={handleAddUserChange} placeholder="Email" type="email" className="p-2 border rounded"/>
                        <select name="assignedTeam" value={newUser.assignedTeam} onChange={handleAddUserChange} className="p-2 border rounded">
                            {TEAMS_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <div className="flex items-center justify-center gap-4 text-sm col-span-1 md:col-span-2 lg:col-span-2">
                             <label><input type="checkbox" name="canCreate" checked={newUser.canCreate} onChange={handleAddUserChange} className="mr-1"/>Tạo</label>
                             <label><input type="checkbox" name="canEdit" checked={newUser.canEdit} onChange={handleAddUserChange} className="mr-1"/>Sửa</label>
                             <label><input type="checkbox" name="canDelete" checked={newUser.canDelete} onChange={handleAddUserChange} className="mr-1"/>Xoá</label>
                             <label><input type="checkbox" name="canExport" checked={newUser.canExport} onChange={handleAddUserChange} className="mr-1"/>Xuất</label>
                        </div>
                        <button type="submit" className="bg-green-500 text-white p-2 rounded hover:bg-green-600">Thêm (Submit)</button>
                    </div>
                </form>

                <div className="p-6 overflow-y-auto">
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="text-left py-3 px-4 font-semibold text-sm">Người Dùng</th>
                                    <th className="text-left py-3 px-4 font-semibold text-sm">Team</th>
                                    <th className="text-center py-3 px-4 font-semibold text-sm">Tạo YC</th>
                                    <th className="text-center py-3 px-4 font-semibold text-sm">Sửa</th>
                                    <th className="text-center py-3 px-4 font-semibold text-sm">Xoá</th>
                                    <th className="text-center py-3 px-4 font-semibold text-sm">Xuất File</th>
                                    <th className="text-center py-3 px-4 font-semibold text-sm">Hành động</th>
                                </tr>
                            </thead>
                            <tbody className="text-gray-700">
                                {permissions.map(user => (
                                    <tr key={user.id} className="border-b border-gray-200">
                                        <td className="py-3 px-4">
                                            <div className="font-bold">{user.name}</div>
                                            <div className="text-xs text-gray-500">{user.email} ({user.role})</div>
                                        </td>
                                        <td className="py-3 px-4 text-sm">{user.assignedTeam || 'N/A'}</td>
                                        {user.role === 'Admin' ? (
                                            <td colSpan={5} className="text-center text-sm text-gray-500 italic">Toàn quyền truy cập</td>
                                        ) : (
                                            <>
                                                <td className="text-center py-3 px-4"><input type="checkbox" checked={user.canCreate} onChange={(e) => handlePermissionChange(user.id, 'canCreate', e.target.checked)} className="h-5 w-5"/></td>
                                                <td className="text-center py-3 px-4"><input type="checkbox" checked={user.canEdit} onChange={(e) => handlePermissionChange(user.id, 'canEdit', e.target.checked)} className="h-5 w-5"/></td>
                                                <td className="text-center py-3 px-4"><input type="checkbox" checked={user.canDelete} onChange={(e) => handlePermissionChange(user.id, 'canDelete', e.target.checked)} className="h-5 w-5"/></td>
                                                <td className="text-center py-3 px-4"><input type="checkbox" checked={user.canExport} onChange={(e) => handlePermissionChange(user.id, 'canExport', e.target.checked)} className="h-5 w-5"/></td>
                                                <td className="text-center py-3 px-4">
                                                     <button onClick={() => handleDeleteUser(user.id)} className="text-red-500 hover:text-red-700 text-sm font-semibold">Xoá Quyền</button>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="p-6 border-t mt-auto flex justify-end space-x-3">
                    <button onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-6 rounded-lg transition duration-300">
                        Đóng
                    </button>
                    <button onClick={() => onSave(permissions)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition duration-300">
                        Lưu Thay Đổi
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PermissionsModal;