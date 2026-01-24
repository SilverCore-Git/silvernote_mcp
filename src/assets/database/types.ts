export interface Note {
    uuid?: string;
    user_id: string;
    icon?: string;
    title: string;
    content: string;
    tags?: string[];
    pinned?: boolean;
    created_at?: number;
    updated_at?: number;
}


export interface Tag {
    _id?: string;
    uuid: string;
    user_id?: string;
    id: number;
    active: boolean;
    name: string;
    color: string;
    created_at?: number;
    updated_at?: number;
};