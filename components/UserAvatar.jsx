'use client'

const UserAvatar = ({ size = 32 }) => {
    return (
        <div 
            className="rounded-full bg-slate-600 flex items-center justify-center overflow-hidden"
            style={{ width: size, height: size }}
        >
            <svg 
                viewBox="0 0 32 32" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                style={{ width: size, height: size }}
            >
                {/* Head circle */}
                <circle cx="16" cy="12" r="5" fill="white" />
                {/* Shoulders/body - larger and more visible */}
                <path 
                    d="M6 28c0-5.523 4.477-10 10-10s10 4.477 10 10v4H6v-4z" 
                    fill="white"
                />
            </svg>
        </div>
    );
};

export default UserAvatar;
