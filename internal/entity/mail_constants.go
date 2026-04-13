package entity

// =============================
// STATUS CONSTANTS
// =============================

// DraftStatus — Status siklus hidup DOKUMEN.
const (
	DraftStatusDraft    = "draft"      // Naskah masih ditulis
	DraftStatusInReview = "in_review"  // Sedang dalam proses koordinasi/paraf
	DraftStatusRevision = "revision"   // Dikembalikan ke staf untuk perbaikan
	DraftStatusSigned   = "signed"     // TTE final sudah diterapkan
	DraftStatusRejected = "rejected"   // Ditolak
)

// ParafStatus — Status tindakan individual seorang pejabat dalam workflow.
const (
	ParafStatusPending  = "pending"  // Belum sampai giliran
	ParafStatusActive   = "active"   // Saat ini sedang ditinjau oleh pejabat ini
	ParafStatusApproved = "approved" // Pejabat ini sudah menyetujui/paraf
	ParafStatusRevision = "revision" // Pejabat ini mengembalikan ke pendraft
	ParafStatusSigned   = "signed"   // Pejabat ini sudah TTE (langkah final)
)
