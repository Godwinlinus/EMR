-- Multi-valued patient identifiers (NIN, passport, voter's card, HMO member
-- ID, etc.) — kept separate from the flat columns on `patients` because a
-- patient can hold any number of these, of any type.
CREATE TABLE patient_identifiers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    identifier_type VARCHAR(50) NOT NULL,
    identifier_value VARCHAR(150) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_patient_identifiers_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    KEY idx_patient_identifiers_patient (patient_id),
    KEY idx_patient_identifiers_lookup (identifier_type, identifier_value)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
