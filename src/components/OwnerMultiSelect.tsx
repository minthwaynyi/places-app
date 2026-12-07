import { useState } from 'react';
import { Dropdown, Form } from 'react-bootstrap';
import type { User } from '../types';

type OwnerMultiSelectProps = {
  users: User[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
};

export const OwnerMultiSelect = ({
  users,
  selectedIds,
  onChange,
}: OwnerMultiSelectProps) => {
  const [search, setSearch] = useState('');

  const filteredUsers = users.filter((u) =>
    u.Name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const allVisibleSelected =
    filteredUsers.length > 0 &&
    filteredUsers.every((u) => selectedIds.includes(u.ID));

  const toggleAllVisible = () => {
    const visibleIds = filteredUsers.map((u) => u.ID);
    if (allVisibleSelected) {
      // Deselect only the currently filtered users
      onChange(selectedIds.filter((id) => !visibleIds.includes(id)));
    } else {
      // Merge currently filtered users into existing selection without duplicates
      onChange(Array.from(new Set([...selectedIds, ...visibleIds])));
    }
  };

  const toggleUser = (id: number) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((item) => item !== id)
        : [...selectedIds, id]
    );
  };

  const selectedNames = users
    .filter((u) => selectedIds.includes(u.ID))
    .map((u) => u.Name)
    .join(', ');

  return (
    <Dropdown
      autoClose="outside"
      className="w-100"
      onToggle={(isOpen) => {
        if (!isOpen) setSearch('');
      }}
    >
      <Dropdown.Toggle
        variant="outline-secondary"
        size="sm"
        className="w-100 d-flex align-items-center justify-content-between bg-body text-body border"
      >
        <span className={`text-truncate ${selectedNames ? '' : 'text-body-secondary'}`}>
          {selectedNames || 'All owners'}
        </span>

        {selectedIds.length > 0 && (
          <span
            role="button"
            tabIndex={0}
            aria-label="Clear selected owners"
            className="ms-auto me-2 text-body-secondary lh-1"
            onClick={(e) => {
              e.stopPropagation();
              onChange([]);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onChange([]);
              }
            }}
          >
            <i className="bi bi-x-lg" style={{ fontSize: '0.75rem' }} />
          </span>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu
        className="w-100 p-0 shadow-sm"
        style={{ maxHeight: '240px', overflowY: 'auto' }}
      >
        {/* Sticky Search Box */}
        <div className="p-2 border-bottom sticky-top bg-body">
          <Form.Control
            type="text"
            size="sm"
            placeholder="Filter owners..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        {filteredUsers.length === 0 ? (
          <div className="px-3 py-2 small text-body-secondary text-center">
            No matching owners
          </div>
        ) : (
          <>
            <label
              className="d-flex align-items-center gap-2 px-3 py-2 border-bottom m-0"
              style={{ cursor: 'pointer' }}
            >
              <Form.Check
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleAllVisible}
                className="m-0"
              />
              <span className="small fw-medium">
                {search.trim() ? 'Select matching' : 'Select all'}
              </span>
            </label>

            {filteredUsers.map((u) => {
              const checked = selectedIds.includes(u.ID);
              return (
                <label
                  key={u.ID}
                  className={`d-flex align-items-center gap-2 px-3 py-2 m-0 ${
                    checked ? 'bg-primary-subtle' : ''
                  }`}
                  style={{ cursor: 'pointer' }}
                >
                  <Form.Check
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleUser(u.ID)}
                    className="m-0"
                  />
                  <span className="small text-truncate">{u.Name}</span>
                </label>
              );
            })}
          </>
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
};