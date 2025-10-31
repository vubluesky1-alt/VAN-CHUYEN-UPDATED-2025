import React, { useState, useMemo } from 'react';
import type { ShippingRequest, UserPermission } from '../types';
import { exportToExcel } from '../services/excelService';

interface RequestSummaryProps {
    requests: ShippingRequest[];
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
    currentUser: UserPermission;
}

type ViewType = 'date' | 'team' | 'carrier' | 'destination';

const RequestSummary: React.FC<RequestSummaryProps> = ({ requests, onEdit, onDelete, currentUser }) => {
    const [viewType, setViewType] = useState<ViewType>('date');
    const [showAll, setShowAll] = useState(false);

    const displayRequests = useMemo(() => {
        let userVisibleRequests = requests;
        // Filter by user's team if not an admin
        if (currentUser.role !== 'Admin' && currentUser.assignedTeam) {
            userVisibleRequests = requests.filter(r => r.team === currentUser.assignedTeam);
        }

        const sortedRequests = userVisibleRequests
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        if (showAll) {
            return sortedRequests;
        }

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return sortedRequests.filter(r => r.status !== 'deleted' && new Date(r.createdAt) >= sevenDaysAgo);
    }, [requests, currentUser, showAll]);
    
    const renderActions = (request: ShippingRequest) => {
        if (request.status === 'deleted') {
            return <span className="italic">Đã xoá</span>;
        }
        return (
            <div className="flex space-x-2 whitespace-nowrap">
                {currentUser.canEdit && <button onClick={() => onEdit(request.id)} className="text-blue-600 hover:text-blue-900 font-semibold">Sửa</button>}
                {currentUser.canDelete && <button onClick={() => onDelete(request.id)} className="text-red-600 hover:text-red-900 font-semibold">Xoá</button>}
            </div>
        );
    };

    const renderTable = () => {
        let headers: string[] = [];
        
        const getRowForRequest = (r: ShippingRequest): (string | React.ReactNode)[] => {
            switch (viewType) {
                case 'date':
                    return [
                        new Date(r.createdAt).toLocaleDateString('vi-VN'),
                        new Date(r.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute:'2-digit' }),
                        r.team,
                        r.projectName,
                        r.requesterName,
                        r.recipientName,
                        r.itemType === 'Khác' ? r.itemTypeOtherDescription : r.itemType,
                        r.deliveryAddress,
                        r.shippingType === 'Khác' ? r.shippingTypeOther : r.shippingType,
                        renderActions(r)
                    ];
                case 'team':
                    return [
                        r.team,
                        r.projectName,
                        r.itemType === 'Khác' ? r.itemTypeOtherDescription : r.itemType,
                        r.deliveryAddress,
                        r.shippingType === 'Khác' ? r.shippingTypeOther : r.shippingType,
                        r.requesterName,
                        renderActions(r)
                    ];
                case 'carrier':
                     return [
                        r.pickupDate,
                        r.projectName,
                        r.team,
                        r.deliveryAddress,
                        r.shippingType === 'Khác' ? r.shippingTypeOther : r.shippingType,
                        renderActions(r)
                    ];
                case 'destination':
                    return [
                        r.deliveryAddress,
                        r.suggestedCarrier || 'Chưa chỉ định',
                        r.shippingType === 'Khác' ? r.shippingTypeOther : r.shippingType,
                        r.deliveryDate,
                        r.projectName,
                        r.requesterName,
                        renderActions(r)
                    ];
                default:
                    return [];
            }
        };

        switch (viewType) {
            case 'date':
                headers = ['Ngày Yêu Cầu', 'Giờ Yêu Cầu', 'Team', 'Dự Án', 'Người Yêu Cầu', 'Người Nhận', 'Loại Hàng', 'Nơi Nhận', 'Loại Hình Vận Chuyển', 'Hành Động'];
                break;
            case 'team':
                headers = ['Team', 'Dự Án', 'Loại Hàng', 'Nơi Nhận', 'Loại Hình Vận Chuyển', 'Người Yêu Cầu', 'Hành Động'];
                break;
            case 'carrier':
                headers = ['Ngày Lấy', 'Dự Án', 'Team', 'Nơi Giao', 'Loại Hình', 'Hành Động'];
                break;
            case 'destination':
                headers = ['Nơi Nhận', 'Đơn Vị Vận Chuyển', 'Loại Hình', 'Ngày Giao', 'Dự Án', 'Người Yêu Cầu', 'Hành Động'];
                break;
        }

        return (
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white rounded-lg shadow">
                    <thead className="bg-blue-600 text-white">
                        <tr>
                            {headers.map(h => <th key={h} className="text-left py-3 px-4 uppercase font-semibold text-sm whitespace-nowrap">{h}</th>)}
                        </tr>
                    </thead>
                    <tbody className="text-gray-700">
                        {displayRequests.length > 0 ? displayRequests.map((request) => {
                            let rowClassName = 'border-b border-gray-200 transition-colors duration-200';
                            if (request.status === 'deleted') {
                                rowClassName += ' bg-red-50 hover:bg-red-100 text-gray-500';
                            } else {
                                rowClassName += ' bg-green-50 hover:bg-green-100';
                            }
                            return (
                                <tr key={request.id} className={rowClassName}>
                                    {getRowForRequest(request).map((cell, cellIndex) => 
                                        <td key={cellIndex} className="py-3 px-4 text-sm align-top">{cell}</td>
                                    )}
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan={headers.length} className="text-center py-4">Chưa có yêu cầu nào.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        );
    };

    const viewOptions: { key: ViewType, label: string }[] = [
        { key: 'date', label: 'Cập nhật theo ngày' },
        { key: 'team', label: 'Cập nhật theo team' },
        { key: 'carrier', label: 'Cập nhật đơn vị vận chuyển' },
        { key: 'destination', label: 'Cập nhật theo nơi đến' },
    ];
    
    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="flex flex-wrap gap-2">
                    {viewOptions.map(opt => (
                        <button 
                            key={opt.key}
                            onClick={() => setViewType(opt.key)}
                            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${viewType === opt.key ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
                 <div className="flex flex-wrap gap-2 items-center">
                    <button 
                        onClick={() => setShowAll(prev => !prev)}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 text-sm"
                    >
                        {showAll ? 'Chỉ Hiện 7 Ngày Gần Nhất' : 'Hiển Thị Toàn Bộ'}
                    </button>
                    {currentUser.canExport && (
                        <button 
                            onClick={() => exportToExcel(requests)}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 text-sm"
                        >
                            Xuất Excel
                        </button>
                    )}
                 </div>
            </div>
            
            <h3 className="text-xl font-bold mb-4 text-blue-800">TỔNG HỢP YÊU CẦU ({showAll ? 'Toàn bộ' : '7 ngày gần nhất'})</h3>
            {renderTable()}
        </div>
    );
};

export default RequestSummary;