import React from 'react';

interface ExplorerProps {
    link: string;
}

export const DisplayExplorer: React.FC<ExplorerProps> = ({ link }) => {
    return (
        <div style={{ width: '100%', height: '100%' }}>
            <iframe
                src={link}
                title="Explorer"
                style={{ width: '100%', height: '100%', border: 'none' }}
                allowFullScreen
            />
        </div>
    );
};

