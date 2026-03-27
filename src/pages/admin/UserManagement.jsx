import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Users, Shield, User, Store } from 'lucide-react';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Lỗi khi tải danh sách người dùng:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleRoleChange = async (userId, newRole) => {
        try {
            await api.put(`/users/${userId}/role`, { role: newRole });
            toast.success('Đã cập nhật vai trò');
            setUsers(prev => prev.map(u => u.userID === userId ? { ...u, role: newRole } : u));
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-400">Đang tải...</div>;

    const getRoleIcon = (role) => {
        switch (role) {
            case 'Admin': return <Shield className="text-red-500" size={18} />;
            case 'Owner': return <Store className="text-yellow-500" size={18} />;
            default: return <User className="text-blue-500" size={18} />;
        }
    };

    return (
        <div className="space-y-6 mt-6">
            <div className="flex items-center gap-3">
                <Users className="text-primary" size={28} />
                <h2 className="text-2xl font-bold">Quản Lý Người Dùng</h2>
            </div>

            <div className="overflow-x-auto rounded-2xl glass border-white/10">
                <table className="w-full text-left whitespace-nowrap">
                    <thead className="bg-white/5 border-b border-white/10">
                        <tr>
                            <th className="p-4 font-medium text-gray-400">ID</th>
                            <th className="p-4 font-medium text-gray-400">Tên</th>
                            <th className="p-4 font-medium text-gray-400">Email</th>
                            <th className="p-4 font-medium text-gray-400">SĐT</th>
                            <th className="p-4 font-medium text-gray-400">Vai trò</th>
                            <th className="p-4 font-medium text-gray-400 text-right">Phân quyền</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {users.map(user => (
                            <tr key={user.userID} className="hover:bg-white/5 transition-colors">
                                <td className="p-4 text-gray-400">#{user.userID}</td>
                                <td className="p-4 font-medium">{user.fullName}</td>
                                <td className="p-4 text-gray-400">{user.email}</td>
                                <td className="p-4 text-gray-400">{user.phone || '-'}</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-2">
                                        {getRoleIcon(user.role)}
                                        <span>{user.role}</span>
                                    </div>
                                </td>
                                <td className="p-4 text-right">
                                    <select
                                        className="bg-black border border-white/20 rounded-lg px-3 py-2 outline-none focus:border-primary cursor-pointer text-sm"
                                        value={user.role}
                                        onChange={(e) => handleRoleChange(user.userID, e.target.value)}
                                        disabled={user.role === 'Admin'}
                                    >
                                        <option value="Booker">Booker (Người đặt sân)</option>
                                        <option value="Owner">Owner (Chủ sân)</option>
                                        <option value="Admin" disabled>Admin</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagement;
