import React, { useState, useEffect } from 'react';
import type { ShippingRequest, UserPermission, NoteType } from '../types';
import { TEAMS_OPTIONS, ITEM_TYPE_OPTIONS, SHIPPING_TYPE_OPTIONS } from '../constants';

interface ShippingFormProps {
    onSave: (request: ShippingRequest) => void;
    initialData: ShippingRequest | null;
    onCancel: () => void;
    currentUser: UserPermission;
}

const defaultState: Omit<ShippingRequest, 'history'> = {
    id: '',
    createdAt: '',
    updatedAt: '',
    team: 'Lập',
    projectCode: '',
    projectName: '',
    requesterName: '',
    requesterPhone: '',
    pickupDate: '',
    pickupTime: '',
    pickupAddress: '',
    pickupContactName: '',
    pickupContactPhone: '',
    recipientName: '',
    recipientPhone: '',
    deliveryDate: '',
    deliveryTime: '',
    deliveryAddress: '',
    itemType: 'Hàng Mẫu',
    dimensions: { length: '', width: '', height: '' },
    weight: '',
    packingRequired: 'no',
    noteType: '',
    shippingType: 'Nhanh',
    status: 'active',
};

const FormSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 border-b-2 border-blue-200 pb-2">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {children}
        </div>
    </div>
);

const InputField: React.FC<{ label: string, id: string, value: string | number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void, required?: boolean, type?: string, pattern?: string, title?: string, placeholder?: string, min?: string | number, step?: string, 'aria-invalid'?: boolean, 'aria-describedby'?: string }> = ({ label, id, required = false, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label} {required && <span className="text-red-500">*</span>}</label>
        <input id={id} name={id} required={required} {...props} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
    </div>
);

const formatPrice = (value: string): string => {
    if (!value) return '';
    const numberValue = parseInt(value.replace(/,/g, ''), 10);
    if (isNaN(numberValue)) return '';
    return numberValue.toLocaleString('en-US');
};

const TimePicker: React.FC<{ label: string, id: string, value: string, onChange: (newValue: string) => void, required?: boolean }> = ({ label, id, value, onChange, required }) => {
    const [hour, min, period] = value.split(/[: ]/);

    const handleTimeChange = (part: 'h' | 'm' | 'p', val: string) => {
        let newHour = part === 'h' ? val : (hour || '01');
        let newMin = part === 'm' ? val : (min || '00');
        let newPeriod = part === 'p' ? val : (period || 'SA');
        onChange(`${newHour}:${newMin} ${newPeriod}`);
    };

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label} {required && <span className="text-red-500">*</span>}</label>
            <div className="flex space-x-2">
                <select value={hour || '01'} onChange={(e) => handleTimeChange('h', e.target.value)} className="w-1/3 px-3 py-2 border border-gray-300 rounded-md shadow-sm">
                    {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(h => <option key={h} value={h}>{h}</option>)}
                </select>
                <select value={min || '00'} onChange={(e) => handleTimeChange('m', e.target.value)} className="w-1/3 px-3 py-2 border border-gray-300 rounded-md shadow-sm">
                    {['00', '15', '30', '45'].map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <select value={period || 'SA'} onChange={(e) => handleTimeChange('p', e.target.value)} className="w-1/3 px-3 py-2 border border-gray-300 rounded-md shadow-sm">
                    <option value="SA">SA</option>
                    <option value="CH">CH</option>
                </select>
            </div>
        </div>
    );
};


const ShippingForm: React.FC<ShippingFormProps> = ({ onSave, initialData, onCancel, currentUser }) => {
    const [formData, setFormData] = useState<Omit<ShippingRequest, 'history'>>(() => {
        const initialState = initialData || defaultState;
        if (!initialData && currentUser.role !== 'Admin' && currentUser.assignedTeam) {
            return { ...initialState, team: currentUser.assignedTeam };
        }
        return initialState;
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
             const initialState = defaultState;
            if (currentUser.role !== 'Admin' && currentUser.assignedTeam) {
                setFormData({ ...initialState, team: currentUser.assignedTeam });
            } else {
                setFormData(initialState);
            }
        }
    }, [initialData, currentUser]);

    const validatePhone = (phone: string) => {
        return /^0\d{9,10}$/.test(phone);
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.projectCode) newErrors.projectCode = 'Mã dự án không được để trống.';
        if (!formData.projectName) newErrors.projectName = 'Tên dự án không được để trống.';
        if (!formData.requesterName) newErrors.requesterName = 'Họ tên người yêu cầu không được để trống.';
        
        if (!formData.requesterPhone) newErrors.requesterPhone = 'Số điện thoại không được để trống.';
        else if (!validatePhone(formData.requesterPhone)) newErrors.requesterPhone = 'Số điện thoại phải bắt đầu bằng 0 và có 10-11 chữ số.';
        
        if (!formData.pickupAddress) newErrors.pickupAddress = 'Địa chỉ lấy hàng không được để trống.';
        if (!formData.pickupContactName) newErrors.pickupContactName = 'Người liên hệ lấy hàng không được để trống.';
        
        if (!formData.pickupContactPhone) newErrors.pickupContactPhone = 'Điện thoại liên hệ lấy hàng không được để trống.';
        else if (!validatePhone(formData.pickupContactPhone)) newErrors.pickupContactPhone = 'Số điện thoại phải bắt đầu bằng 0 và có 10-11 chữ số.';
        
        if (!formData.recipientName) newErrors.recipientName = 'Họ tên người nhận không được để trống.';
        
        if (!formData.recipientPhone) newErrors.recipientPhone = 'Số điện thoại người nhận không được để trống.';
        else if (!validatePhone(formData.recipientPhone)) newErrors.recipientPhone = 'Số điện thoại phải bắt đầu bằng 0 và có 10-11 chữ số.';

        if (!formData.deliveryAddress) newErrors.deliveryAddress = 'Địa chỉ nhận hàng không được để trống.';

        if (formData.pickupDate && new Date(formData.pickupDate) < new Date(new Date().toDateString())) {
            newErrors.pickupDate = 'Ngày lấy hàng không được là ngày trong quá khứ.';
        }
        if (formData.deliveryDate && formData.pickupDate && new Date(formData.deliveryDate) < new Date(formData.pickupDate)) {
            newErrors.deliveryDate = 'Ngày nhận hàng phải sau hoặc bằng ngày lấy hàng.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        
        if (name === 'suggestedPrice') {
             setFormData(prev => ({ ...prev, [name]: formatPrice(value) }));
             return;
        }

        if (name.startsWith('dimensions.')) {
            const dim = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                dimensions: { ...prev.dimensions, [dim]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, photo: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            const dataToSave = {
                ...formData,
                suggestedPrice: formData.suggestedPrice?.replace(/,/g, '') || ''
            };
            onSave(dataToSave as ShippingRequest);
        } else {
            alert('Vui lòng điền đầy đủ các thông tin bắt buộc và sửa các lỗi.');
        }
    };
    
    const today = new Date().toISOString().split('T')[0];

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <FormSection title="THÔNG TIN DỰ ÁN">
                <div>
                    <label htmlFor="team" className="block text-sm font-medium text-gray-700 mb-1">Dự án (Team) <span className="text-red-500">*</span></label>
                    <select id="team" name="team" value={formData.team} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" disabled={currentUser.role !== 'Admin' && !!currentUser.assignedTeam}>
                        {TEAMS_OPTIONS.map(team => <option key={team} value={team}>{team}</option>)}
                    </select>
                </div>
                {formData.team === 'Khác' && (
                    <>
                        <InputField label="Thông Tin Người Đặt" id="otherTeamRequester" value={formData.otherTeamRequester || ''} onChange={handleChange} required />
                        <InputField label="Bộ Phận" id="otherTeamDepartment" value={formData.otherTeamDepartment || ''} onChange={handleChange} required />
                    </>
                )}
                <InputField label="Mã Dự Án" id="projectCode" value={formData.projectCode} onChange={handleChange} required />
                <InputField label="Tên Dự Án" id="projectName" value={formData.projectName} onChange={handleChange} required />
            </FormSection>

            <FormSection title="THÔNG TIN LẤY HÀNG">
                <InputField label="Họ Tên Người Yêu Cầu" id="requesterName" value={formData.requesterName} onChange={handleChange} required />
                <div>
                    <InputField label="Số Điện Thoại" id="requesterPhone" value={formData.requesterPhone} onChange={handleChange} required type="tel" />
                    {errors.requesterPhone && <p className="text-red-500 text-xs mt-1">{errors.requesterPhone}</p>}
                </div>
                <div>
                    <InputField label="Ngày Lấy Hàng" id="pickupDate" value={formData.pickupDate} onChange={handleChange} type="date" required min={today} />
                    {errors.pickupDate && <p className="text-red-500 text-xs mt-1">{errors.pickupDate}</p>}
                </div>
                 <TimePicker label="Giờ Lấy Hàng" id="pickupTime" value={formData.pickupTime} onChange={(v) => setFormData(p => ({...p, pickupTime: v}))} required />

                <div className="md:col-span-2">
                    <InputField label="Địa Chỉ (Số nhà, đường, quận, TP)" id="pickupAddress" value={formData.pickupAddress} onChange={handleChange} required />
                </div>
                <InputField label="Người Liên Hệ" id="pickupContactName" value={formData.pickupContactName} onChange={handleChange} required />
                <div>
                    <InputField label="Điện Thoại Liên Hệ" id="pickupContactPhone" value={formData.pickupContactPhone} onChange={handleChange} required type="tel" />
                    {errors.pickupContactPhone && <p className="text-red-500 text-xs mt-1">{errors.pickupContactPhone}</p>}
                </div>
            </FormSection>

            <FormSection title="THÔNG TIN NGƯỜI NHẬN">
                <InputField label="Họ Tên" id="recipientName" value={formData.recipientName} onChange={handleChange} required />
                <div>
                    <InputField label="Điện Thoại" id="recipientPhone" value={formData.recipientPhone} onChange={handleChange} required type="tel" />
                    {errors.recipientPhone && <p className="text-red-500 text-xs mt-1">{errors.recipientPhone}</p>}
                </div>
                <div>
                    <InputField label="Ngày Nhận Hàng" id="deliveryDate" value={formData.deliveryDate} onChange={handleChange} type="date" required min={formData.pickupDate || today} />
                    {errors.deliveryDate && <p className="text-red-500 text-xs mt-1">{errors.deliveryDate}</p>}
                </div>
                <TimePicker label="Giờ Giao Hàng" id="deliveryTime" value={formData.deliveryTime} onChange={(v) => setFormData(p => ({...p, deliveryTime: v}))} required />
                <div className="md:col-span-2">
                    <InputField label="Địa Chỉ (Số nhà, đường, quận, TP)" id="deliveryAddress" value={formData.deliveryAddress} onChange={handleChange} required />
                </div>
            </FormSection>
            
            <FormSection title="MÔ TẢ HÀNG HOÁ">
                <div>
                    <label htmlFor="itemType" className="block text-sm font-medium text-gray-700 mb-1">Loại Hàng <span className="text-red-500">*</span></label>
                    <select id="itemType" name="itemType" value={formData.itemType} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                        {ITEM_TYPE_OPTIONS.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                </div>
                {formData.itemType === 'Khác' && (
                    <div className="md:col-span-2">
                        <label htmlFor="itemTypeOtherDescription" className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết loại hàng <span className="text-red-500">*</span></label>
                        <textarea id="itemTypeOtherDescription" name="itemTypeOtherDescription" value={formData.itemTypeOtherDescription || ''} onChange={handleChange} required rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"></textarea>
                    </div>
                )}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kích Thước (cm)</label>
                    <div className="flex space-x-2">
                        <input type="number" name="dimensions.length" value={formData.dimensions.length || ''} onChange={handleChange} placeholder="Dài" min="0" className="w-1/3 px-3 py-2 border border-gray-300 rounded-md shadow-sm"/>
                        <input type="number" name="dimensions.width" value={formData.dimensions.width || ''} onChange={handleChange} placeholder="Rộng" min="0" className="w-1/3 px-3 py-2 border border-gray-300 rounded-md shadow-sm"/>
                        <input type="number" name="dimensions.height" value={formData.dimensions.height || ''} onChange={handleChange} placeholder="Cao" min="0" className="w-1/3 px-3 py-2 border border-gray-300 rounded-md shadow-sm"/>
                    </div>
                </div>
                <InputField label="Trọng Lượng (kg)" id="weight" value={formData.weight || ''} onChange={handleChange} type="number" min="0" step="0.1" />
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hình Chụp</label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                        <div className="space-y-1 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            <div className="flex text-sm text-gray-600"><label htmlFor="photo" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"><span>Tải tệp lên</span><input id="photo" name="photo" type="file" className="sr-only" onChange={handleFileChange} accept="image/*"/></label><p className="pl-1">hoặc kéo và thả</p></div>
                            <p className="text-xs text-gray-500">PNG, JPG, GIF lên đến 10MB</p>
                        </div>
                    </div>
                    {formData.photo && <img src={formData.photo} alt="Xem trước" className="mt-2 max-h-40 rounded"/>}
                </div>
                
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Yêu Cầu Đóng Gói</label>
                    <div className="flex items-center space-x-4">
                        <label className="flex items-center"><input type="radio" name="packingRequired" value="no" checked={formData.packingRequired === 'no'} onChange={handleChange} className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"/> <span className="ml-2">Không</span></label>
                        <label className="flex items-center"><input type="radio" name="packingRequired" value="yes" checked={formData.packingRequired === 'yes'} onChange={handleChange} className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"/> <span className="ml-2">Có</span></label>
                    </div>
                    {formData.packingRequired === 'yes' && <textarea name="packingInstructions" value={formData.packingInstructions || ''} onChange={handleChange} placeholder="Mô tả quy cách đóng gói" rows={2} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"></textarea>}
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Lưu Ý Khác</label>
                     <div className="space-y-2">
                        {([['fragile', 'Hàng dễ vỡ, xin nhẹ tay'], ['sample', 'Hàng Mẫu'], ['shelf', 'Quầy Kệ'], ['other', 'Hàng Khác']] as [NoteType, string][]).map(([value, label]) => (
                             <div key={value} className="flex items-center">
                                <input id={value} name="noteType" type="radio" value={value} checked={formData.noteType === value} onChange={(e) => setFormData(p => ({...p, noteType: e.target.value as NoteType}))} className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"/>
                                <label htmlFor={value} className="ml-3 block text-sm font-medium text-gray-700">{label}</label>
                            </div>
                        ))}
                        {formData.noteType === 'other' && (
                            <textarea name="otherNoteDetail" value={formData.otherNoteDetail || ''} onChange={handleChange} placeholder="Mô tả chi tiết khác..." rows={2} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"></textarea>
                        )}
                    </div>
                </div>

            </FormSection>

            <FormSection title="YÊU CẦU VẬN CHUYỂN">
                <div>
                    <label htmlFor="shippingType" className="block text-sm font-medium text-gray-700 mb-1">Loại Hình Vận Chuyển <span className="text-red-500">*</span></label>
                    <select id="shippingType" name="shippingType" value={formData.shippingType} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                        {SHIPPING_TYPE_OPTIONS.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                </div>
                {formData.shippingType === 'Khác' && (
                    <div className="md:col-span-2">
                         <label htmlFor="shippingTypeOther" className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết loại hình <span className="text-red-500">*</span></label>
                         <textarea id="shippingTypeOther" name="shippingTypeOther" value={formData.shippingTypeOther || ''} onChange={handleChange} required rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"></textarea>
                    </div>
                )}
                <InputField label="Đơn Vị Vận Chuyển Đề Nghị (nếu có)" id="suggestedCarrier" value={formData.suggestedCarrier || ''} onChange={handleChange} />
                <InputField label="Đơn Giá Đề Nghị (nếu có)" id="suggestedPrice" value={formData.suggestedPrice || ''} onChange={handleChange} />
            </FormSection>
            
            <div className="flex justify-end space-x-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-6 rounded-lg transition duration-300">
                    Huỷ
                </button>
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition duration-300">
                    {initialData ? 'Cập Nhật Yêu Cầu' : 'Gửi Yêu Cầu'}
                </button>
            </div>
        </form>
    );
};

export default ShippingForm;