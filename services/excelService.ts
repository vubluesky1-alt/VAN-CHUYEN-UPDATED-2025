import type { ShippingRequest } from '../types';

declare const XLSX: any;

export const exportToExcel = (requests: ShippingRequest[], fileName: string = 'danh-sach-van-chuyen.xlsx') => {
    const activeRequests = requests.filter(r => r.status !== 'deleted');

    const dataToExport = activeRequests.map(req => ({
        'Ngày Yêu Cầu': new Date(req.createdAt).toLocaleDateString('vi-VN'),
        'Giờ Yêu Cầu': new Date(req.createdAt).toLocaleTimeString('vi-VN'),
        'Team': req.team,
        'Mã Dự Án': req.projectCode,
        'Tên Dự Án': req.projectName,
        'Loại Hình Vận Chuyển': req.shippingType === 'Khác' ? req.shippingTypeOther : req.shippingType,
        'Món Hàng': req.itemType === 'Khác' ? req.itemTypeOtherDescription : req.itemType,
        'Nơi Đến': req.deliveryAddress,
        'Nhà Cung Cấp (Nơi lấy)': req.pickupAddress,
        'Số Tiền Đề Nghị': req.suggestedPrice || '',
        'Người Yêu Cầu': req.requesterName,
        'Trạng Thái': req.status === 'deleted' ? 'Đã Xoá' : 'Hoạt động',
    }));

    if (dataToExport.length === 0) {
        alert("Không có dữ liệu để xuất.");
        return;
    }

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);

    // Add auto-filter to all columns
    const range = XLSX.utils.decode_range(worksheet['!ref']);
    worksheet['!autofilter'] = { ref: XLSX.utils.encode_range(range) };
    
    // Auto-fit column widths
    const columnWidths = Object.keys(dataToExport[0]).map(key => ({
        wch: Math.max(
            key.length,
            ...dataToExport.map(row => (row[key as keyof typeof row] ? row[key as keyof typeof row].toString().length : 0))
        )
    }));
    worksheet['!cols'] = columnWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Yêu Cầu Vận Chuyển');
    XLSX.writeFile(workbook, fileName);
};