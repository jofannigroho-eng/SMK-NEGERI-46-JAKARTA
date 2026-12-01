-- ====================================================================
-- SCHOOLSERVE POSTGRESQL INITIAL DATABASE MIGRATION
-- Smart School Administration, E-Surat & Digital Service Management
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Roles & Permissions (RBAC)
CREATE TABLE roles (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE permissions (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    module VARCHAR(50) NOT NULL
);

CREATE TABLE role_permissions (
    role_id VARCHAR(50) REFERENCES roles(id) ON DELETE CASCADE,
    permission_id VARCHAR(100) REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 2. Users & Profiles
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id VARCHAR(50) REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    nisn VARCHAR(20) UNIQUE NOT NULL,
    nis VARCHAR(20),
    class_name VARCHAR(50) NOT NULL,
    academic_year VARCHAR(20) NOT NULL,
    parent_name VARCHAR(255),
    parent_phone VARCHAR(50)
);

CREATE TABLE alumni_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    nisn VARCHAR(20) NOT NULL,
    graduation_year INT NOT NULL,
    diploma_number VARCHAR(100) UNIQUE,
    current_activity VARCHAR(255)
);

CREATE TABLE staff_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    nip VARCHAR(30) UNIQUE,
    position VARCHAR(100) NOT NULL,
    department VARCHAR(100)
);

-- 3. School Settings & Academic Periods
CREATE TABLE school_settings (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    npsn VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    city_province VARCHAR(100) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(100),
    website VARCHAR(100),
    principal_name VARCHAR(255) NOT NULL,
    principal_nip VARCHAR(50) NOT NULL,
    academic_year VARCHAR(20) NOT NULL,
    auto_number_format VARCHAR(100) NOT NULL
);

CREATE TABLE academic_periods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    year_code VARCHAR(20) NOT NULL,
    semester VARCHAR(10) NOT NULL,
    is_active BOOLEAN DEFAULT FALSE
);

-- 4. Service Catalog & Form Configurations
CREATE TABLE service_categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50)
);

CREATE TABLE service_catalog (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    category_id VARCHAR(50) REFERENCES service_categories(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sla_days INT NOT NULL DEFAULT 2,
    fee_amount NUMERIC(12,2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE,
    requires_teacher_verification BOOLEAN DEFAULT FALSE,
    requires_principal_approval BOOLEAN DEFAULT TRUE,
    template_code VARCHAR(50)
);

CREATE TABLE service_form_fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID REFERENCES service_catalog(id) ON DELETE CASCADE,
    field_name VARCHAR(100) NOT NULL,
    field_label VARCHAR(255) NOT NULL,
    field_type VARCHAR(50) NOT NULL,
    is_required BOOLEAN DEFAULT TRUE,
    options_json JSONB,
    sort_order INT DEFAULT 0
);

CREATE TABLE service_requirements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID REFERENCES service_catalog(id) ON DELETE CASCADE,
    requirement_name VARCHAR(255) NOT NULL,
    description TEXT,
    is_mandatory BOOLEAN DEFAULT TRUE,
    max_size_mb INT DEFAULT 5
);

-- 5. Service Requests (Digital Service Desk)
CREATE TABLE service_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_number VARCHAR(50) UNIQUE NOT NULL,
    service_id UUID REFERENCES service_catalog(id),
    applicant_id UUID REFERENCES users(id),
    status VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    assigned_officer_id UUID REFERENCES users(id),
    sla_due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    revision_notes TEXT,
    rejection_reason TEXT,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_service_requests_status ON service_requests(status);
CREATE INDEX idx_service_requests_ticket ON service_requests(ticket_number);

CREATE TABLE service_request_values (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES service_requests(id) ON DELETE CASCADE,
    field_name VARCHAR(100) NOT NULL,
    field_value TEXT
);

CREATE TABLE service_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES service_requests(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    storage_path TEXT NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    sha256_hash VARCHAR(64) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE service_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES service_requests(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES users(id),
    from_status VARCHAR(50),
    to_status VARCHAR(50) NOT NULL,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Approval Workflows
CREATE TABLE approval_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES service_requests(id) ON DELETE CASCADE,
    step_number INT NOT NULL,
    step_name VARCHAR(100) NOT NULL,
    approver_role VARCHAR(50) NOT NULL,
    approver_id UUID REFERENCES users(id),
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    notes TEXT,
    action_time TIMESTAMP WITH TIME ZONE
);

-- 7. Letter Templates & Number Sequencing
CREATE TABLE letter_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    classification_code VARCHAR(20) NOT NULL,
    number_pattern VARCHAR(100) NOT NULL,
    body_template TEXT NOT NULL,
    signatory_title VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    version INT DEFAULT 1
);

CREATE TABLE letter_number_sequences (
    category_code VARCHAR(50) NOT NULL,
    year INT NOT NULL,
    month INT NOT NULL,
    current_sequence INT DEFAULT 0,
    PRIMARY KEY (category_code, year, month)
);

-- 8. Issued Documents & Verification
CREATE TABLE issued_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES service_requests(id) ON DELETE CASCADE,
    letter_number VARCHAR(100) UNIQUE NOT NULL,
    template_code VARCHAR(50) NOT NULL,
    document_title VARCHAR(255) NOT NULL,
    verification_token VARCHAR(100) UNIQUE NOT NULL,
    sha256_hash VARCHAR(64) NOT NULL,
    pdf_storage_path TEXT,
    status VARCHAR(20) DEFAULT 'ACTIVE',
    issued_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_issued_doc_token ON issued_documents(verification_token);

-- 9. Letters & Dispositions
CREATE TABLE incoming_letters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agenda_number VARCHAR(50) UNIQUE NOT NULL,
    reference_number VARCHAR(100) NOT NULL,
    origin_agency VARCHAR(255) NOT NULL,
    subject TEXT NOT NULL,
    received_date DATE NOT NULL,
    letter_date DATE NOT NULL,
    category VARCHAR(50),
    status VARCHAR(50) DEFAULT 'BELUM_DISPOSISI'
);

CREATE TABLE outgoing_letters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agenda_number VARCHAR(50) UNIQUE NOT NULL,
    letter_number VARCHAR(100) UNIQUE NOT NULL,
    recipient VARCHAR(255) NOT NULL,
    subject TEXT NOT NULL,
    send_date DATE NOT NULL,
    signed_by VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'TERKIRIM'
);

CREATE TABLE dispositions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incoming_letter_id UUID REFERENCES incoming_letters(id) ON DELETE CASCADE,
    principal_instructions TEXT NOT NULL,
    target_role VARCHAR(50) NOT NULL,
    target_officer_name VARCHAR(255) NOT NULL,
    deadline_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'MENUNGGU',
    response_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Audit Logs & Notifications
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    actor_id UUID,
    actor_name VARCHAR(255) NOT NULL,
    actor_role VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(100) NOT NULL,
    ip_address VARCHAR(50),
    details TEXT
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    request_id UUID REFERENCES service_requests(id) ON DELETE SET NULL,
    is_read BOOLEAN DEFAULT FALSE,
    target_roles TEXT[],
    target_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
