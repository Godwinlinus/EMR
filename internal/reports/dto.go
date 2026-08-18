package reports

type PatientsSummary struct {
	Total    int64            `json:"total"`
	ByGender map[string]int64 `json:"by_gender"`
}

type AppointmentsSummary struct {
	Total    int64            `json:"total"`
	ByStatus map[string]int64 `json:"by_status"`
}

type RevenueSummary struct {
	TotalInvoiced     float64            `json:"total_invoiced"`
	TotalCollected    float64            `json:"total_collected"`
	Outstanding       float64            `json:"outstanding"`
	CollectedByMethod map[string]float64 `json:"collected_by_method"`
}
