import React, { useState } from 'react';

interface LoginProps {
    onLogin: (email: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [email, setEmail] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email) {
            onLogin(email);
        } else {
            alert('Vui lòng nhập email của bạn.');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-sky-50 to-sky-200 flex flex-col justify-center items-center p-4">
            <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-2xl border border-gray-200">
                <div className="text-center mb-8">
                     <h1 className="text-2xl md:text-3xl font-bold text-blue-600">
                        QUẢN LÝ VẬN CHUYỂN BSC 11.2025
                    </h1>
                    <p className="text-gray-500 mt-2">Vui lòng đăng nhập để tiếp tục</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                            Địa chỉ Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            placeholder="your.email@bsc.com"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                    >
                        Đăng Nhập
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;