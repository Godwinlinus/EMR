CREATE TABLE encounters (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    provider_id BIGINT UNSIGNED NOT NULL,
    encounter_type VARCHAR(50) NOT NULL,
    status ENUM('in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'in_progress',
    chief_complaint VARCHAR(500) NULL,
    start_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    end_time DATETIME NULL,
    notes TEXT NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_encounters_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_encounters_provider FOREIGN KEY (provider_id) REFERENCES users(id),
    CONSTRAINT fk_encounters_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    KEY idx_encounters_patient (patient_id),
    KEY idx_encounters_provider (provider_id),
    KEY idx_encounters_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE vitals (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    encounter_id BIGINT UNSIGNED NOT NULL,
    temperature_celsius DECIMAL(4,1) NULL,
    blood_pressure_systolic SMALLINT UNSIGNED NULL,
    blood_pressure_diastolic SMALLINT UNSIGNED NULL,
    heart_rate SMALLINT UNSIGNED NULL,
    respiratory_rate SMALLINT UNSIGNED NULL,
    oxygen_saturation SMALLINT UNSIGNED NULL,
    weight_kg DECIMAL(5,2) NULL,
    height_cm DECIMAL(5,2) NULL,
    bmi DECIMAL(4,1) NULL,
    pain_score TINYINT UNSIGNED NULL,
    recorded_by BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_vitals_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_vitals_encounter FOREIGN KEY (encounter_id) REFERENCES encounters(id),
    CONSTRAINT fk_vitals_recorded_by FOREIGN KEY (recorded_by) REFERENCES users(id),
    KEY idx_vitals_encounter (encounter_id),
    KEY idx_vitals_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE diagnoses (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    encounter_id BIGINT UNSIGNED NOT NULL,
    provider_id BIGINT UNSIGNED NOT NULL,
    diagnosis_type ENUM('primary', 'secondary') NOT NULL DEFAULT 'primary',
    -- Nullable coding fields so a standardized system (e.g. ICD-10) can be
    -- layered on later without a schema change (spec section 16).
    code VARCHAR(20) NULL,
    description VARCHAR(500) NOT NULL,
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_diagnoses_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_diagnoses_encounter FOREIGN KEY (encounter_id) REFERENCES encounters(id),
    CONSTRAINT fk_diagnoses_provider FOREIGN KEY (provider_id) REFERENCES users(id),
    KEY idx_diagnoses_encounter (encounter_id),
    KEY idx_diagnoses_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE clinical_notes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    encounter_id BIGINT UNSIGNED NOT NULL,
    note_type VARCHAR(50) NOT NULL DEFAULT 'general',
    content TEXT NOT NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_clinical_notes_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_clinical_notes_encounter FOREIGN KEY (encounter_id) REFERENCES encounters(id),
    CONSTRAINT fk_clinical_notes_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    CONSTRAINT fk_clinical_notes_updated_by FOREIGN KEY (updated_by) REFERENCES users(id),
    KEY idx_clinical_notes_encounter (encounter_id),
    KEY idx_clinical_notes_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE medical_histories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    condition_name VARCHAR(255) NOT NULL,
    notes TEXT NULL,
    diagnosed_date DATE NULL,
    status ENUM('active', 'resolved', 'archived') NOT NULL DEFAULT 'active',
    archived_at DATETIME NULL,
    archived_by BIGINT UNSIGNED NULL,
    archived_reason VARCHAR(255) NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_medical_histories_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_medical_histories_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    CONSTRAINT fk_medical_histories_archived_by FOREIGN KEY (archived_by) REFERENCES users(id),
    KEY idx_medical_histories_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE allergies (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    allergen VARCHAR(255) NOT NULL,
    reaction VARCHAR(255) NULL,
    severity ENUM('mild', 'moderate', 'severe') NULL,
    notes TEXT NULL,
    -- Safety-critical: never hard-deleted, only archived (e.g. entered in
    -- error), same pattern as patients (spec section 40).
    status ENUM('active', 'archived') NOT NULL DEFAULT 'active',
    archived_at DATETIME NULL,
    archived_by BIGINT UNSIGNED NULL,
    archived_reason VARCHAR(255) NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_allergies_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_allergies_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    CONSTRAINT fk_allergies_archived_by FOREIGN KEY (archived_by) REFERENCES users(id),
    KEY idx_allergies_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
