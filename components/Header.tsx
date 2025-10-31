import React from 'react';
import Clock from './Clock';
import { UserPermission } from '../types';

interface HeaderProps {
    currentUser: UserPermission;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onLogout }) => {
    return (
        <header className="bg-blue-600 text-white shadow-md sticky top-0 z-10">
            <div className="container mx-auto p-4 flex justify-between items-center">
                <div>
                    <h1 className="text-xl md:text-3xl font-bold">
                        QUẢN LÝ VẬN CHUYỂN BSC 11.2025
                    </h1>
                    <Clock />
                </div>
                <div className="text-right">
                    <p className="text-sm">Xin chào, <span className="font-bold">{currentUser.name}</span></p>
                    <button onClick={onLogout} className="text-xs hover:underline">(Đăng xuất)</button>
                    <p className="font-semibold text-sm md:text-base mt-2">Hotline Hỗ Trợ</p>
                    <p className="font-bold text-base md:text-lg">Mr. Dave (0909 174 793)</p>
                </div>
            </div>
        </header>
    );
};

export default Header;