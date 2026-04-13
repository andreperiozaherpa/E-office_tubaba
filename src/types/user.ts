import { OPD } from "./opd";

export interface User {
    id: string;
    username: string;
    name: string;
    nip: string;
    email: string;
    role_id: string;
    jabatan_id: string;
    pangkat_id: string;
    opd_id: string;
    uptd_id?: string | null;
    profile_img?: string | null;
    signature_img?: string | null;
    url_profile_img?: string | null;
    url_signature?: string | null;
    status: "active" | "inactive";
    created_at?: string;
    updated_at?: string;

    // Relations
    role?: Role;
    position?: Position;
    rank?: Rank;
    opd?: OPD;
    uptd?: OPD; // UPTD shares OPD interface or similar
}

export type UserRoleType = "admin" | "user" | "pimpinan" | "operator";

export interface Role {
    id: string;
    name: string;
    code: string;
    description: string;
    status: "active" | "inactive";
    permissions: string[];
}

export interface Rank {
    id: string;
    name: string;
    golongan: string;
    ruang: string;
    description: string;
}

export interface Position {
    id: string;
    name: string;
    type: "struktural" | "fungsional";
    level: string;
    sub_level: string;
    status: "active" | "inactive";
}

export interface CareerType {
    id: string;
    name: string;
    description: string;
}
