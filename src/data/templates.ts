import { TemplateLayout } from '@/types/template';

export const templates: TemplateLayout[] = [
    // Instagram Story Templates (9:16)
    {
        id: 'ig-story-2',
        name: 'Story Duo',
        category: 'instagram',
        ratio: '9:16',
        minImages: 2,
        maxImages: 2,
        thumbnail: '/templates/ig-story-2.png',
        description: '2 photos split vertically',
        positions: [
            { x: 0, y: 0, width: 100, height: 50 },
            { x: 0, y: 50, width: 100, height: 50 },
        ],
    },
    {
        id: 'ig-story-3',
        name: 'Story Triple',
        category: 'instagram',
        ratio: '9:16',
        minImages: 3,
        maxImages: 3,
        thumbnail: '/templates/ig-story-3.png',
        description: '3 photos in a grid',
        positions: [
            { x: 0, y: 0, width: 100, height: 40 },
            { x: 0, y: 40, width: 50, height: 60 },
            { x: 50, y: 40, width: 50, height: 60 },
        ],
    },
    {
        id: 'ig-story-4',
        name: 'Story Quad',
        category: 'instagram',
        ratio: '9:16',
        minImages: 4,
        maxImages: 4,
        thumbnail: '/templates/ig-story-4.png',
        description: '4 photos in a grid',
        positions: [
            { x: 0, y: 0, width: 50, height: 50 },
            { x: 50, y: 0, width: 50, height: 50 },
            { x: 0, y: 50, width: 50, height: 50 },
            { x: 50, y: 50, width: 50, height: 50 },
        ],
    },

    // Instagram Post Templates (1:1)
    {
        id: 'ig-post-square-2',
        name: 'Square Split',
        category: 'instagram',
        ratio: '1:1',
        minImages: 2,
        maxImages: 2,
        thumbnail: '/templates/ig-post-square-2.png',
        description: '2 photos side by side',
        positions: [
            { x: 0, y: 0, width: 50, height: 100 },
            { x: 50, y: 0, width: 50, height: 100 },
        ],
    },
    {
        id: 'ig-post-square-4',
        name: 'Square Grid',
        category: 'instagram',
        ratio: '1:1',
        minImages: 4,
        maxImages: 4,
        thumbnail: '/templates/ig-post-square-4.png',
        description: '4 photos in a grid',
        positions: [
            { x: 0, y: 0, width: 50, height: 50 },
            { x: 50, y: 0, width: 50, height: 50 },
            { x: 0, y: 50, width: 50, height: 50 },
            { x: 50, y: 50, width: 50, height: 50 },
        ],
    },

    // Instagram Post Templates (4:5)
    {
        id: 'ig-post-portrait-3',
        name: 'Portrait Triple',
        category: 'instagram',
        ratio: '4:5',
        minImages: 3,
        maxImages: 3,
        thumbnail: '/templates/ig-post-portrait-3.png',
        description: '3 photos with focus on top',
        positions: [
            { x: 0, y: 0, width: 100, height: 50 },
            { x: 0, y: 50, width: 50, height: 50 },
            { x: 50, y: 50, width: 50, height: 50 },
        ],
    },
    {
        id: 'ig-post-portrait-6',
        name: 'Portrait Grid',
        category: 'instagram',
        ratio: '4:5',
        minImages: 6,
        maxImages: 6,
        thumbnail: '/templates/ig-post-portrait-6.png',
        description: '6 photos in a grid',
        positions: [
            { x: 0, y: 0, width: 50, height: 33.33 },
            { x: 50, y: 0, width: 50, height: 33.33 },
            { x: 0, y: 33.33, width: 50, height: 33.33 },
            { x: 50, y: 33.33, width: 50, height: 33.33 },
            { x: 0, y: 66.66, width: 50, height: 33.34 },
            { x: 50, y: 66.66, width: 50, height: 33.34 },
        ],
    },

    // Facebook Cover Template (16:9)
    {
        id: 'fb-cover-3',
        name: 'Cover Triple',
        category: 'facebook',
        ratio: '16:9',
        minImages: 3,
        maxImages: 3,
        thumbnail: '/templates/fb-cover-3.png',
        description: '3 photos for Facebook cover',
        positions: [
            { x: 0, y: 0, width: 33.33, height: 100 },
            { x: 33.33, y: 0, width: 33.33, height: 100 },
            { x: 66.66, y: 0, width: 33.34, height: 100 },
        ],
    },
    {
        id: 'fb-cover-5',
        name: 'Cover Showcase',
        category: 'facebook',
        ratio: '16:9',
        minImages: 5,
        maxImages: 5,
        thumbnail: '/templates/fb-cover-5.png',
        description: '5 photos with large center',
        positions: [
            { x: 0, y: 0, width: 25, height: 100 },
            { x: 25, y: 0, width: 50, height: 50 },
            { x: 75, y: 0, width: 25, height: 100 },
            { x: 25, y: 50, width: 25, height: 50 },
            { x: 50, y: 50, width: 25, height: 50 },
        ],
    },

    // Pinterest Template (2:3)
    {
        id: 'pinterest-6',
        name: 'Pinterest Grid',
        category: 'pinterest',
        ratio: '2:3',
        minImages: 6,
        maxImages: 6,
        thumbnail: '/templates/pinterest-6.png',
        description: '6 photos for Pinterest',
        positions: [
            { x: 0, y: 0, width: 50, height: 33.33 },
            { x: 50, y: 0, width: 50, height: 33.33 },
            { x: 0, y: 33.33, width: 50, height: 33.33 },
            { x: 50, y: 33.33, width: 50, height: 33.33 },
            { x: 0, y: 66.66, width: 50, height: 33.34 },
            { x: 50, y: 66.66, width: 50, height: 33.34 },
        ],
    },
];

export const getTemplatesByCategory = (category: string) => {
    if (category === 'all') return templates;
    return templates.filter(t => t.category === category);
};

export const getTemplateById = (id: string) => {
    return templates.find(t => t.id === id);
};
