import React, { useState, useEffect } from 'react';

const Clock: React.FC = () => {
    const [date, setDate] = useState(new Date());

    useEffect(() => {
        const timerId = setInterval(() => setDate(new Date()), 1000);
        return () => clearInterval(timerId);
    }, []);

    const formatDate = (d: Date) => {
        const options: Intl.DateTimeFormatOptions = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        };
        const dateString = d.toLocaleDateString('vi-VN', options);
        const timeString = d.toLocaleTimeString('vi-VN');
        return `${dateString} | ${timeString}`;
    };

    return (
        <p className="text-xs text-blue-200 mt-1">
            {formatDate(date)}
        </p>
    );
};

export default Clock;