-- Tracks the next patient-number sequence value per year, so patient
-- numbers look like EMR-2026-000001. A row is locked (via UPDATE) for the
-- duration of the registering transaction, which serializes concurrent
-- registrations instead of letting two receptionists mint the same number.
CREATE TABLE patient_number_sequences (
    year INT UNSIGNED PRIMARY KEY,
    sequence_value INT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE patients (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_number VARCHAR(50) NOT NULL,

    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100) NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender ENUM('male', 'female', 'other') NOT NULL,

    phone VARCHAR(50) NULL,
    email VARCHAR(255) NULL,
    address_line VARCHAR(255) NULL,
    state VARCHAR(100) NULL,
    lga VARCHAR(100) NULL,

    blood_group VARCHAR(10) NULL,
    genotype VARCHAR(10) NULL,
    marital_status ENUM('single', 'married', 'divorced', 'widowed', 'other') NULL,
    occupation VARCHAR(150) NULL,

    emergency_contact_name VARCHAR(150) NULL,
    emergency_contact_relationship VARCHAR(100) NULL,
    emergency_contact_phone VARCHAR(50) NULL,

    next_of_kin_name VARCHAR(150) NULL,
    next_of_kin_relationship VARCHAR(100) NULL,
    next_of_kin_phone VARCHAR(50) NULL,

    hmo_provider VARCHAR(150) NULL,
    hmo_number VARCHAR(100) NULL,

    -- Clinical records are never hard-deleted (spec section 40): archiving
    -- is a status change with a reason, not a DELETE.
    status ENUM('active', 'archived') NOT NULL DEFAULT 'active',
    archived_at DATETIME NULL,
    archived_by BIGINT UNSIGNED NULL,
    archived_reason VARCHAR(255) NULL,

    created_by BIGINT UNSIGNED NOT NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_patients_patient_number (patient_number),
    CONSTRAINT fk_patients_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    CONSTRAINT fk_patients_updated_by FOREIGN KEY (updated_by) REFERENCES users(id),
    CONSTRAINT fk_patients_archived_by FOREIGN KEY (archived_by) REFERENCES users(id),
    KEY idx_patients_name (last_name, first_name),
    KEY idx_patients_phone (phone),
    KEY idx_patients_dob (date_of_birth)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
