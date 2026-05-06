import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M24 4C16 12 10 19 10 27C10 35.2843 16.7157 42 25 42C33.2843 42 40 35.2843 40 27C40 19 32 11 24 4Z"
                fill="currentColor"
            />
            <path
                d="M23.4 16.5C20.7 13.7 16.2 14.1 14 17.4C11.5 21.1 12.6 26.1 16.2 28.9L24 35L31.8 28.9C35.4 26.1 36.5 21.1 34 17.4C31.8 14.1 27.3 13.7 24.6 16.5L24 17.1L23.4 16.5Z"
                fill="white"
            />
        </svg>
    );
}
