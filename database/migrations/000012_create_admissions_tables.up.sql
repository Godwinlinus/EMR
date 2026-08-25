CREATE TABLE beds (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ward_name VARCHAR(100) NOT NULL,
    bed_number VARCHAR(20) NOT NULL,
    status ENUM('available', 'occupied', 'maintenance') NOT NULL DEFAULT 'available',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_beds_ward_number (ward_name, bed_number),
    KEY idx_beds_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE admissions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    bed_id BIGINT UNSIGNED NOT NULL,
    provider_id BIGINT UNSIGNED NOT NULL,
    admission_reason VARCHAR(500) NULL,
    -- Transfers move bed_id but stay 'admitted' — only discharge is a
    -- terminal transition, same reasoning as appointments' reschedule not
    -- being a status change.
    status ENUM('admitted', 'discharged') NOT NULL DEFAULT 'admitted',
    admitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    discharged_at DATETIME NULL,
    discharge_summary TEXT NULL,
    discharged_by BIGINT UNSIGNED NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_admissions_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_admissions_bed FOREIGN KEY (bed_id) REFERENCES beds(id),
    CONSTRAINT fk_admissions_provider FOREIGN KEY (provider_id) REFERENCES users(id),
    CONSTRAINT fk_admissions_discharged_by FOREIGN KEY (discharged_by) REFERENCES users(id),
    CONSTRAINT fk_admissions_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    KEY idx_admissions_patient (patient_id),
    KEY idx_admissions_bed (bed_id),
    KEY idx_admissions_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
