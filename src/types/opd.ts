export interface OPD {
    id: string;
    nama: string;
    kode: string;
    alamat: string;
    telepon: string;
    email: string;
    website?: string;
    status: "active" | "inactive";
    parent_id?: string; // Untuk struktur UPTD
}

export interface UPTD extends OPD {
    opd_id: string;
    parent_opd_name?: string;
    tipe: string;
}

export interface OrgCategory {
    id: string;
    name: string;
    description: string;
}

export interface OPDStats {
    total: number;
    active: number;
    inactive: number;
}
