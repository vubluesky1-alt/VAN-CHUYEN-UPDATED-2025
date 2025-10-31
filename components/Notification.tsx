import React, { useEffect, useState } from 'react';

interface NotificationProps {
    message: string | null;
    onDismiss: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, onDismiss }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (message) {
            setVisible(true);
            const timer = setTimeout(() => {
                handleDismiss();
            }, 5000); 

            return () => clearTimeout(timer);
        }
    }, [message]);

    const handleDismiss = () => {
        setVisible(false);
        // Allow time for fade-out animation before clearing the message
        setTimeout(() => {
            onDismiss();
        }, 300);
    };

    if (!message) return null;

    return (
        <div 
            className={`fixed bottom-5 right-5 w-auto max-w-sm bg-green-500 text-white py-3 px-5 rounded-lg shadow-xl transition-transform duration-300 ease-in-out ${visible ? 'transform translate-y-0 opacity-100' : 'transform translate-y-10 opacity-0'}`}
        >
            <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">{message}</p>
                <button onClick={handleDismiss} className="ml-4 text-xl font-bold leading-none">&times;</button>
            </div>
        </div>
    );
};

export default Notification;