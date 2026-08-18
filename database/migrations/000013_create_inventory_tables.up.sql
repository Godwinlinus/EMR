CREATE TABLE inventory_items (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NULL,
    unit VARCHAR(50) NULL,
    reorder_level SMALLINT UNSIGNED NULL,
    -- Never written directly by a client request: only ever changed by
    -- applying a stock_movements delta inside a locked transaction (see
    -- internal/inventory/repository.go:CreateMovement), same reasoning as
    -- invoices.total_amount being computed rather than trusted.
    quantity_on_hand INT NOT NULL DEFAULT 0,
    status ENUM('active', 'discontinued') NOT NULL DEFAULT 'active',
    created_by BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_inventory_items_created_by FOREIGN KEY (created_by) REFERENCES users(id),
    KEY idx_inventory_items_category (category),
    KEY idx_inventory_items_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE stock_movements (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    item_id BIGINT UNSIGNED NOT NULL,
    type ENUM('receipt', 'issue', 'adjustment') NOT NULL,
    -- Signed delta actually applied to quantity_on_hand: positive for
    -- receipt, negative for issue, either sign for a correcting adjustment.
    quantity INT NOT NULL,
    reason VARCHAR(255) NULL,
    performed_by BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_stock_movements_item FOREIGN KEY (item_id) REFERENCES inventory_items(id),
    CONSTRAINT fk_stock_movements_performed_by FOREIGN KEY (performed_by) REFERENCES users(id),
    KEY idx_stock_movements_item (item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
